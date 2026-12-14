# 03 · How the frontend and backend connect

## Path of one request

1. A page calls a function in `frontend/src/lib/api.ts` (for example `api.startInvestigation(prompt, scope)`).
2. `request()` does `fetch('/api/...')` with a **relative** path and the sign-in token (`Authorization: Bearer`,
   from `lib/auth.ts`). A 401 signs the user out (back to `/login`). On error it throws the backend's `detail` text.
3. The Vite dev server (`frontend/vite.config.ts`) proxies every `/api` call to the backend
   (`VITE_PROXY_TARGET` in the repo-root `.env`, default `http://127.0.0.1:8000`). The browser sees one origin, so no CORS issues.
4. FastAPI routes in `backend/app/api/routes/*.py` validate the body with Pydantic (`app/schemas/requests.py`)
   and call a service in `backend/app/services`.
5. The JSON response is typed on the frontend by `lib/types.ts` (investigations; re-exports `sourceTypes.ts` and
   `systemTypes.ts`) and `lib/monitoringTypes.ts`.

CORS is still configured (`CORS_ORIGINS`, default `http://localhost:5173`) for calling the API directly.

**On AWS** the path is the same, only the forwarder changes: the browser opens the Amplify site
(`https://main.<app id>.amplifyapp.com`), Amplify forwards `/api/*` to `https://<web_domain>/api/` (nginx on the
EC2 instance, Let's Encrypt certificate), and nginx passes it to FastAPI on `127.0.0.1:8000`. Still one origin
for the browser, so no CORS; live events pass through unbuffered.

## Three ways data reaches the screen

| Pattern | Used for | Code |
|---|---|---|
| Load on mount, reload after an action | Most pages (Connect, Report, Fix, History, Monitoring) | `hooks/useAsync.ts` (`data`, `error`, `loading`, `reload`) |
| Server-Sent Events | Live agent log while an investigation runs or replays | `GET /api/investigations/{id}/events` -> `hooks/useInvestigation.ts` (`useAgentEvents`, paced 220 ms) |
| Polling | Alerts bell (every 20 s), schedules list (every 15 s) | `layout/AlertsBell.tsx`, `monitoring/SchedulesPanel.tsx` |

## Long-running work

`POST /api/investigations` returns `202 {id}` at once and runs the graph in a FastAPI background task. The page
navigates to Live Investigation, which streams events until `done` or `error`, then the Report reads the stored
result. Scheduled checks run inside an asyncio task started in the app lifespan (`monitoring/scheduler.py`).

## Frontend structure

- `pages/` one file per route (lazy loaded in `App.tsx`); thin, composes feature components.
- `components/layout` top nav, alerts bell, theme provider, settings menu.
- `components/features/<page>` feature components; `components/shared` cards, badges, notices.
- `lib/` API client, types, agent metadata; `hooks/` data hooks; `styles/` tokens and shared component classes.

## Backend structure for a request

route (`api/routes`) -> service (`services`) -> repository / agents / executor -> `core.db` (psycopg pool) or
MCP client. Settings come from the repo-root `.env` (and `backend/.env` if present) via `core/config.py` (pydantic-settings).
