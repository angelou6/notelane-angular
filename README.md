# Notelane

## Instalacion

### Backend

Para installar el backend, entra /backend, crea un venv e instala lo necesario

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements
```

### Frontend

Para installar el frontend, entra /notelane e instala los packetes necesarios

```sh
cd notelane
npm install
```

## Uso

Ambos frontend y backend deben correr al mismo tiempo.
El backend debe estar corriendo en el port `:8000`

**Backend**

```sh
cd backend
fastapi dev
```

**Frontend**

```sh
cd notelane
npm start -- --open
```
