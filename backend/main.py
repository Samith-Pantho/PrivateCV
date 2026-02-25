import os
import json
import uuid
import re
from datetime import datetime
from typing import List, Optional, Dict
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama
import logging
import traceback

from file_utils import extract_text
from nlp_utils import calculate_similarity
from llm_handler import LLMHandler, PROMPTS

app = FastAPI(title="PrivateCV API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.ERROR)

# ── Directory constants ──────────────────────────────────────────────────────
LOGS_BASE_DIR       = "logs"
EXTRACTED_TEXT_DIR  = os.path.join(LOGS_BASE_DIR, "extracted_cv_text")
SUB_TASK_DATA_DIR   = os.path.join(LOGS_BASE_DIR, "sub_task_data")
TAILORED_CV_DIR     = os.path.join(LOGS_BASE_DIR, "tailored_cv_data")
FINAL_PDF_DIR     = os.path.join(LOGS_BASE_DIR, "final_pdf_data")

for d in [EXTRACTED_TEXT_DIR, SUB_TASK_DATA_DIR, TAILORED_CV_DIR, FINAL_PDF_DIR]:
    os.makedirs(d, exist_ok=True)


# ── Pydantic models ──────────────────────────────────────────────────────────
class ModelOption(BaseModel):
    label: str
    value: str

class UpdateTextRequest(BaseModel):
    file_name: str
    updated_text: str

class ScreenRequest(BaseModel):
    job_details: str
    additional_info: Optional[str] = None
    file_name: str
    model: str

class TailorRequest(BaseModel):
    task_type: str
    job_details: str
    file_name: str
    model: str

class FineTuneRequest(BaseModel):
    selected_recomandations: Dict[str, str]
    file_name: str
    job_details: str
    model: str

# ── Helpers ──────────────────────────────────────────────────────────────────

def _read_cv(file_name: str) -> str:
    """Read extracted CV text from disk."""
    path = os.path.join(EXTRACTED_TEXT_DIR, file_name)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail=f"CV file not found: {file_name}")
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

def _write_cv(file_name: str, text: str):
    """Overwrite the CV file on disk."""
    path = os.path.join(EXTRACTED_TEXT_DIR, file_name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)

def _save_log(directory: str, prefix: str, text: str):
    """Save text to a timestamped log file."""
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    path = os.path.join(directory, f"{prefix}_{ts}.txt")
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)

def _extract_context_from_cv(cv_text: str, handler: LLMHandler) -> dict:
    """
    Use LLM to extract role and industry from the CV so prompts can be
    personalised (avoids hard-coded placeholder strings).
    """
    extraction_prompt = PROMPTS["extract_context"].replace("{_CV_TEXT_}", cv_text[:3000])

    try:
        raw = handler.generate_response(extraction_prompt)
        # Strip markdown fences if present
        raw = re.sub(r"```(?:json)?", "", raw).strip().rstrip("```").strip()
        data = json.loads(raw)
        return {
            "role":     data.get("role", "the target role"),
            "industry": data.get("industry", "Technology"),
        }
    except Exception:
        return {"role": "the target role", "industry": "Technology"}

def _convert_cv_to_pdf(md_content: str, output_path: str):
    """
    Convert markdown CV to PDF preserving all formatting using markdown-pdf
    """
    from markdown_pdf import MarkdownPdf, Section
    import markdown
    
    # Create PDF with CSS
    pdf = MarkdownPdf(toc_level=0)
    
    # Add section
    pdf.add_section(Section(md_content))
    
    # Save PDF
    pdf.save(output_path)

# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/api/models", response_model=List[ModelOption])
async def get_models():
    try:
        models_data = ollama.list()

        # Ollama returns ListResponse with .models
        models_list = getattr(models_data, "models", [])

        result = [
            ModelOption(label=m.model, value=m.model)
            for m in models_list
            if getattr(m, "model", None)
        ]

        if not result:
            raise ValueError("No models parsed from Ollama response")

        return result

    except Exception as e:
        print(f"[/api/models] Error: {e}")
        return [ModelOption(label="llama3.2:latest", value="llama3.2:latest")]


@app.post("/api/upload-cv")
async def upload_cv(file: UploadFile = File(...)):
    """
    Receive a PDF/DOCX, extract text, save to extracted_cv_text/, and return
    the generated filename plus the full extracted text.
    """
    try:
        content      = await file.read()
        extracted    = extract_text(content, file.filename)
        ts           = datetime.now().strftime("%Y%m%d_%H%M%S")
        uid          = str(uuid.uuid4())[:8]
        generated_fn = f"cv_{ts}_{uid}.txt"
        path         = os.path.join(EXTRACTED_TEXT_DIR, generated_fn)

        try:
            from pathlib import Path
            # Ensure parent directories exist
            Path(path).parent.mkdir(parents=True, exist_ok=True)

            with open(path, "w", encoding="utf-8") as f:
                f.write(extracted)

            print(f"Successfully saved extracted text to {path}")
        except Exception as e:
            print(f"Failed to save extracted text to {path}: {e}")

        return {"file_name": generated_fn, "extracted_text": extracted}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/update-extracted-text")
