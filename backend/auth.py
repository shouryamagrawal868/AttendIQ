"""Password hashing (bcrypt) + JWT creation/verification + role guards."""
import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from database import users

SECRET = os.getenv("JWT_SECRET", "change-me")
ALGORITHM = "HS256"
bearer = HTTPBearer()  # reads the "Authorization: Bearer <token>" header


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def create_token(user: dict) -> str:
    """Token carries the user id (sub) and role, and expires after 8 hours."""
    payload = {"sub": user["_id"], "role": user["role"],
               "exp": datetime.now(timezone.utc) + timedelta(hours=8)}
    return jwt.encode(payload, SECRET, algorithm=ALGORITHM)


def current_user(cred: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    """Dependency: decode the token and load the user from MongoDB."""
    try:
        data = jwt.decode(cred.credentials, SECRET, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = users.find_one({"_id": data["sub"]})
    if not user:
        raise HTTPException(401, "User no longer exists")
    return user


def require_role(*roles: str):
    """Dependency factory: only let the listed roles through (else 403)."""
    def checker(user: dict = Depends(current_user)) -> dict:
        if user["role"] not in roles:
            raise HTTPException(403, "You do not have access to this resource")
        return user
    return checker
