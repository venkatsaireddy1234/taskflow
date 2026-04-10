# TaskFlow - Venkat Sai

## 1. Overview

TaskFlow is a frontend-only submission for the Zomato Greening India Tech take-home assignment. It implements authentication, protected routes, project management, task creation/editing, filtering, visible loading and error states, optimistic task status updates, and a responsive UI using React + TypeScript with a local mock API that follows the Appendix A contract.

Tech stack:

- Frontend: React, TypeScript, React Router, Vite
- Styling: Custom component styling with plain CSS
- Mock API: Node.js, Express
- Infra: Docker Compose with separate frontend and mock API services

## 2. Architecture Decisions

- I treated this as a frontend-only assignment and built against a mock API instead of adding an unrelated backend implementation.
- The frontend is split by concern: `pages` for route-level views, `components` for reusable UI pieces, `context` for auth and theme persistence, and `lib/api.ts` for API access and structured error handling.
- Authentication is stored in `localStorage` so the session survives refreshes, matching the assignment requirement.
- Task status changes are optimistic in the UI: the card updates immediately, then reverts if the API call fails.
- I used custom CSS instead of a UI library so I could keep the dependency footprint small and still produce a polished responsive interface.

Tradeoffs:

- The mock API keeps data in memory for simplicity, so data resets when the container restarts.
- The token is a mock token, not a real signed JWT, because frontend-only candidates are expected to work against the provided mock contract.
- I added a dark mode toggle as a small bonus because it was low-cost and easy to persist across sessions.

## 3. Running Locally

Assumption: Docker and Docker Compose are already installed.

```bash
git clone <your-repo-url>
cd taskflow-Venkat_Sai
cp .env.example .env
docker compose up --build
```

App URLs:

- Frontend: [http://localhost:3000](http://localhost:3000)
- Mock API: [http://localhost:4000](http://localhost:4000)

If you prefer running without Docker, start both services in separate terminals:

```bash
cd mock-api
npm install
npm start
```

```bash
cd frontend
npm install
npm run dev
```

## 4. Running Migrations

This frontend-only submission does not use PostgreSQL or schema migrations because it is intentionally built against the mock API contract from Appendix A of the assignment.

## 5. Test Credentials

- Email: `test@example.com`
- Password: `password123`

Additional seeded user:

- Email: `priya@example.com`
- Password: `password123`

## 6. API Reference

The mock API exposes the following endpoints and matches the assignment structure:

- `POST /auth/register`
- `POST /auth/login`
- `GET /projects`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `GET /projects/:id/tasks?status=&assignee=`
- `POST /projects/:id/tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

Helper endpoint used by the UI:

- `GET /users`

Error responses:

- `400` validation errors in the shape `{ "error": "validation failed", "fields": { ... } }`
- `401` unauthorized
- `403` forbidden
- `404` not found

## 7. What I'd Do With More Time

- Replace the in-memory mock service with `msw` plus scenario-based fixtures for cleaner frontend testing.
- Add drag-and-drop between task columns.
- Add unit and integration tests for auth flows, route protection, and optimistic task updates.
- Improve accessibility further with focus trapping inside modals and richer keyboard interactions.
- Add task activity history and small analytics widgets for project progress.

## Project Structure

```text
taskflow-Venkat_Sai/
├── docker-compose.yml
├── frontend/
│   ├── Dockerfile
│   └── src/
└── mock-api/
    ├── Dockerfile
    └── server.js
```
