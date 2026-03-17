import json
import re
from app.prompts.system_prompt import SYSTEM_PROMPT
from app.utils.llm_client import generate_llm_response


def generate_career_advice(user):

    user_prompt = f"""
User Profile
Name: {user.name}
Education: {user.education}
Interest: {user.interest}
Skills: {user.skills}
Learning Time: {user.availability}
Career Goal: {user.goal}
Location: {user.location}

Return ONLY valid JSON.
Do NOT include any explanation.
Do NOT wrap inside "json" key.
"""

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt}
    ]

    try:
        response = generate_llm_response(messages)

        print("RAW RESPONSE:", response)

        # Clean response
        clean_response = response.strip()

        # remove markdown
        clean_response = clean_response.replace("```json", "").replace("```", "").strip()

        # extract JSON safely
        match = re.search(r"\{.*\}", clean_response, re.DOTALL)

        if not match:
            print("BAD RESPONSE:", clean_response)
            raise ValueError("No JSON found")

        json_text = match.group()

        # fix common Ollama issue
        if json_text.startswith('"json"'):
            json_text = "{" + json_text + "}"

        result = json.loads(json_text)

        # unwrap if model returns {"json": {...}}
        if "json" in result:
            result = result["json"]

        # fallback defaults
        result.setdefault("greeting", f"Hi {user.name}, here’s your career roadmap")
        result.setdefault("career_path", "Not specified")
        result.setdefault("job_roles", [])
        result.setdefault("top_skills", [])
        result.setdefault("roadmap", [])
        result.setdefault("salary_range", "Not available")
        for step in result.get("roadmap", []):
            seen = set()
            unique_resources = []

            for r in step.get("resources", []):
                key = (r.get("name"), r.get("platform"))
                if key not in seen:
                    seen.add(key)
                    unique_resources.append(r)

            step["resources"] = unique_resources
        if "top_skills" in result:
            result["skills_to_learn"] = result["top_skills"]

        return result

    except Exception as e:
        print("ERROR:", str(e))

        return {
            "error": "Please provide valid career-related information."
        }
