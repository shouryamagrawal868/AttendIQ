"""POST /api/auth/login and GET /api/auth/me"""
from fastapi import APIRouter, Depends, HTTPException

from auth import create_token, current_user, verify_password
from database import users
from models import LoginIn
from utils import public

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
def login(body: LoginIn):
    user = users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(401, "Incorrect email or password")
    return {"token": create_token(user), "user": public(user)}


@router.get("/me")
def me(user: dict = Depends(current_user)):
    return public(user)
