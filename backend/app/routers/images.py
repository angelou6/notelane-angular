from fastapi import File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from ..core.dependencies import SessionDep, CurrentUser
from ..models.models import Image


def register_routes(app):
    @app.post("/api/images")
    async def upload_image(
        user: CurrentUser, session: SessionDep, file: UploadFile = File(...)
    ):
        image = Image(
            name=file.filename or "image",
            mimetype=file.content_type or "application/octet-stream",
            data=await file.read(),
        )
        session.add(image)
        session.commit()
        session.refresh(image)
        return {"id": image.id, "url": f"/api/images/{image.id}"}

    @app.get("/api/images/{image_id}")
    def image(image_id: int, session: SessionDep):
        stored = session.get(Image, image_id)
        if not stored:
            raise HTTPException(status_code=404, detail="Image not found")
        return StreamingResponse(iter([stored.data]), media_type=stored.mimetype)
