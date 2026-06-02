import hashlib
import hmac
import json
import os
import secrets
from base64 import urlsafe_b64decode, urlsafe_b64encode

SECRET_KEY = os.getenv("NOTELANE_SECRET_KEY", "change-this-dev-secret")


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 240_000)
    return f"pbkdf2_sha256${salt}${digest.hex()}"


def verify_password(password: str, password_hash: str) -> bool:
    try:
        _, salt, expected = password_hash.split("$", 2)
    except ValueError:
        return False
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), 240_000
    ).hex()
    return hmac.compare_digest(digest, expected)


def make_session(user_id: int) -> str:
    payload = urlsafe_b64encode(json.dumps({"user_id": user_id}).encode()).decode()
    signature = hmac.new(
        SECRET_KEY.encode(), payload.encode(), hashlib.sha256
    ).hexdigest()
    return f"{payload}.{signature}"


def read_session(token: str | None) -> int | None:
    if not token:
        return None
    try:
        payload, signature = token.split(".", 1)
    except ValueError:
        return None
    expected = hmac.new(
        SECRET_KEY.encode(), payload.encode(), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(signature, expected):
        return None
    try:
        data = json.loads(urlsafe_b64decode(payload.encode()).decode())
    except (ValueError, json.JSONDecodeError):
        return None
    return data.get("user_id")
