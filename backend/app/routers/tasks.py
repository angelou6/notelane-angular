from fastapi import HTTPException
from sqlmodel import select

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import TaskItem
from ..schemas.schemas import TaskItemIn, TabOut
from ..utils.serializers import serialize_task
from ..utils.utils import own_task


def register_routes(app):
    @app.post("/api/tasks/{task_id}/items", response_model=TabOut)
    def add_task_item(
        task_id: int, data: TaskItemIn, user: CurrentUser, session: SessionDep
    ):
        task = own_task(session, user, task_id)
        session.add(TaskItem(task_id=task.id or 0, description=data.description))
        session.commit()
        session.refresh(task)
        return serialize_task(task)

    @app.patch("/api/tasks/{task_id}/items/{item_id}", response_model=TabOut)
    def update_task_item(
        task_id: int,
        item_id: int,
        data: TaskItemIn,
        user: CurrentUser,
        session: SessionDep,
    ):
        task = own_task(session, user, task_id)
        item = session.exec(
            select(TaskItem).where(TaskItem.id == item_id, TaskItem.task_id == task.id)
        ).one_or_none()
        if not item:
            raise HTTPException(status_code=404, detail="Task item not found")
        item.description = data.description
        session.add(item)
        session.commit()
        session.refresh(task)
        return serialize_task(task)

    @app.post("/api/tasks/{task_id}/items/{item_id}/toggle", response_model=TabOut)
    def toggle_task_item(
        task_id: int, item_id: int, user: CurrentUser, session: SessionDep
    ):
        task = own_task(session, user, task_id)
        item = session.exec(
            select(TaskItem).where(TaskItem.id == item_id, TaskItem.task_id == task.id)
        ).one_or_none()
        if not item:
            raise HTTPException(status_code=404, detail="Task item not found")
        item.done = not item.done
        session.add(item)
        session.commit()
        session.refresh(task)
        return serialize_task(task)

    @app.delete("/api/tasks/{task_id}/items/{item_id}", response_model=TabOut)
    def delete_task_item(
        task_id: int, item_id: int, user: CurrentUser, session: SessionDep
    ):
        task = own_task(session, user, task_id)
        item = session.exec(
            select(TaskItem).where(TaskItem.id == item_id, TaskItem.task_id == task.id)
        ).one_or_none()
        if not item:
            raise HTTPException(status_code=404, detail="Task item not found")
        session.delete(item)
        session.commit()
        session.refresh(task)
        return serialize_task(task)
