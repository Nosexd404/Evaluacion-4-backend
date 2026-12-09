# Evaluación Sumativa N°4 – API RESTful de Videojuegos

Proyecto con **Django REST Framework** (backend) y **React** (frontend)
(plataformas de videojuegos y tipos de disponibilidad).

```
Evaluacion 4/
├── backend/        → API en Django
│   ├── config/     → settings.py y urls.py del proyecto
│   └── juegos/     → la app: models, validators, serializers, views, urls
│       └── management/commands/poblar.py  → carga los datos de ejemplo
└── frontend/       → React (Vite)
    └── src/
        ├── api.js              → función pedir() que llama a la API
        ├── App.jsx             → login + menú de secciones
        └── components/         → Login, Videojuegos, Plataformas, Desarrolladoras
```

---

## Cómo ejecutarlo

Se necesitan 2 terminales: una para el backend y otra para el frontend.

### Paso 0 – Base de datos en XAMPP

1. Abrir el **XAMPP Control Panel** y apretar **Start** en **Apache** y **MySQL**.
2. Entrar a http://localhost/phpmyadmin
3. Pestaña **Bases de datos** → nombre: `videojuegos_db` → cotejamiento: `utf8mb4_general_ci` → **Crear**.

Django se conecta con el usuario `root` sin contraseña (lo que trae XAMPP por defecto).
Las tablas las crea Django solo con `migrate`, no hay que crearlas a mano.

### Terminal 1 – Backend (Django)

```bash
cd backend
python -m venv venv
venv\Scripts\activate            # en Windows
pip install -r requirements.txt
python manage.py migrate         # crea las tablas en MySQL
python manage.py guardar_imagenes # para usar las fotos reales y no placeholders
python manage.py poblar          # carga datos de ejemplo + usuario admin
python manage.py runserver
```

### API

API funcionando en: http://127.0.0.1:8000/api/

### Terminal 2 – Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Abrir: **http://localhost:5173**

**Usuario:** `admin` · **Contraseña:** `Admin12345`

---

## Rutas de la API

| Método | Ruta | Qué hace | ¿Pide token? |
|---|---|---|---|
| POST | `/api/token/` | Login: devuelve el token JWT | No |
| GET | `/api/videojuegos/` | Lista juegos (`?buscar=mario` para buscar) | No |
| POST | `/api/videojuegos/` | Crea un juego | Sí |
| GET | `/api/videojuegos/<id>/` | Ver un juego | No |
| PUT | `/api/videojuegos/<id>/` | Edita el juego completo | Sí |
| PATCH | `/api/videojuegos/<id>/` | Edita solo algunos campos | Sí |
| DELETE | `/api/videojuegos/<id>/` | Borra un juego | Sí |

Lo mismo existe para `/api/plataformas/` y `/api/desarrolladoras/`.

---