from typing import Literal

from fastapi import HTTPException
from sqlmodel import select

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import Note, SharedNote, SharedTask, Task, TaskItem, User
from ..schemas.schemas import ShareIn, TabOut
from ..utils.serializers import serialize_note, serialize_task
from ..utils.utils import own_note, own_task, shared_note, shared_task


def register_routes(app):
    @app.get("/api/tabs/shared", response_model=list[TabOut])
    def shared_tabs(user: CurrentUser, session: SessionDep):
        note_shares = session.exec(
            select(SharedNote).where(SharedNote.user_id == user.id)
        ).all()
        task_shares = session.exec(
            select(SharedTask).where(SharedTask.user_id == user.id)
        ).all()
        result: list[TabOut] = []
        for share in note_shares:
            note = session.get(Note, share.note_id)
            if note and not note.deleted:
                result.append(serialize_note(note, True, share.owner_id))
        for share in task_shares:
            task = session.get(Task, share.task_id)
            if task and not task.deleted:
                result.append(serialize_task(task, True, share.owner_id))
        return result

    @app.post("/api/tabs/{tab_type}/{tab_id}/share")
    def share_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        data: ShareIn,
        user: CurrentUser,
        session: SessionDep,
    ):
        target = session.exec(
            select(User).where(User.username == data.username, User.deleted == False)
        ).one_or_none()  # noqa: E712
        if not target:
            raise HTTPException(status_code=404, detail="User not found")
        if target.id == user.id:
            raise HTTPException(status_code=400, detail="Cannot share with yourself")
        if tab_type == "text":
            note = own_note(session, user, tab_id)
            exists = session.exec(
                select(SharedNote).where(
                    SharedNote.note_id == note.id, SharedNote.user_id == target.id
                )
            ).one_or_none()
            if not exists:
                session.add(
                    SharedNote(
                        note_id=note.id or 0,
                        owner_id=user.id or 0,
                        user_id=target.id or 0,
                    )
                )
        else:
            task = own_task(session, user, tab_id)
            exists = session.exec(
                select(SharedTask).where(
                    SharedTask.task_id == task.id, SharedTask.user_id == target.id
                )
            ).one_or_none()
            if not exists:
                session.add(
                    SharedTask(
                        task_id=task.id or 0,
                        owner_id=user.id or 0,
                        user_id=target.id or 0,
                    )
                )
        session.commit()
        return {"ok": True}

    @app.post("/api/tabs/{tab_type}/{tab_id}/copy", response_model=TabOut)
    def copy_shared_tab(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        user: CurrentUser,
        session: SessionDep,
    ):
        if tab_type == "text":
            original = shared_note(session, user, tab_id)
            copy = Note(
                title=original.title, content=original.content, user_id=user.id or 0
            )
            copy.tags = list(original.tags)
            session.add(copy)
            session.commit()
            session.refresh(copy)
            return serialize_note(copy)
        original_task = shared_task(session, user, tab_id)
        copy_task = Task(title=original_task.title, user_id=user.id or 0)
        copy_task.tags = list(original_task.tags)
        session.add(copy_task)
        session.commit()
        session.refresh(copy_task)
        for item in original_task.items:
            session.add(
                TaskItem(
                    task_id=copy_task.id or 0,
                    description=item.description,
                    done=item.done,
                )
            )
        session.commit()
        session.refresh(copy_task)
        return serialize_task(copy_task)
