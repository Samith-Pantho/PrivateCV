from typing import List, Dict, Optional, Any
from pydantic import BaseModel
import json
import os
import re
from datetime import datetime
from llm_handler import LLMHandler, PROMPTS
import logging
import traceback
from logger import save_log

logging.basicConfig(level=logging.ERROR)

class JDStructure(BaseModel):
    mandatory_requirements: List[str]
    preferred_requirements: List[str]
    responsibilities: List[str]
    required_years_experience: Optional[float] = 0.0
    required_domain: str
    required_tools: List[str]

class GapItem(BaseModel):
    title: str
    description: str

class ScoringOutput(BaseModel):
    final_score: float
    mandatory_match_score: float
    preferred_match_score: float
    experience_match_score: float
    domain_match_score: float
    missing_skills: List[str]
    matching_skills: List[str]
    gap_analysis: List[GapItem]
    explanation_summary: str
    modular_results: Optional[Dict[str, Any]] = None



def deduplicate_skills_fuzzy(skills: list[str], threshold: int = 80) -> list[str]:
    from rapidfuzz import fuzz
    unique_skills = []

    for skill in skills:
        skill_clean = skill.strip()

        is_duplicate = False
        for existing in unique_skills:
            similarity = fuzz.token_sort_ratio(skill_clean.lower(), existing.lower())
            if similarity >= threshold:
                is_duplicate = True
                break

        if not is_duplicate:
            unique_skills.append(skill_clean)

    return unique_skills

def deduplicate_gaps_fuzzy(gaps: list[GapItem], threshold: int = 80) -> list[GapItem]:
    from rapidfuzz import fuzz
    unique_gaps = []

    for gap in gaps:
        is_duplicate = False

        for existing in unique_gaps:
            similarity = fuzz.token_sort_ratio(
                gap.title.lower(),
                existing.title.lower()
            )

            if similarity >= threshold:
                is_duplicate = True
                break

        if not is_duplicate:
            unique_gaps.append(gap)

    return unique_gaps

def parse_llm_modular_json_response(response: str) -> Dict[str, Any]:
    """
    Parse structured LLM output with evaluation, score, missing/matching skills, gap, and explanation.
    """
    # Extract evaluation
    evaluation_match = re.search(r'"evaluation"\s*:\s*"(\w+)"', response, re.IGNORECASE)
    evaluation = evaluation_match.group(1).lower() if evaluation_match else None

    # Extract score
    score_match = re.search(r'"score"\s*:\s*([\d.]+)', response)
    score = float(score_match.group(1)) if score_match else None

    # Extract missing skills
    missing_match = re.search(r'"missing_skills"\s*:\s*\[(.*?)\]', response, re.DOTALL)
    missing_skills = []
    if missing_match:
        items = re.findall(r'"(.*?)"', missing_match.group(1))
        missing_skills = list({s.strip() for s in items if s.strip()})  # deduplicate

    # Extract matching skills
    matching_match = re.search(r'"matching_skills"\s*:\s*\[(.*?)\]', response, re.DOTALL)
    matching_skills = []
    if matching_match:
        items = re.findall(r'"(.*?)"', matching_match.group(1))
        # normalize to lowercase for fuzzy deduplication
        normalized = {}
        for s in items:
            key = s.lower().replace('.', '').replace(' ', '')
            if key not in normalized:
                normalized[key] = s.strip()
        matching_skills = list(normalized.values())

    # Extract gap array
    gap_match = re.search(r'"gap"\s*:\s*\[(.*?)\]', response, re.DOTALL)
    gaps = []
    if gap_match:
        # Match all { "title": "...", "description": "..." } blocks inside
        items = re.findall(r'\{\s*"title"\s*:\s*"(.*?)"\s*,\s*"description"\s*:\s*"(.*?)"\s*\}', gap_match.group(1), re.DOTALL)
        for title, desc in items:
            gaps.append({"title": title.strip(), "description": desc.strip()})

    # Extract explanation
    explanation_match = re.search(r'"explanation"\s*:\s*"(.*?)"', response, re.DOTALL)
    explanation = explanation_match.group(1).strip() if explanation_match else ""

    return {
        "evaluation": evaluation,
        "score": score,
        "missing_skills": missing_skills,
        "matching_skills": matching_skills,
        "gap": gaps,
        "explanation": explanation
    }

