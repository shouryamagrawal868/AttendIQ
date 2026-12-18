"""MongoDB connection. Three collections: users, subjects, attendance."""
import os
from dotenv import load_dotenv

load_dotenv()
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "attendiq")

if MONGO_URL == "mongomock":  # in-memory fake DB: handy when MongoDB isn't installed
    import mongomock
    client = mongomock.MongoClient()
else:
    from pymongo import MongoClient
    client = MongoClient(MONGO_URL)

db = client[DB_NAME]
users = db["users"]            # admin / teacher / student accounts
subjects = db["subjects"]      # name, code, teacher_id
attendance = db["attendance"]  # student_id, subject_id, date, status, marked_by
