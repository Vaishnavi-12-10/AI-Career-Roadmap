from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from app.models.user_profile import UserProfile
from app.services.career_advisor import generate_career_advice

router = APIRouter()


import re

def is_valid_input(user: UserProfile):
    return all([
        user.name.strip(),
        user.education.strip(),
        user.interest.strip(),
        user.skills.strip(),
        user.availability.strip(),
        user.goal.strip()
    ])

def is_gibberish(text: str) -> bool:
    if not text:
        return False
    # 5+ consecutive consonants or 4+ identical characters
    if re.search(r'[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}', text):
        return True
    if re.search(r'([a-zA-Z])\1{3,}', text):
        return True
    return False

def has_gibberish_inputs(user: UserProfile) -> bool:
    fields = [user.name, user.education, user.interest, user.skills, user.availability, user.goal, user.location]
    return any(is_gibberish(val) for val in fields if val)


@router.post("/career-advice")
def career_advice(user: UserProfile, request: Request):

    print("USER:", user.dict())

    try:
        # ❌ Invalid empty input
        if not is_valid_input(user):
            return JSONResponse(content={
                "error": "Please fill all fields properly"
            })

        # ❌ Gibberish detection (keyboard mash)
        if has_gibberish_inputs(user):
            return JSONResponse(content={
                "error": "The data looks incorrect. Please enter valid meaningful words instead of random letters."
            })

        # ✅ Call service
        result = generate_career_advice(user)

        print("RESULT:", result)

        # ❌ If backend returns non-dict
        if not isinstance(result, dict):
            return JSONResponse(content={
                "error": "Invalid response from AI"
            })

        # ❌ If backend already returned error
        if "error" in result:
            return JSONResponse(content=result)

        # ✅ FINAL SAFETY DEFAULTS (NEW FORMAT)
        result.setdefault("greeting", f"Hi {user.name} 👋")
        result.setdefault("career_path", user.goal or "Not specified")
        result.setdefault("phases", [])
        result.setdefault("projects", [])
        result.setdefault("timeline", [])
        result.setdefault("tools", [])
        result.setdefault("tips", [])

        return JSONResponse(content=result)

    except Exception as e:
        print("ERROR:", str(e))

        return JSONResponse(
            status_code=500,
            content={
                "error": f"Backend failed: {str(e)}"
            }
        )