async def update_extracted_text(request: UpdateTextRequest):
    """Overwrite the saved CV text with the user's edits."""
    _read_cv(request.file_name)  # existence check
    _write_cv(request.file_name, request.updated_text)
    return {"file_name": request.file_name, "extracted_text": request.updated_text}


@app.post("/api/screen")
async def screen_job(request: ScreenRequest):
    """
    Read CV from disk, perform LLM-based similarity scoring against the JD,
    and return match_score, analysis, strengths, and gaps.
    """
    cv_text = _read_cv(request.file_name)
    try:
        score_data = calculate_similarity(
            request.job_details,
            cv_text,
            request.additional_info,
            request.model,
        )
        return {
            "match_score": round(score_data["final_score"] * 100),
            "mandatory_score": round(score_data["mandatory_match_score"] * 100),
            "preferred_score": round(score_data["preferred_match_score"] * 100),
            "experience_score": round(score_data["experience_match_score"] * 100),
            "domain_score": round(score_data["domain_match_score"] * 100),
            "analysis":    score_data["explanation_summary"],
            "strengths":   score_data["matching_skills"],
            "weaknesses": score_data["missing_skills"],
            "gaps": [
                (gap.dict() if hasattr(gap, "dict") else gap)
                for gap in score_data.get("gap_analysis", [])
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/tailor")
async def tailor_cv(request: TailorRequest):
    """
    Execute one tailoring sub-task:
      1. Read CV from disk.
      2. Use LLM to extract role & industry from the CV.
      3. Build the personalised prompt.
      4. Call LLM and get result.
      5. Save result to Logs/sub_task_data/{task_type}_{ts}.txt.
      6. Return { task, result }.
    """
    if request.task_type not in PROMPTS:
        raise HTTPException(status_code=400, detail=f"Unknown task_type: {request.task_type}")

    cv_text = _read_cv(request.file_name)
    handler = LLMHandler(model_id=request.model)

    # --- Step 1: extract context via LLM ---
    context = _extract_context_from_cv(cv_text, handler)

    # --- Step 2: build prompt ---
    template = PROMPTS[request.task_type]
    prompt = (
        template
        .replace("_RESUME_", cv_text)
        .replace("_JD_", request.job_details)
        .replace("_ROLE_", context["role"])
        .replace("_INDUSTRY_", context["industry"])
    )

    # --- Step 3: call LLM ---
    result_text = handler.generate_response(prompt)

    # --- Step 4: save log ---
    _save_log(SUB_TASK_DATA_DIR, request.task_type, result_text)

    return {"task": request.task_type, "result": result_text}


@app.post("/api/fine-tune-cv")
async def fine_tune_cv(request: FineTuneRequest):
    """
    Iteratively apply each tailoring recommendation to the CV:
      • For each recommendation: call LLM to refine CV using that suggestion.
      • Save intermediate CV to Logs/tailored_cv_data/fix_{task}_{ts}.txt.
      • After all iterations: overwrite the original CV file.
      • Return { file_name, updated_text }.
    """
    if not request.selected_recomandations:
        raise HTTPException(status_code=400, detail="selected_recomandations is empty.")

    cv_text = _read_cv(request.file_name)
    handler = LLMHandler(model_id=request.model)

    current_text = cv_text

    for task_type, recommendation_details in request.selected_recomandations.items():
        refine_prompt = PROMPTS["fine_tune_cv"] \
            .replace("{_TASK_TYPE_}", task_type) \
            .replace("{_RECOMMENDATION_DETAILS_}", recommendation_details) \
            .replace("{_CV_TEXT_}", current_text)
        updated = handler.generate_response(refine_prompt)
        current_text = updated.strip()

        # Save this iteration's result
        _save_log(TAILORED_CV_DIR, f"fix_{task_type}", current_text)

    # Persist final result back to the extracted_cv_text file
    _write_cv(request.file_name, current_text)

    return {"file_name": request.file_name, "updated_text": current_text}



@app.get("/api/generate-pdf")
async def generate_pdf(file_name: str):
    """
    Takes a file_name, finds the corresponding markdown file in tailored_cvs,
    converts it to PDF using md2pdf, and returns it.
    """
    cv_text = _read_cv(file_name)
    pdf_filename = f"{file_name}_Tailored.pdf"
    pdf_file_path = os.path.join(FINAL_PDF_DIR, pdf_filename)
    try:
        _convert_cv_to_pdf(cv_text, pdf_file_path)
    except Exception as e:
        logging.exception("PDF generation failed")
        raise HTTPException(status_code=500, detail=f"convert_markdown failed: {e}")
        
    if not os.path.exists(pdf_file_path):
        raise HTTPException(status_code=500, detail="PDF generation failed - file not found")

    return FileResponse(
        path=pdf_file_path,
        media_type="application/pdf",
        filename=f"{file_name}_Tailored.pdf"
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
