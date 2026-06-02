from typing import Literal

from sqlmodel import col, select

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import Tag
from ..schemas.schemas import TagIn, TagOut, TabOut
from ..utils.serializers import serialize_note, serialize_task
from ..utils.utils import own_note, own_task


def register_routes(app):
    @app.get("/api/tags", response_model=list[TagOut])
    def all_tags(user: CurrentUser, session: SessionDep):
        tags = session.exec(
            select(Tag).where(Tag.user_id == user.id).order_by(col(Tag.text))
        ).all()
        from ..utils.serializers import serialize_tags

        return serialize_tags(tags)

    @app.post("/api/tabs/{tab_type}/{tab_id}/tags", response_model=TabOut)
    def add_tag(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        data: TagIn,
        user: CurrentUser,
        session: SessionDep,
    ):
        tab = (
            own_note(session, user, tab_id)
            if tab_type == "text"
            else own_task(session, user, tab_id)
        )
        tag = session.exec(
            select(Tag).where(Tag.user_id == user.id, Tag.text == data.text)
        ).one_or_none()
        if not tag:
            tag = Tag(user_id=user.id or 0, text=data.text, color=data.color)
            session.add(tag)
            session.commit()
            session.refresh(tag)
        if tag not in tab.tags:
            tab.tags.append(tag)
            session.add(tab)
            session.commit()
            session.refresh(tab)
        return serialize_note(tab) if tab_type == "text" else serialize_task(tab)

    @app.delete("/api/tabs/{tab_type}/{tab_id}/tags/{tag_id}", response_model=TabOut)
    def remove_tag(
        tab_type: Literal["text", "tasks"],
        tab_id: int,
        tag_id: int,
        user: CurrentUser,
        session: SessionDep,
    ):
        tab = (
            own_note(session, user, tab_id)
            if tab_type == "text"
            else own_task(session, user, tab_id)
        )
        tab.tags = [tag for tag in tab.tags if tag.id != tag_id]
        session.add(tab)
        session.commit()
        tag = session.get(Tag, tag_id)
        if tag and not tag.notes and not tag.tasks:
            session.delete(tag)
            session.commit()
        session.refresh(tab)
        return serialize_note(tab) if tab_type == "text" else serialize_task(tab)
