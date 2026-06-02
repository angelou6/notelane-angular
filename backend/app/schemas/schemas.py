from pydantic import BaseModel, Field


class UserOut(BaseModel):
    id: int
    username: str
    is_admin: bool
    glow_color: str


class LoginIn(BaseModel):
    username: str
    password: str


class RegisterIn(LoginIn):
    password_confirm: str
    is_admin: bool = False


class PreferencesIn(BaseModel):
    username: str | None = None
    glow_color: str | None = None


class TagOut(BaseModel):
    id: int
    text: str
    color: str


class TaskItemOut(BaseModel):
    id: int
    description: str
    done: bool


class TabOut(BaseModel):
    id: int
    title: str
    type: str
    content: str | list[TaskItemOut]
    tags: list[TagOut]
    shared: bool = False
    owner_id: int | None = None


class SaveContentIn(BaseModel):
    title: str
    content: str = ""


class TaskItemIn(BaseModel):
    description: str = Field(min_length=1, max_length=120)


class ShareIn(BaseModel):
    username: str


class TagIn(BaseModel):
    text: str = Field(min_length=1, max_length=40)
    color: str = Field(pattern=r"^#[0-9a-fA-F]{6}$")
