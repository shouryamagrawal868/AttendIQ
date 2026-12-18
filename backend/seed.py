"""Seeds demo data on first run (only if the users collection is empty).
Run manually with:  python seed.py --reset   (wipes and re-seeds)
"""
import random
import sys
from datetime import date, timedelta

from auth import hash_password
from database import attendance, subjects, users
from utils import new_id

TEACHERS = [("Dr. Meera Iyer", "teacher@demo.com"), ("Prof. Rohan Gupta", "rohan@demo.com"),
            ("Dr. Kavita Rao", "kavita@demo.com")]
# (name, code, index of teacher above)
SUBJECTS = [("Data Structures", "CS201", 0), ("Database Systems", "CS202", 0),
            ("Operating Systems", "CS203", 1), ("Computer Networks", "CS204", 2)]
STUDENTS = ["Aarav Sharma", "Riya Verma", "Kabir Singh", "Ananya Patel", "Vihaan Mehta",
            "Ishita Joshi", "Arjun Nair", "Diya Kapoor", "Reyansh Gupta", "Saanvi Reddy",
            "Aditya Rao", "Meera Desai", "Rohan Malhotra", "Kiara Bansal", "Yash Chopra",
            "Tanvi Kulkarni", "Dev Agarwal", "Pooja Yadav", "Nikhil Jain", "Sneha Mishra"]
LOW = {3, 7, 12, 16, 18}  # students with poor attendance -> show up as defaulters


def seed_if_empty() -> bool:
    if users.count_documents({}):
        return False
    random.seed(42)  # same data every run
    # Hash once per password (bcrypt is slow on purpose) and reuse it.
    pw = {k: hash_password(k) for k in ("Admin@123", "Teacher@123", "Student@123")}
    users.insert_one({"_id": new_id(), "name": "Admin User", "email": "admin@demo.com",
                      "password": pw["Admin@123"], "role": "admin"})
    teacher_ids = []
    for name, email in TEACHERS:
        tid = new_id()
        teacher_ids.append(tid)
        users.insert_one({"_id": tid, "name": name, "email": email,
                          "password": pw["Teacher@123"], "role": "teacher"})
    student_ids = []
    for i, name in enumerate(STUDENTS):
        sid = new_id()
        student_ids.append(sid)
        email = "student@demo.com" if i == 0 else name.lower().replace(" ", ".") + "@demo.com"
        users.insert_one({"_id": sid, "name": name, "email": email, "password": pw["Student@123"],
                          "role": "student", "roll_no": f"CS25{i + 1:03d}"})
    subject_ids = []
    for name, code, t in SUBJECTS:
        sub_id = new_id()
        subject_ids.append(sub_id)
        subjects.insert_one({"_id": sub_id, "name": name, "code": code, "teacher_id": teacher_ids[t]})

    # ~4 weeks of weekday classes, ending yesterday (so a teacher can mark today live)
    days = [date.today() - timedelta(days=n) for n in range(1, 29)]
    days = [d for d in days if d.weekday() < 5]
    records = []
    for i, sid in enumerate(student_ids):
        chance = random.uniform(0.55, 0.68) if i in LOW else random.uniform(0.82, 0.97)
        for j, sub_id in enumerate(subject_ids):
            p = 0.6 if (i == 0 and j == 3) else chance  # demo student: one weak subject -> warning banner
            teacher = teacher_ids[SUBJECTS[j][2]]
            for d in days:
                records.append({"_id": new_id(), "student_id": sid, "subject_id": sub_id,
                                "date": d.isoformat(), "status": "present" if random.random() < p else "absent",
                                "marked_by": teacher})
    attendance.insert_many(records)
    print(f"Seeded demo data: {len(student_ids)} students, {len(records)} attendance records")
    return True


if __name__ == "__main__":
    if "--reset" in sys.argv:
        for c in (users, subjects, attendance):
            c.delete_many({})
    seed_if_empty()
