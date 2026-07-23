# Architecture

## Overview

Darwish Cloud Docs is a split-stack document editor:

- **Django REST Framework** exposes JSON APIs and owns business rules.
- **Next.js** renders the UI and talks to the API with Axios + JWT.

This split keeps backend rules (ownership, sharing, import) explicit and makes the frontend easy to iterate on for an assessment.

## Why Django

Django + DRF gives:

- Auth and permissions out of the box
- Simple serializers and validation
- Fast CRUD APIs without extra frameworks

For a 4–6 hour assignment, Django is enough production quality without overbuilding.

## Why Next.js

Next.js (App Router) provides:

- File-based routing for landing / auth / dashboard
- TypeScript + React component model
- Easy local development and static/SSR deployment options

The app is mostly client-side for editor interactivity, with route protection in React.

## Why SQLite

SQLite is:

- Zero setup
- Perfect for demos and assessments
- Enough for single-process local use

Tradeoff: not ideal for concurrent multi-writer production. Easy to swap later for PostgreSQL.

## Why Tiptap

Tiptap is a ProseMirror-based editor that:

- Stores content as HTML
- Supports the required toolbar actions simply
- Fits a Google Docs–lite UX without a heavy custom editor

We persist HTML in the `Document.content` field and reload it into the editor.

## Authentication

1. User registers via `POST /api/auth/register/`.
2. User logs in via `POST /api/auth/login/` and receives JWT access + refresh tokens.
3. Frontend stores tokens in `localStorage` and sends `Authorization: Bearer <access>`.
4. Protected pages check auth state; API returns `401` when tokens are missing/invalid.

Assessment tradeoff: `localStorage` is simple. HttpOnly cookies would be stronger against XSS, but add more wiring.

## Sharing

1. Each document has one `owner`.
2. Owner calls `POST /api/documents/{id}/share/` with `user_id`.
3. A `DocumentShare` row links document ↔ user (unique pair).
4. Shared users can `GET`/`PUT` the document, but cannot delete or share.
5. Dashboard lists owned docs and shared docs separately.

No emails, roles, or public links — intentionally minimal.

## Tradeoffs

| Choice | Benefit | Cost |
|--------|---------|------|
| SQLite | Fast setup | Limited concurrency |
| JWT in localStorage | Simple SPA auth | XSS risk vs cookies |
| Auto-save debounce | Feels responsive | Possible race on slow networks |
| HTML storage | Easy Tiptap round-trip | Must escape imported text |
| No realtime collab | Much simpler | Last-write-wins editing |

## Future Improvements

- HttpOnly cookie auth + refresh rotation
- PostgreSQL + proper deployment config
- Conflict-aware collaborative editing
- Richer import (headings/lists from DOCX)
- Document search and trash/archive
- Share management UI (list/remove collaborators)
