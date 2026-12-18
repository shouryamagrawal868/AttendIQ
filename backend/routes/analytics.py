"""Analytics for admin (all subjects) and teacher (own subjects): charts, defaulters, CSV."""
import csv
import io

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from auth import require_role
from database import subjects, users
from utils import THRESHOLD, pct, stats

router = APIRouter(prefix="/api/analytics", tags=["analytics"])
staff = require_role("admin", "teacher")


def scope(user: dict) -> list:
    """Subjects this user may see: everything for admin, own for teacher."""
    query = {} if user["role"] == "admin" else {"teacher_id": user["_id"]}
    return list(subjects.find(query).sort("code", 1))


@router.get("/overview")
def overview(user: dict = Depends(staff)):
    subs = scope(user)
    st = stats({"subject_id": {"$in": [s["_id"] for s in subs]}})
    # Bar chart data: attendance % per subject
    subject_wise = []
    for s in subs:
        rows = [v for (_, sub), v in st.items() if sub == s["_id"]]
        subject_wise.append({"subject": s["name"], "code": s["code"],
                             "percentage": pct(sum(p for p, _ in rows), sum(t for _, t in rows))})
    # Pie chart data + per-student totals for the defaulter list
    present = absent = 0
    per_student = {}
    for (student_id, _), (p, t) in st.items():
        present += p
        absent += t - p
        a = per_student.setdefault(student_id, [0, 0])
        a[0] += p
        a[1] += t
    names = {u["_id"]: u for u in users.find({"role": "student"})}
    defaulters = sorted(
        [{"id": sid, "name": names[sid]["name"], "roll_no": names[sid].get("roll_no"),
          "percentage": pct(p, t), "present": p, "total": t}
         for sid, (p, t) in per_student.items() if sid in names and t and pct(p, t) < THRESHOLD],
        key=lambda d: d["percentage"])
    return {"subject_wise": subject_wise, "present": present, "absent": absent, "defaulters": defaulters}


@router.get("/export")
def export_csv(user: dict = Depends(staff)):
    """CSV: one row per student per subject with attendance % and status."""
    subs = {s["_id"]: s for s in scope(user)}
    st = stats({"subject_id": {"$in": list(subs)}})
    students = {u["_id"]: u for u in users.find({"role": "student"})}
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(["Roll No", "Student", "Email", "Subject", "Present", "Total Classes", "Attendance %", "Status"])
    for (sid, sub_id), (p, t) in sorted(st.items(), key=lambda kv: (subs[kv[0][1]]["code"], students[kv[0][0]]["name"])):
        if sid not in students:
            continue
        pc = pct(p, t)
        u = students[sid]
        w.writerow([u.get("roll_no", ""), u["name"], u["email"], subs[sub_id]["name"], p, t, pc,
                    "Defaulter" if pc < THRESHOLD else "OK"])
    return Response(out.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=attendance_report.csv"})
