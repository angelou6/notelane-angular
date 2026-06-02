from fastapi import File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlmodel import select

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import User
from ..schemas.schemas import PreferencesIn, UserOut
from ..utils.serializers import user_out


def register_routes(app):
    @app.get("/api/me", response_model=UserOut)
    def me(user: CurrentUser):
        return user_out(user)

    @app.patch("/api/me", response_model=UserOut)
    def update_me(data: PreferencesIn, user: CurrentUser, session: SessionDep):
        if data.username and data.username != user.username:
            exists = session.exec(
                select(User).where(User.username == data.username)
            ).one_or_none()
            if exists:
                raise HTTPException(status_code=409, detail="Username already exists")
            user.username = data.username
        if data.glow_color:
            user.glow_color = data.glow_color
        session.add(user)
        session.commit()
        session.refresh(user)
        return user_out(user)

    @app.post("/api/me/avatar")
    async def upload_avatar(
        user: CurrentUser, session: SessionDep, file: UploadFile = File(...)
    ):
        user.avatar = await file.read()
        user.avatar_mimetype = file.content_type or "application/octet-stream"
        session.add(user)
        session.commit()
        return {"ok": True}

    @app.get("/api/users/{user_id}/avatar")
    def avatar(user_id: int, session: SessionDep):
        user = session.get(User, user_id)
        if not user or not user.avatar:
            raise HTTPException(status_code=404, detail="No avatar")
        return StreamingResponse(iter([user.avatar]), media_type=user.avatar_mimetype)
