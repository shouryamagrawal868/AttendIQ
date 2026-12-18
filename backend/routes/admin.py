"""Admin: dashboard stats + CRUD for students, teachers and subjects."""
from fastapi import APIRouter, Depends, HTTPException

from auth import hash_password, require_role
from database import attendance, subjects, users
from models import SubjectIn, UserIn
from utils import new_id, pct, public, stats

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_role("admin"))])


@router.get("/stats")
def dashboard_stats():
    totals = stats().values()
    return {
        "students": users.count_documents({"role": "student"}),
        "teachers": users.count_documents({"role": "teacher"}),
        "subjects": subjects.count_documents({}),
        "overall_attendance": pct(sum(p for p, _ in totals), sum(t for _, t in totals)),
    }


# ---------- Students & teachers ----------
@router.get("/users")
def list_users(role: str):
    return [public(u) for u in users.find({"role": role}).sort("name", 1)]


@router.post("/users", status_code=201)
def create_user(body: UserIn):
    if not body.password:
        raise HTTPException(422, "Password is required for a new user")
    if users.find_one({"email": body.email.lower()}):
        raise HTTPException(409, "A user with this email already exists")
    doc = {"_id": new_id(), "name": body.name, "email": body.email.lower(),
           "password": hash_password(body.password), "role": body.role, "roll_no": body.roll_no}
    users.insert_one(doc)
    return public(doc)


@router.put("/users/{user_id}")
def update_user(user_id: str, body: UserIn):
    user = users.find_one({"_id": user_id, "role": {"$in": ["student", "teacher"]}})
    if not user:
        raise HTTPException(404, "User not found")
    clash = users.find_one({"email": body.email.lower(), "_id": {"$ne": user_id}})
    if clash:
        raise HTTPException(409, "A user with this email already exists")
    changes = {"name": body.name, "email": body.email.lower(), "roll_no": body.roll_no}
    if body.password:  # only change the password if a new one was typed
        changes["password"] = hash_password(body.password)
    users.update_one({"_id": user_id}, {"$set": changes})
    return public(users.find_one({"_id": user_id}))


@router.delete("/users/{user_id}")
def delete_user(user_id: str):
    user = users.find_one({"_id": user_id, "role": {"$in": ["student", "teacher"]}})
    if not user:
        raise HTTPException(404, "User not found")
    if user["role"] == "student":
        attendance.delete_many({"student_id": user_id})  # remove their records too
    else:
        subjects.update_many({"teacher_id": user_id}, {"$set": {"teacher_id": None}})
    users.delete_one({"_id": user_id})
    return {"deleted": True}


# ---------- Subjects ----------
@router.get("/subjects")
def list_subjects():
    names = {u["_id"]: u["name"] for u in users.find({"role": "teacher"})}
    return [{"id": s["_id"], "name": s["name"], "code": s["code"], "teacher_id": s.get("teacher_id"),
             "teacher_name": names.get(s.get("teacher_id"))} for s in subjects.find().sort("code", 1)]


def _check_teacher(teacher_id):
    if teacher_id and not users.find_one({"_id": teacher_id, "role": "teacher"}):
        raise HTTPException(422, "Selected teacher does not exist")


@router.post("/subjects", status_code=201)
def create_subject(body: SubjectIn):
    _check_teacher(body.teacher_id)
    if subjects.find_one({"code": body.code.upper()}):
        raise HTTPException(409, "Subject code already exists")
    doc = {"_id": new_id(), "name": body.name, "code": body.code.upper(), "teacher_id": body.teacher_id}
    subjects.insert_one(doc)
    return {"id": doc["_id"]}


@router.put("/subjects/{subject_id}")
def update_subject(subject_id: str, body: SubjectIn):
    _check_teacher(body.teacher_id)
    clash = subjects.find_one({"code": body.code.upper(), "_id": {"$ne": subject_id}})
    if clash:
        raise HTTPException(409, "Subject code already exists")
    res = subjects.update_one({"_id": subject_id}, {"$set": {
        "name": body.name, "code": body.code.upper(), "teacher_id": body.teacher_id}})
    if not res.matched_count:
        raise HTTPException(404, "Subject not found")
    return {"updated": True}


@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id: str):
    if not subjects.delete_one({"_id": subject_id}).deleted_count:
        raise HTTPException(404, "Subject not found")
    attendance.delete_many({"subject_id": subject_id})
    return {"deleted": True}
