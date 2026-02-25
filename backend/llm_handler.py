import ollama
import os
import json
from datetime import datetime
from typing import List, Dict, Any, Optional

from logger import save_log

# Local execution using Ollama with llama3.2
class LLMHandler:
    def __init__(self, model_id="llama3.2:latest"):
        print(f"Using Local Ollama LLM: {model_id}...")
        self.model_id = model_id

    def generate_response(self, prompt: str, system_prompt: str = "You are a helpful assistant specialized in career coaching and resume writing.", model_id: Optional[str] = None) -> str:
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ]
        
        target_model = model_id or self.model_id
        
        response = ollama.chat(
            model=target_model,
            messages=messages,
            options={
                "temperature": 0.7,
                "top_k": 100,
                "top_p": 0.95,
            }
        )
        raw_response = response["message"]["content"]
        log_data = {
            "System Prompt": system_prompt,
            "Prompt": prompt,
            "Raw Response": raw_response
        }
        save_log(folder_name="llm_raw_data", data=log_data, ext="json", prefix="llm_raw_data")
        return raw_response

# Prompt templates as requested by user
PROMPTS = {
    "spot_flaws": "Act as a recruiter for _INDUSTRY_. Review my resume below and highlight weak areas, overused buzzwords, and missing metrics. Be brutally honest. \n\nResume:\n{_RESUME_}",
    "rewrite_impact": "Rewrite this resume to sound more results-driven, quantifiable, and compelling for _ROLE_. Focus on achievements, not just duties.\n\nResume:\n{_RESUME_}",
    "ats_boost": "Update this resume to be fully optimized for Applicant Tracking Systems (ATS) for the role of _ROLE_. Use industry-specific keywords naturally.\n\nResume:\n{_RESUME_}",
    "craft_hook": "Write a powerful, 3-line professional summary that hooks a recruiter in under 10 seconds. Prioritize impact, clarity, and value.\n\nResume:\n{_RESUME_}",
    "upgrade_experience": "Rephrase the experience section to highlight impact, results, and transferable skills using action verbs and quantifiable outcomes.\n\nResume:\n{_RESUME_}",
    "format_fix": "Suggest a clean, modern resume format that works for both humans and ATS. No graphics, no columns. Just structured and effective.\n\nResume:\n{_RESUME_}",
    "tailor_role": "Tailor this resume to fit this specific job description. Highlight matching experience and reword sections to match the language used. \n\nJD:\n{_JD_}\n\nResume:\n{_RESUME_}",
    "cover_letter": "Write a compelling cover letter based on this resume and job description. Keep it personal, enthusiastic, and under 200 words. \n\nJD:\n{_JD_}\n\nResume:\n{_RESUME_}",
    "extract_jd": """
Parse the following Job Description (JD) into a **structured JSON object**. Be precise and strict.

### RULES:
1. Extract all absolute must-have qualifications, skills, certifications, or criteria into `mandatory_requirements`.
2. Extract all nice-to-have or optional skills into `preferred_requirements`.
3. Extract key duties and responsibilities into `responsibilities`.
4. Extract minimum years of experience into `required_years_experience` as a float:
   - If not specified, default to 0.0.
5. Extract the primary industry or domain into `required_domain`. If unclear, leave as an empty string.
6. Extract any specific technologies, software, or tools mentioned into `required_tools`.
7. Ensure **arrays are always JSON arrays of strings**, even if empty.
8. Do not include explanations or extra text outside JSON.
9. Use **double quotes** for all strings and keys.
10. Do not include null values except for empty strings if domain is unknown.
11. Be consistent, concise, and structured.

JSON format:
{{"mandatory_requirements": ["list of absolute must-have skills or qualifications"],
"preferred_requirements": ["list of nice-to-have skills"],"responsibilities": ["list of key duties"],"required_years_experience": float,"required_domain": "industry name","required_tools": ["list of specific technologies"]}}

### STRICT JSON RULES:
Return ONLY valid JSON. No markdown.
- Use double quotes for all keys and strings.
- Do NOT omit quotes around array values.
- Do NOT add trailing commas.
- Do NOT include explanations outside JSON.
- Do NOT include unescaped quotes inside values.
- mandatory_requirements, preferred_requirements, responsibilities, required_tools MUST be JSON arrays of strings.
- Never return arrays as strings.

### INPUT:
JD:
{_JD_}
""",
    "modular_check": """
Act as an expert recruiter. Evaluate the following Candidate CV against a specific set of requirements or a single criteria.

### EVALUATION RULES:
1. **General Requirement Matching**:
   - Analyze whether the CV fulfills all target criteria/requirements.
   - Be strict but fair.
   - Return specific missing skills from target criteria/requirements in missing_skills array.
   - Return matched skills from target criteria/requirements in matching_skills array.
   - Ignore all unrelated skills or previous domain skills that do not align with the target criteria/requirements.
   - Scoring is based on the number of missing skills and matched skills mentioned in the target criteria/requirements.

2. **EXPERIENCE Checks**:
   - `required_years_experience` represents the **minimum threshold**.
   - If `required_years_experience` is `null` or `0`, **automatically PASS**.
   - If candidate_years >= required_years_experience → **PASS**.
   - Only fail if candidate_years < required_years_experience → **FAIL**.
   - Do NOT mark "more than required" as a failure.
   - Do NOT include "0 years of experience" in missing_skills.
   - Do not treat experience as a skill; handle separately.
   - Provide a clear explanation in the explanation field.

### EXPECTED JSON FORMAT:
{{"evaluation": "pass" or "fail","score": 0.0 to 1.0,"missing_skills": ["list of specific skills missing"],"matching_skills": ["list of specific skills that matched"],"gap": [{{"title": "short title","description": "detailed gap description"}}],"explanation": "Brief reasoning for this specific evaluation."}}

### STRICT JSON RULES:
Return ONLY valid JSON. No markdown.
- Use double quotes for all keys and strings.
- Do NOT omit quotes around array values.
- Do NOT add trailing commas.
- Do NOT include explanations outside JSON.
- Do NOT include unescaped quotes inside values.
- missing_skills and matching_skills MUST be JSON arrays of strings.
- Never return arrays as strings.

### INPUT:
Target Criteria/Requirements:
{_REQUIREMENTS_}

Candidate CV:
{_CV_TEXT_}
""",
    "extract_context": """Extract the following fields from the CV below. Return ONLY a JSON object with no markdown.

CV:
{_CV_TEXT_}

Required JSON:
{
  "role":     "most recent or target job title (short)",
  "industry": "primary industry or domain (short)"
}
""",
    "fine_tune_cv": """You are an expert CV writer. Apply the following improvement to the CV.

Improvement Type: {_TASK_TYPE_}
Improvement Details:
{_RECOMMENDATION_DETAILS_}

Current CV:
{_CV_TEXT_}

Instructions:
- Apply ONLY the changes suggested by the improvement details above.
- Keep all other sections unchanged.
- Return ONLY the complete updated CV text. No explanation, no markdown.
- Do not add any text at the start or end of the CV. Like "Here is the updated CV:" or "Updated CV:" or "Here is the updated CV with only the specified improvements applied:".
"""
}