def parse_llm_jd_json_regex(raw_text: str) -> Dict[str, Any]:
    """
    Parse LLM output or raw JD text using regex to extract structured fields like
    mandatory_requirements, preferred_requirements, responsibilities, required_tools,
    required_years_experience, and required_domain.
    """

    result: Dict[str, Any] = {}

    # Extract mandatory_requirements as a list
    mandatory_match = re.search(r'"mandatory_requirements"\s*:\s*\[([^\]]*)\]', raw_text, re.IGNORECASE)
    if mandatory_match:
        items = mandatory_match.group(1)
        result['mandatory_requirements'] = [s.strip().strip('"') for s in items.split(',') if s.strip()]
    else:
        result['mandatory_requirements'] = []

    # Extract preferred_requirements as a list
    preferred_match = re.search(r'"preferred_requirements"\s*:\s*\[([^\]]*)\]', raw_text, re.IGNORECASE)
    if preferred_match:
        items = preferred_match.group(1)
        result['preferred_requirements'] = [s.strip().strip('"') for s in items.split(',') if s.strip()]
    else:
        result['preferred_requirements'] = []

    # Extract responsibilities as a list
    responsibilities_match = re.search(r'"responsibilities"\s*:\s*\[([^\]]*)\]', raw_text, re.IGNORECASE)
    if responsibilities_match:
        items = responsibilities_match.group(1)
        result['responsibilities'] = [s.strip().strip('"') for s in items.split(',') if s.strip()]
    else:
        result['responsibilities'] = []

    # Extract required_tools as a list
    tools_match = re.search(r'"required_tools"\s*:\s*\[([^\]]*)\]', raw_text, re.IGNORECASE)
    if tools_match:
        items = tools_match.group(1)
        result['required_tools'] = [s.strip().strip('"') for s in items.split(',') if s.strip()]
    else:
        result['required_tools'] = []

    # Extract required_years_experience
    years_match = re.search(r'"required_years_experience"\s*:\s*([\d.]+)', raw_text, re.IGNORECASE)
    result['required_years_experience'] = float(years_match.group(1)) if years_match else 0.0

    # Extract required_domain
    domain_match = re.search(r'"required_domain"\s*:\s*"([^"]+)"', raw_text, re.IGNORECASE)
    result['required_domain'] = domain_match.group(1) if domain_match else ""

    return result

def run_modular_check(requirements: Any, cv_text: str, model_id: str) -> Dict[str, Any]:
    """
    Runs a specific modular check against the CV.
    """
    raw_response = LLMHandler().generate_response(
        prompt=PROMPTS["modular_check"]
            .replace("_REQUIREMENTS_", json.dumps(requirements, ensure_ascii=False))
            .replace("_CV_TEXT_", cv_text),
        system_prompt="You are an expert recruiter. Return only valid JSON. No markdown.",
        model_id=model_id
    )
    return parse_llm_modular_json_response(raw_response)

def get_structured_jd(jd_text: str, model_id: str = "llama3.2:latest") -> JDStructure:
    """
    Extracts structured requirements from the Job Description text.
    """
    raw_response = LLMHandler().generate_response(
        prompt=PROMPTS["extract_jd"].replace("_JD_", jd_text),
        system_prompt="You are a job description analyzer. Return only valid JSON. No markdown.",
        model_id=model_id
    )
    # Log raw response to file
    save_log(folder_name="extracted_jd_text", data=raw_response, ext="txt", prefix="jd_raw")
    
    data = parse_llm_jd_json_regex(raw_response)
    if not data:
        raise ValueError("Failed to extract structured requirements from the Job Description. Please ensure the JD is clear and try again.")
        
    try:
        return JDStructure(**data)
    except Exception as e:
        logging.exception(f"Error parsing JD structure: {e}")
        raise ValueError(f"Job Description structure validation failed: {str(e)}. Please check the JD formatting.")

