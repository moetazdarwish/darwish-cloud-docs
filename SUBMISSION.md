# Submission

## Completed Features

- [x] Landing page
- [x] Registration / login (JWT)
- [x] Protected dashboard
- [x] Document CRUD
- [x] Tiptap rich-text editor
- [x] Auto-save (2s debounce) with Saving/Saved status
- [x] Import `.txt`, `.md`, `.docx`
- [x] Document sharing (owner → user)
- [x] My Documents / Shared With Me
- [x] Automated backend tests
- [x] Consistent API error responses
- [x] Loading / empty states
- [x] Responsive sidebar (collapses on mobile)
- [x] Project documentation

## Known Limitations

- JWT stored in `localStorage` (simple SPA approach, not HttpOnly cookies)
- SQLite only — fine for demo, not multi-writer production
- No realtime collaboration (last write wins)
- DOCX import is plain paragraphs only (no formatting/tables/images)
- No email invites, public links, comments, or version history
- No automated frontend end-to-end tests

## Live URL

_Not deployed yet._

## Frontend URL

Local: `http://localhost:3000`

Production: `_TBD_`

## Backend URL

Local: `http://127.0.0.1:8000`

Production: `_TBD_`

## GitHub Repository

`_TBD_`

## Test Accounts

After `python manage.py seed_users`:

| Username | Password     |
|----------|--------------|
| alice    | DemoPass123! |
| bob      | DemoPass123! |

Suggested demo:

1. Login as `alice`, create a document, share with `bob`
2. Login as `bob`, open **Shared With Me**, edit and confirm auto-save

## Walkthrough Video

_Placeholder — add link to screen recording here._

Video outline:

1. Register / login
2. Create document and use editor toolbar
3. Show auto-save
4. Import a `.txt` / `.docx` file
5. Share with second user
6. Open shared document as recipient
