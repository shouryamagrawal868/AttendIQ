"""Pydantic models = request validation. FastAPI returns 422 if a field is invalid."""
from typing import List, Literal, Optional
from pydantic import BaseModel, Field

EMAIL = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class LoginIn(BaseModel):
    email: str = Field(pattern=EMAIL)
    password: str = Field(min_length=1)


class UserIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    email: str = Field(pattern=EMAIL)
    password: Optional[str] = Field(default=None, min_length=6)  # optional when editing
    role: Literal["student", "teacher"]
    roll_no: Optional[str] = None  # students only


class SubjectIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    code: str = Field(min_length=2, max_length=12)
    teacher_id: Optional[str] = None  # this is how a subject is "assigned" to a teacher


class Record(BaseModel):
    student_id: str
    status: Literal["present", "absent"]


class AttendanceIn(BaseModel):
    subject_id: str
    date: str  # YYYY-MM-DD
    records: List[Record]
