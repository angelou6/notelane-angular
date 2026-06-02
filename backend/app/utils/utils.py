from fastapi import HTTPException
from sqlmodel import Session, select

from ..models.models import Note, SharedNote, SharedTask, Task, User


def own_note(session: Session, user: User, note_id: int) -> Note:
    note = session.exec(
        select(Note).where(Note.id == note_id, Note.user_id == user.id)
    ).one_or_none()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


def own_task(session: Session, user: User, task_id: int) -> Task:
    task = session.exec(
        select(Task).where(Task.id == task_id, Task.user_id == user.id)
    ).one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task list not found")
    return task


def shared_note(session: Session, user: User, note_id: int) -> Note:
    share = session.exec(
        select(SharedNote).where(
            SharedNote.note_id == note_id, SharedNote.user_id == user.id
        )
    ).one_or_none()
    if not share:
        raise HTTPException(status_code=404, detail="Shared note not found")
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Shared note not found")
    return note


def shared_task(session: Session, user: User, task_id: int) -> Task:
    share = session.exec(
        select(SharedTask).where(
            SharedTask.task_id == task_id, SharedTask.user_id == user.id
        )
    ).one_or_none()
    if not share:
        raise HTTPException(status_code=404, detail="Shared task list not found")
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Shared task list not found")
    return task
