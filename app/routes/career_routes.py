from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from app.models.user_profile import UserProfile
from app.services.career_advisor import generate_career_advice

router = APIRouter()


def is_valid_input(user: UserProfile):
    return all([
        user.name.strip(),
        user.education.strip(),
        user.interest.strip(),
        user.skills.strip(),
        user.availability.strip(),
        user.goal.strip()
    ])


@router.post("/career-advice")
def career_advice(user: UserProfile, request: Request):

    print("USER:", user.dict())

    try:
        if not is_valid_input(user):
            return JSONResponse(content={
                "greeting": "Please fill all fields properly",
                "career_path": "Invalid input",
                "job_roles": [],
                "skills_to_learn": [],
                "roadmap": [],
                "salary_range": "Not available"
            })

        # 🔥 SAFE CALL
        result = generate_career_advice(user)

        print("RESULT:", result)  # 👈 DEBUG

        # ✅ Ensure it's always dict
        if not isinstance(result, dict):
            return JSONResponse(content={
        "greeting": "Something went wrong",
        "career_path": "Invalid response",
        "job_roles": [],
        "skills_to_learn": [],
        "roadmap": [],
        "salary_range": "Not available"
    })

        return JSONResponse(content=result)

    except Exception as e:
        print("ERROR:", str(e))  # 👈 THIS WILL SHOW REAL ISSUE

        return JSONResponse(
            status_code=500,
            content={
                "error": f"Backend failed: {str(e)}"
            }
        )