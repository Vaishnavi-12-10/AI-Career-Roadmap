from pydantic import BaseModel
from typing import Optional

class UserProfile(BaseModel):
    name: str
    education: str
    interest: str
    skills: str
    availability: str   
    goal: str           
    location: str = ""