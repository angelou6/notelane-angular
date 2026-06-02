from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.database import create_db_and_tables
from .routers import auth, user, tabs, share, tags, tasks, images, admin

app = FastAPI(title="Notelane API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    create_db_and_tables()


auth.register_routes(app)
user.register_routes(app)
tabs.register_routes(app)
share.register_routes(app)
tags.register_routes(app)
tasks.register_routes(app)
images.register_routes(app)
admin.register_routes(app)
