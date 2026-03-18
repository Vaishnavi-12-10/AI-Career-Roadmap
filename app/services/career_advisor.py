import json
import re
from app.prompts.system_prompt import SYSTEM_PROMPT
from app.utils.llm_client import generate_llm_response


# ✅ Extract first valid JSON
def extract_first_json(text):
    stack = []
    start = None

    for i, char in enumerate(text):
        if char == "{":
            if start is None:
                start = i
            stack.append(char)

        elif char == "}":
            if stack:
                stack.pop()
                if not stack:
                    return text[start:i+1]

    return None


# ✅ Fix common LLM JSON issues
def fix_common_json_issues(text):
    # Step 1: Strip bare numeric lines like "0." or "1." on their own line
    text = re.sub(r'^\s*\d+\.\s*$', '', text, flags=re.MULTILINE)

    # Step 2: Strip inline numbering before { [ or " e.g. "0. {" or "0. \""
    text = re.sub(r'\d+\.\s*(?=[{\["])', '', text)

    # Step 3: After removing the digit-dot line, an orphaned { may remain
    # alone on a line immediately before the real { of the next array item.
    # Pattern: '{' then only whitespace/newlines then another '{'
    # Safe because legitimate nested objects always have a key between: { "k": {
    text = re.sub(r'\{(\s*\n\s*)\{', '{', text)

    # Step 4: Remove trailing commas before } or ]
    text = re.sub(r',\s*}', '}', text)
    text = re.sub(r',\s*]', ']', text)

    return text


# ✅ Safe JSON load
def safe_json_load(text):
    try:
        return json.loads(text)
    except Exception as e:
        print("JSON ERROR:", e)
        return None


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
"""

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt}
    ]

    try:
        response = generate_llm_response(messages)

        print("RAW RESPONSE:", response)

        # ✅ Clean response
        clean_response = response.strip()
        clean_response = clean_response.replace("```json", "").replace("```", "").strip()

        # ✅ Extract JSON
        json_text = extract_first_json(clean_response)

        if json_text:
            # 🔥 Fix JSON issues
            json_text = fix_common_json_issues(json_text)

            result = safe_json_load(json_text)

            if result:
                # unwrap if needed
                if isinstance(result, dict) and "json" in result:
                    result = result["json"]

                # defaults
                result.setdefault("greeting", f"Hi {user.name} 👋")
                result.setdefault("career_path", user.goal or "Not specified")
                result.setdefault("phases", [])
                result.setdefault("projects", [])
                result.setdefault("timeline", [])
                result.setdefault("tools", [])
                result.setdefault("tips", [])

                # clean phases
                for phase in result.get("phases", []):
                    phase.setdefault("phase_title", "Phase")
                    phase.setdefault("duration", "")
                    phase.setdefault("description", "")
                    phase.setdefault("topics", [])
                    phase.setdefault("practice", [])
                    phase.setdefault("goal", "")

                    cleaned_practice = []
                    for item in phase.get("practice", []):
                        if isinstance(item, dict):
                            cleaned_practice.extend(item.values())
                        else:
                            cleaned_practice.append(item)

                    phase["practice"] = cleaned_practice

                if result["phases"]:
                    return result

        # ❌ If JSON fails → send raw response
        print("⚠ Sending RAW response to frontend")
        return {
            "raw_response": clean_response
        }

    except Exception as e:
        print("ERROR:", str(e))

        return {
            "raw_response": str(e)
        }