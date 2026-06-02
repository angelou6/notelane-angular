from typing import Literal

from sqlmodel import select

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import Note, Task
from ..schemas.schemas import SaveContentIn, TabOut
from ..utils.serializers import serialize_note, serialize_task
from ..utils.utils import own_note, own_task


def register_routes(app):
    @app.get("/api/tabs", response_model=list[TabOut])
    def tabs(user: CurrentUser, session: SessionDep, tag_id: int | None = None):
        notes = session.exec(
            select(Note).where(Note.user_id == user.id, Note.deleted == False)
        ).all()  # noqa: E712
        tasks = session.exec(
            select(Task).where(Task.user_id == user.id, Task.deleted == False)
        ).all()  # noqa: E712
        result = [serialize_note(n) for n in notes] + [serialize_task(t) for t in tasks]
        if tag_id:
            result = [
                tab for tab in result if any(tag.id == tag_id for tag in tab.tags)
            ]
        return result

    @app.get("/api/tabs/deleted", response_model=list[TabOut])
    def deleted_tabs(user: CurrentUser, session: SessionDep):
        notes = session.exec(
            select(Note).where(Note.user_id == user.id, Note.deleted == True)
        ).all()  # noqa: E712
        tasks = session.exec(
            select(Task).where(Task.user_id == user.id, Task.deleted == True)
        ).all()  # noqa: E712
        return [serialize_note(n) for n in notes] + [serialize_task(t) for t in tasks]

    @app.post("/api/tabs/{tab_type}", response_model=TabOut)
    def create_tab(
        tab_type: Literal["text", "tasks"], user: CurrentUser, session: SessionDep
    ):
        if tab_type == "text":
            note = Note(user_id=user.id or 0)
            session.add(note)
            session.commit()
            session.refresh(note)
            return serialize_note(note)
        task = Task(user_id=user.id or 0)
        session.add(task)
        session.commit()
        session.refresh(task)
        return serialize_task(task)

    @app.patch("/api/tabs/{tab_type}/{tab_id}", response_model=TabOut)
    def save_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        data: SaveContentIn,
        user: CurrentUser,
        session: SessionDep,
    ):
        if tab_type == "text":
            note = own_note(session, user, tab_id)
            note.title = data.title
            note.content = data.content
            session.add(note)
            session.commit()
            session.refresh(note)
            return serialize_note(note)
        task = own_task(session, user, tab_id)
        task.title = data.title
        session.add(task)
        session.commit()
        session.refresh(task)
        return serialize_task(task)

    @app.post("/api/tabs/{tab_type}/{tab_id}/soft-delete")
    def soft_delete_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        user: CurrentUser,
        session: SessionDep,
    ):
        tab = (
            own_note(session, user, tab_id)
            if tab_type == "text"
            else own_task(session, user, tab_id)
        )
        tab.deleted = True
        session.add(tab)
        session.commit()
        return {"ok": True}

    @app.post("/api/tabs/{tab_type}/{tab_id}/restore")
    def restore_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        user: CurrentUser,
        session: SessionDep,
    ):
        tab = (
            own_note(session, user, tab_id)
            if tab_type == "text"
            else own_task(session, user, tab_id)
        )
        tab.deleted = False
        session.add(tab)
        session.commit()
        return {"ok": True}

    @app.delete("/api/tabs/{tab_type}/{tab_id}")
    def delete_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        user: CurrentUser,
        session: SessionDep,
    ):
        tab = (
            own_note(session, user, tab_id)
            if tab_type == "text"
            else own_task(session, user, tab_id)
        )
        session.delete(tab)
        session.commit()
        return {"ok": True}
