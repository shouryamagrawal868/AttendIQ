"""Shared helpers, mainly the attendance-percentage maths."""
import uuid
from collections import defaultdict

from database import attendance

THRESHOLD = 75  # minimum attendance % required


def new_id() -> str:
    return uuid.uuid4().hex


def pct(present: int, total: int) -> float:
    return round(present * 100 / total, 1) if total else 0.0


def public(user: dict) -> dict:
    """User document -> JSON-safe dict (no password hash, `_id` renamed `id`)."""
    out = {k: v for k, v in user.items() if k not in ("password", "_id")}
    out["id"] = user["_id"]
    return out


def stats(match: dict | None = None) -> dict:
    """Count attendance per (student, subject) -> [present, total].

    One MongoDB aggregation groups records by student, subject and status,
    so every dashboard/report/CSV uses the same numbers.
    """
    result = defaultdict(lambda: [0, 0])
    pipeline = [
        {"$match": match or {}},
        {"$group": {"_id": {"s": "$student_id", "sub": "$subject_id", "st": "$status"},
                    "n": {"$sum": 1}}},
    ]
    for row in attendance.aggregate(pipeline):
        key = (row["_id"]["s"], row["_id"]["sub"])
        result[key][1] += row["n"]
        if row["_id"]["st"] == "present":
            result[key][0] += row["n"]
    return result