def calculate_similarity(jd_text: str, cv_text: str, additional_instructions: str = "", model_id: str = "llama3.2:latest") -> Dict[str, Any]:
    try:
        # 1. Extract JD requirements
        jd_struct = get_structured_jd(jd_text, model_id)
        print("Extract JD requirements-Done , Data:",jd_struct)
        
        # 2. Initialize evaluation results
        modular_evals = {
            "mandatory": {},
            "preferred": {},
            "experience": {},
            "domain": {}
        }

        # 2a. Mandatory Check
        if jd_struct.mandatory_requirements:
            modular_evals["mandatory"] = run_modular_check(jd_struct.mandatory_requirements, cv_text, model_id)
            print("Mandatory Check-Done")
        else:
            modular_evals["mandatory"] = {"score": 1.0, "strong_skills": [], "weaknesses": [], "gaps": []}

        # 2b. Preferred and responsibilities Check
        prefered_responsibilities = jd_struct.preferred_requirements + jd_struct.responsibilities
        if prefered_responsibilities:
            modular_evals["preferred"] = run_modular_check(prefered_responsibilities, cv_text, model_id)
            print("Preferred Check-Done")
        else:
            modular_evals["preferred"] = {"score": 1.0, "strong_skills": [], "weaknesses": [], "gaps": []}

        # 2c. Experience Check
        if jd_struct.required_years_experience and jd_struct.required_years_experience > 0:
            years = jd_struct.required_years_experience or 0
            exp_req = f"{years} years of experience"
            modular_evals["experience"] = run_modular_check(exp_req, cv_text, model_id)
            print("Experience Check-Done")
        else:
            modular_evals["experience"] = {"score": 1.0, "strong_skills": [], "weaknesses": [], "gaps": []}

        # 2d. Domain and Tools Check
        domain_tools = [jd_struct.required_domain] + jd_struct.required_tools
        if domain_tools:
            modular_evals["domain"] = run_modular_check(domain_tools, cv_text, model_id)
            print("Domain and Tools Check-Done")
        else:
            modular_evals["domain"] = {"score": 1.0, "strong_skills": [], "weaknesses": [], "gaps": []}

        # 3. Compute scores safely
        weights = {
            "mandatory": 0.4,
            "preferred": 0.3,
            "experience": 0.2,
            "domain": 0.1
        }
        active_weights = {
            k: w for k, w in weights.items()
            if modular_evals[k]
        }

        weight_sum = sum(active_weights.values())

        final_score = sum(
            modular_evals[k].get("score", 0) * w
            for k, w in active_weights.items()
        ) / weight_sum

        # 4. Aggregate strong skills, weaknesses, and gaps modular-wise
        # Prepare missing skills as list of strings
        missing_skills_list = []
        for eval_result in modular_evals.values():
            if eval_result and "missing_skills" in eval_result:
                for s in eval_result["missing_skills"]:
                    if isinstance(s, str):
                        missing_skills_list.append(s)
                    elif isinstance(s, dict) and "title" in s:
                        missing_skills_list.append(s["title"])

        # Prepare matching skills as list of strings
        matching_skills_list = []
        for eval_result in modular_evals.values():
            if eval_result and "matching_skills" in eval_result:
                for s in eval_result["matching_skills"]:
                    if isinstance(s, str):
                        matching_skills_list.append(s)
                    elif isinstance(s, dict) and "title" in s:
                        matching_skills_list.append(s["title"])

        # Prepare gaps as list of GapItem objects
        gaps_list = []
        for eval_result in modular_evals.values():
            if eval_result and "gap" in eval_result:
                for g in eval_result["gap"]:
                    if isinstance(g, dict) and "title" in g and "description" in g:
                        gaps_list.append(GapItem(**g))

        # 5. Combine explanations
        explanation = " | ".join(
            eval_result.get("explanation", "") for eval_result in modular_evals.values() if eval_result
        )

        print('Missing Skills:', missing_skills_list)
        print('Matching Skills:', matching_skills_list)
        print('Gaps:', gaps_list)
        # 6. Prepare final output
        output = ScoringOutput(
            final_score=final_score,
            mandatory_match_score=modular_evals["mandatory"].get("score", 0.0) if modular_evals["mandatory"] else 0.0,
            preferred_match_score=modular_evals["preferred"].get("score", 0.0) if modular_evals["preferred"] else 0.0,
            experience_match_score=modular_evals["experience"].get("score", 0.0) if modular_evals["experience"] else 0.0,
            domain_match_score=modular_evals["domain"].get("score", 0.0) if modular_evals["domain"] else 0.0,
            missing_skills=deduplicate_skills_fuzzy(missing_skills_list),
            matching_skills=deduplicate_skills_fuzzy(matching_skills_list),
            gap_analysis=deduplicate_gaps_fuzzy(gaps_list),
            explanation_summary=explanation or "Evaluation complete.",
            modular_results=modular_evals
        )

        # Log the data for debugging
        log_data = {
            "input_jd": jd_struct.dict(),
            "scoring_result": output.dict()
        }
        save_log(folder_name="nlp_checking_data", data=log_data, ext="json", prefix="screening")

        result = output.dict()
        result["original_text"] = cv_text
        return result

    except Exception as e:
        logging.exception(f"Error calculating similarity: {e}")
        raise ValueError(f"Failed to calculate similarity: {str(e)}")
