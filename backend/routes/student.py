"""Student: own summary and attendance history (never anyone else's)."""
from fastapi import APIRouter, Depends

from auth import require_role
from database import attendance, subjects
from utils import pct, stats

router = APIRouter(prefix="/api/student", tags=["student"])


@router.get("/summary")
def summary(student: dict = Depends(require_role("student"))):
    st = stats({"student_id": student["_id"]})
    rows, all_present, all_total = [], 0, 0
    for s in subjects.find().sort("code", 1):
        present, total = st.get((student["_id"], s["_id"]), [0, 0])
        all_present += present
        all_total += total
        rows.append({"id": s["_id"], "name": s["name"], "code": s["code"],
                     "present": present, "absent": total - present, "total": total,
                     "percentage": pct(present, total)})
    return {"overall": pct(all_present, all_total), "present": all_present,
            "absent": all_total - all_present, "subjects": rows}


@router.get("/history")
def history(student: dict = Depends(require_role("student"))):
    names = {s["_id"]: s["name"] for s in subjects.find()}
    recs = attendance.find({"student_id": student["_id"]}).sort("date", -1)
    return [{"date": r["date"], "subject": names.get(r["subject_id"], "?"), "status": r["status"]}
            for r in recs]
