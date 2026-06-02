from typing import Optional

from sqlmodel import Field, Relationship, SQLModel


class NoteTag(SQLModel, table=True):
    note_id: int = Field(foreign_key="note.id", primary_key=True)
    tag_id: int = Field(foreign_key="tag.id", primary_key=True)


class TaskTag(SQLModel, table=True):
    task_id: int = Field(foreign_key="task.id", primary_key=True)
    tag_id: int = Field(foreign_key="tag.id", primary_key=True)


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True, max_length=40)
    password_hash: str
    is_admin: bool = False
    avatar: Optional[bytes] = None
    avatar_mimetype: Optional[str] = None
    glow_color: str = "#00ffff"
    deleted: bool = False

    notes: list["Note"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    tasks: list["Task"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    tags: list["Tag"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )


class Note(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = "Nueva nota"
    content: str = ""
    user_id: int = Field(foreign_key="user.id", index=True)
    deleted: bool = False

    user: User = Relationship(back_populates="notes")
    tags: list["Tag"] = Relationship(back_populates="notes", link_model=NoteTag)


class Task(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = "Nuevas Tareas"
    user_id: int = Field(foreign_key="user.id", index=True)
    deleted: bool = False

    user: User = Relationship(back_populates="tasks")
    items: list["TaskItem"] = Relationship(
        back_populates="task", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    tags: list["Tag"] = Relationship(back_populates="tasks", link_model=TaskTag)


class TaskItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    task_id: int = Field(foreign_key="task.id", index=True)
    description: str = Field(max_length=120)
    done: bool = False

    task: Task = Relationship(back_populates="items")


class Tag(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    text: str = Field(max_length=40)
    color: str = Field(default="#000000", max_length=7)

    user: User = Relationship(back_populates="tags")
    notes: list[Note] = Relationship(back_populates="tags", link_model=NoteTag)
    tasks: list[Task] = Relationship(back_populates="tags", link_model=TaskTag)


class SharedNote(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    note_id: int = Field(foreign_key="note.id", index=True)
    owner_id: int = Field(foreign_key="user.id", index=True)
    user_id: int = Field(foreign_key="user.id", index=True)


class SharedTask(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    task_id: int = Field(foreign_key="task.id", index=True)
    owner_id: int = Field(foreign_key="user.id", index=True)
    user_id: int = Field(foreign_key="user.id", index=True)


class Image(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    mimetype: str
    data: bytes
