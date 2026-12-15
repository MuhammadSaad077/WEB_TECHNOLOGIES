import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, field_validator
from pymongo.errors import DuplicateKeyError

router = APIRouter(prefix="/api/auth")
hasher = PasswordHasher()
COOKIE = "brickshop_session"
LIFETIME = 60 * 60 * 8
EMAIL = r"^[^\s@.]+(\.[^\s@.]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$"


class Credentials(BaseModel):
    email: str = Field(max_length=254, pattern=EMAIL)
    password: str = Field(min_length=8, max_length=128, repr=False)

    @field_validator("email", mode="before")
    @classmethod
    def normalize(cls, value):
        return value.strip().lower() if isinstance(value, str) else value


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def clear_session(request):
    token = request.cookies.get(COOKIE)
    if token:
        request.app.state.db.sessions.delete_one({"_id": token_hash(token)})


def current_user(request: Request):
    db = request.app.state.db
    token = request.cookies.get(COOKIE)
    if not token:
        return None
    session = db.sessions.find_one({
        "_id": token_hash(token),
        "expires_at": {"$gt": datetime.now(timezone.utc)},
    })
    if session:
        return db.users.find_one({"_id": session["user_id"]}, {"email": 1})
    return None


def require_user(user=Depends(current_user)):
    if not user:
        raise HTTPException(401, "Sign in to place an order.")
    return user


@router.post("/register", status_code=201)
def register(body: Credentials, request: Request):
    if not body.password.strip():
        raise HTTPException(400, "Choose a password with non-space characters.")
    try:
        request.app.state.db.users.insert_one({
            "email": body.email,
            "password_hash": hasher.hash(body.password),
        })
    except DuplicateKeyError:
        raise HTTPException(409, "Email already registered. Sign in instead.")
    return {"email": body.email}


@router.post("/login")
def login(body: Credentials, request: Request, response: Response):
    db = request.app.state.db
    account = db.users.find_one({"email": body.email})
    denied = HTTPException(401, "Incorrect email or password.")
    if not account:
        raise denied
    try:
        hasher.verify(account["password_hash"], body.password)
    except VerifyMismatchError:
        raise denied

    clear_session(request)
    token = secrets.token_urlsafe(32)
    db.sessions.insert_one({
        "_id": token_hash(token),
        "user_id": account["_id"],
        "expires_at": datetime.now(timezone.utc) + timedelta(seconds=LIFETIME),
    })
    response.set_cookie(
        COOKIE, token, max_age=LIFETIME, httponly=True, samesite="strict",
        secure=os.getenv("COOKIE_SECURE") == "1", path="/api",
    )
    return {"email": account["email"]}


@router.get("/me")
def session_info(user=Depends(current_user)):
    return {"email": user["email"] if user else None}


@router.post("/logout", status_code=204)
def logout(request: Request):
    clear_session(request)
    response = Response(status_code=204)
    response.delete_cookie(COOKIE, path="/api")
    return response
