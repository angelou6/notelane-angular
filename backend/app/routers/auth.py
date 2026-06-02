from fastapi import HTTPException, Response

from ..core.dependencies import SessionDep, ensure_initial_note
from ..models.models import User
from ..schemas.schemas import LoginIn, RegisterIn, UserOut
from ..core.security import hash_password, make_session, verify_password
from ..utils.serializers import user_out
from sqlmodel import select


def register_routes(app):
    @app.post("/api/auth/register", response_model=UserOut)
    def register(data: RegisterIn, response: Response, session: SessionDep):
        if data.password != data.password_confirm:
            raise HTTPException(status_code=400, detail="Passwords do not match")
        existing = session.exec(
            select(User).where(User.username == data.username)
        ).one_or_none()
        if existing:
            raise HTTPException(status_code=409, detail="Username already exists")
        user = User(
            username=data.username,
            password_hash=hash_password(data.password),
            is_admin=data.is_admin,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        ensure_initial_note(user, session)
        response.set_cookie(
            "notelane_session",
            make_session(user.id or 0),
            httponly=True,
            samesite="lax",
        )
        return user_out(user)

    @app.post("/api/auth/login", response_model=UserOut)
    def login(data: LoginIn, response: Response, session: SessionDep):
        user = session.exec(
            select(User).where(User.username == data.username, User.deleted == False)
        ).one_or_none()  # noqa: E712
        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        ensure_initial_note(user, session)
        response.set_cookie(
            "notelane_session",
            make_session(user.id or 0),
            httponly=True,
            samesite="lax",
        )
        return user_out(user)

    @app.post("/api/auth/logout")
    def logout(response: Response):
        response.delete_cookie("notelane_session")
        return {"ok": True}
