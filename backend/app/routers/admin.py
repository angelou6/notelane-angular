from typing import Annotated

from fastapi import Depends, HTTPException
from sqlmodel import select

from ..core.dependencies import SessionDep, require_admin
from ..models.models import Note, Task, User


def register_routes(app):
    @app.get("/api/admin/stats")
    def admin_stats(_: Annotated[User, Depends(require_admin)], session: SessionDep):
        users = len(session.exec(select(User)).all())
        notes = len(session.exec(select(Note)).all())
        tasks = len(session.exec(select(Task)).all())
        total = notes + tasks
        return {"users": users, "notes": notes, "tasks": tasks, "total_items": total}

    @app.get("/api/admin/users")
    def admin_users(
        _: Annotated[User, Depends(require_admin)],
        session: SessionDep,
        deleted: bool = False,
    ):
        users = session.exec(select(User).where(User.deleted == deleted)).all()
        return [
            {
                "id": u.id,
                "username": u.username,
                "note_count": len(u.notes),
                "task_count": len(u.tasks),
                "total_items": len(u.notes) + len(u.tasks),
            }
            for u in users
        ]

    @app.post("/api/admin/users/{user_id}/delete")
    def admin_delete_user(
        user_id: int, _: Annotated[User, Depends(require_admin)], session: SessionDep
    ):
        user = session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        user.deleted = True
        session.add(user)
        session.commit()
        return {"ok": True}

    @app.post("/api/admin/users/{user_id}/restore")
    def admin_restore_user(
        user_id: int, _: Annotated[User, Depends(require_admin)], session: SessionDep
    ):
        user = session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        user.deleted = False
        session.add(user)
        session.commit()
        return {"ok": True}

    @app.delete("/api/admin/users/{user_id}")
    def admin_hard_delete_user(
        user_id: int, _: Annotated[User, Depends(require_admin)], session: SessionDep
    ):
        user = session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        session.delete(user)
        session.commit()
        return {"ok": True}
