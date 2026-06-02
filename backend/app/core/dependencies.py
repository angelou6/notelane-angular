from typing import Annotated

from fastapi import Cookie, Depends, HTTPException
from sqlmodel import Session, select

from .database import get_session
from ..models.models import Note, Task, User
from .security import read_session

SessionDep = Annotated[Session, Depends(get_session)]
SessionCookie = Annotated[str | None, Cookie(alias="notelane_session")]


def ensure_initial_note(user: User, session: Session) -> None:
    if not user.id:
        return
    has_note = session.exec(
        select(Note.id)
        .where(Note.user_id == user.id, Note.deleted == False)
        .limit(1)  # noqa: E712
    ).first()
    has_task = session.exec(
        select(Task.id)
        .where(Task.user_id == user.id, Task.deleted == False)
        .limit(1)  # noqa: E712
    ).first()
    if not has_note and not has_task:
        session.add(Note(title="Nueva nota", content="", user_id=user.id))
        session.commit()


def current_user(session: SessionDep, token: SessionCookie = None) -> User:
    user_id = read_session(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = session.get(User, user_id)
    if not user or user.deleted:
        raise HTTPException(status_code=401, detail="Not authenticated")
    ensure_initial_note(user, session)
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_admin(user: CurrentUser) -> User:
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Admin required")
    return user
