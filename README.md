# Darwish Cloud Docs

Darwish Cloud Docs is a lightweight collaborative document editor built with Django REST Framework and Next.js.

The application provides authentication, rich-text document editing, file import, document sharing, and persistent storage through a clean full-stack architecture.

## Quick Start

```bash
# Backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS / Linux: source .venv/bin/activate
pip install -r config/requirements.txt
cd config
python manage.py migrate
python manage.py runserver
```

```bash
# Frontend (new terminal)
cd front
npm install
npm run dev
```

- App: [http://localhost:3000](http://localhost:3000)
- API: [http://127.0.0.1:8000](http://127.0.0.1:8000)

Optional demo users:

```bash
cd config
python manage.py seed_users
```

## Screenshots

### Landing Page

![Landing page](docs/landing.png)

### Dashboard

![Dashboard](docs/dashboard.png)

### Rich-text Editor

![Rich-text editor](docs/editor.png)

### Sharing

![Share document dialog](docs/share.png)

### Import

![File import](docs/import.png)

### Automated Tests

![Automated test results](docs/tests.png)

## Features

- ✅ User registration and JWT authentication
- ✅ Protected dashboard
- ✅ Rich-text document editor
- ✅ Auto-save
- ✅ Document CRUD
- ✅ File import (`.txt`, `.md`, `.docx`)
- ✅ Document sharing
- ✅ Responsive interface
- ✅ Automated backend tests

### Rich-text editor

Rich-text editor supports:

- Bold
- Italic
- Underline
- Headings
- Bullet & numbered lists
- Text alignment
- Text color
- Highlight
- Undo / Redo
- Auto-save

## Tech Stack

**Frontend**

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS + DaisyUI
- Axios
- Tiptap

**Backend**

- Django + Django REST Framework
- SimpleJWT
- SQLite
- python-docx (DOCX import)

## Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- npm

### Backend

```bash
# from repo root
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r config/requirements.txt
cd config
python manage.py migrate
python manage.py seed_users
python manage.py runserver
```

API runs at `http://127.0.0.1:8000`.

### Frontend

```bash
cd front
npm install
npm run dev
```

App runs at `http://localhost:3000`.

Copy `front/.env.local` if needed:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## Seed Users

```bash
cd config
python manage.py seed_users
```

Creates:

| Username | Password     | Email             |
|----------|--------------|-------------------|
| alice    | DemoPass123! | alice@example.com |
| bob      | DemoPass123! | bob@example.com   |

## Automated Tests

The project includes automated backend tests covering the application's core functionality.

Coverage includes:

- User authentication
- Document CRUD
- Validation
- File import
- Sharing permissions

Run:

```bash
cd config
python manage.py test
```

Latest run: **13 tests**, all passing (`OK`).

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register |
| POST | `/api/auth/login/` | Login (JWT) |
| GET | `/api/auth/me/` | Current user |
| GET | `/api/documents/` | List owned documents |
| POST | `/api/documents/` | Create document |
| GET | `/api/documents/{id}/` | Get document |
| PUT | `/api/documents/{id}/` | Update document |
| DELETE | `/api/documents/{id}/` | Delete document (owner) |
| POST | `/api/documents/import/` | Import file |
| GET | `/api/documents/shared/` | Documents shared with me |
| POST | `/api/documents/{id}/share/` | Share with user (owner) |
| GET | `/api/users/` | List other users |

Errors use a consistent shape:

```json
{ "detail": "Title is required." }
```

## Supported File Types

- `.txt` — UTF-8 text
- `.md` — UTF-8 markdown stored as plain text in the editor
- `.docx` — paragraph text extracted with `python-docx`

Max upload size: **10 MB**.

## Deployment

Suggested simple hosting:

- Frontend: Vercel / Netlify
- Backend: Railway / Render / a small VPS
- SQLite is fine for demos; use PostgreSQL for multi-user production

Set:

- `DEBUG=False`
- a strong `SECRET_KEY`
- `ALLOWED_HOSTS` / CORS origins
- `NEXT_PUBLIC_API_URL` to the deployed API

## Project Structure

```
doc_test/
├── config/                 # Django project
│   ├── accounts/           # Auth APIs + seed command
│   ├── documents/          # Documents, import, sharing
│   ├── config/             # Settings, URLs, exception handler
│   ├── manage.py
│   └── requirements.txt
├── front/                  # Next.js app
│   ├── app/                # Pages (landing, auth, dashboard)
│   ├── components/         # Editor, sidebar, share modal
│   ├── context/            # Auth provider
│   ├── lib/                # Axios + token helpers
│   └── services/           # API clients
├── README.md
├── ARCHITECTURE.md
├── AI_WORKFLOW.md
└── SUBMISSION.md
```
