"""Teacher: own subjects, mark/edit attendance, past records, subject report."""
from datetime import date as dt

from fastapi import APIRouter, Depends, HTTPException

from auth import require_role
from database import attendance, subjects, users
from models import AttendanceIn
from utils import THRESHOLD, new_id, pct, stats

router = APIRouter(prefix="/api/teacher", tags=["teacher"])
teacher_only = require_role("teacher")


def own_subject(teacher: dict, subject_id: str) -> dict:
    """A teacher may only touch subjects assigned to them."""
    subject = subjects.find_one({"_id": subject_id, "teacher_id": teacher["_id"]})
    if not subject:
        raise HTTPException(403, "This subject is not assigned to you")
    return subject


def students():
    return list(users.find({"role": "student"}).sort("roll_no", 1))  # every student takes every subject


@router.get("/subjects")
def my_subjects(teacher: dict = Depends(teacher_only)):
    count = users.count_documents({"role": "student"})
    out = []
    for s in subjects.find({"teacher_id": teacher["_id"]}):
        totals = [v for (_, sub), v in stats({"subject_id": s["_id"]}).items()]
        out.append({"id": s["_id"], "name": s["name"], "code": s["code"], "students": count,
                    "average": pct(sum(p for p, _ in totals), sum(t for _, t in totals))})
    return out


@router.get("/attendance")
def get_attendance(subject_id: str, date: str, teacher: dict = Depends(teacher_only)):
    """Student list for a subject+date, with any status already saved."""
    own_subject(teacher, subject_id)
    saved = {r["student_id"]: r["status"] for r in attendance.find({"subject_id": subject_id, "date": date})}
    return {"marked": bool(saved),
            "students": [{"id": s["_id"], "name": s["name"], "roll_no": s.get("roll_no"),
                          "status": saved.get(s["_id"], "present")} for s in students()]}


@router.post("/attendance")
def save_attendance(body: AttendanceIn, teacher: dict = Depends(teacher_only)):
    """Create or overwrite (upsert) one record per student for the day."""
    own_subject(teacher, body.subject_id)
    try:
        day = dt.fromisoformat(body.date)
    except ValueError:
        raise HTTPException(422, "Date must be YYYY-MM-DD")
    if day > dt.today():
        raise HTTPException(422, "Cannot mark attendance for a future date")
    for r in body.records:
        attendance.update_one(
            {"student_id": r.student_id, "subject_id": body.subject_id, "date": body.date},
            {"$set": {"status": r.status, "marked_by": teacher["_id"]},
             "$setOnInsert": {"_id": new_id()}},
            upsert=True)
    return {"saved": len(body.records)}


@router.get("/history")
def history(subject_id: str, teacher: dict = Depends(teacher_only)):
    """One row per date that has records: how many present/absent."""
    own_subject(teacher, subject_id)
    days = {}
    for r in attendance.find({"subject_id": subject_id}):
        d = days.setdefault(r["date"], {"date": r["date"], "present": 0, "absent": 0})
        d[r["status"]] += 1
    return sorted(days.values(), key=lambda d: d["date"], reverse=True)


@router.get("/report/{subject_id}")
def report(subject_id: str, teacher: dict = Depends(teacher_only)):
    """Each student's attendance % in this subject (low = below 75%)."""
    own_subject(teacher, subject_id)
    st = stats({"subject_id": subject_id})
    rows = []
    for s in students():
        present, total = st.get((s["_id"], subject_id), [0, 0])
        p = pct(present, total)
        rows.append({"id": s["_id"], "name": s["name"], "roll_no": s.get("roll_no"),
                     "present": present, "total": total, "percentage": p,
                     "low": total > 0 and p < THRESHOLD})
    return rows
