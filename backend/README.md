# Backend

> [!NOTE]
> El backend esta corriendo en el port `:8000`

Para installar el backend, crea un venv e instala lo necesario

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements

# Corre el backend
fastapi dev
```

# Dependencias

```requirements
fastapi==0.136.3
python-multipart==0.0.29
sqlmodel==0.0.38
uvicorn==0.48.0
```
