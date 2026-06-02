from ..models.models import Tag, Task, Note
from ..schemas.schemas import TagOut, TabOut, TaskItemOut, UserOut


def user_out(user) -> UserOut:
    return UserOut(
        id=user.id or 0,
        username=user.username,
        is_admin=user.is_admin,
        glow_color=user.glow_color,
    )


def serialize_tags(tags: list[Tag]) -> list[TagOut]:
    return [TagOut(id=t.id or 0, text=t.text, color=t.color) for t in tags]


def serialize_note(
    note: Note, shared: bool = False, owner_id: int | None = None
) -> TabOut:
    return TabOut(
        id=note.id or 0,
        title=note.title,
        type="text",
        content=note.content,
        tags=serialize_tags(note.tags),
        shared=shared,
        owner_id=owner_id,
    )


def serialize_task(
    task: Task, shared: bool = False, owner_id: int | None = None
) -> TabOut:
    items = [
        TaskItemOut(id=i.id or 0, description=i.description, done=i.done)
        for i in task.items
    ]
    return TabOut(
        id=task.id or 0,
        title=task.title,
        type="tasks",
        content=items,
        tags=serialize_tags(task.tags),
        shared=shared,
        owner_id=owner_id,
    )
