# Working rules for this repo (humans and AI coding tools)

Read this file and `docs/02-architecture.md` before changing code. Keep both current when the structure changes.

## Context management

- Work on one module at a time. Load only the files of that module plus `lib/types.ts` (frontend) or
  `agents/state.py` (backend) for shared shapes. Do not paste the whole repo into a prompt.
- Each folder has one job (see the structure map in README.md). If a change does not fit a folder's job,
  stop and update `docs/02-architecture.md` first.
- Record decisions in `docs/15-decisions.md` (big choices) or `docs/02-architecture.md` (structure), not in chat
  history.
- Known gaps go in `docs/13-known-issues.md` the moment you find them.

## Structure rules

Where things go (one job per folder; the full map is in README.md):

| Folder | Only this goes here |
|---|---|
| `frontend/src/pages/` | One thin file per route: compose components and fetch data, no other logic |
| `frontend/src/components/{layout,shared,features/<page>}` | App frame / reusable UI / UI used by one page |
| `frontend/src/hooks/`, `frontend/src/lib/` | Data hooks / API client, types, plain helpers |
| `backend/app/api/routes/` | HTTP only: validate input, call one service or module function, return. No SQL, no logic |
| `backend/app/services/` | Use cases that combine modules (run, approve, validate, assistant) |
| `backend/app/repositories/` and the owning module | SQL. Each table has one owner: `repositories` (investigations, fixes), `auth` (users, sessions), `pipeline` (runs, uploads, config), `monitoring` (schedules, alerts), `services/registry` (APIs) |
| `backend/app/agents/`, `resolution/`, `rag/`, `mcp_tools/` | Agents / fix builders and executor / ChromaDB / the read-only MCP server |
| `backend/tests/`, `frontend/src/**/*.test.ts` | Tests, next to what they test (frontend) or in `tests/` (backend) |
| `infra/backend/`, `infra/frontend/` | Terraform and deploy scripts for that part only; no application code |
| `docs/` | Project notes (context management); decisions in `15-decisions.md` |
| `.github/workflows/deploy.yml` | The one pipeline: a job per part (test, then deploy); a part runs only when its folders change |

- `frontend/` and `backend/` never import from each other. They talk only through `/api`.
- Backend layering: `api/routes` → `services` → (`agents`, `resolution`, `repositories`, `pipeline`, `rag`) → `core`.
  Only the table owners above call `core/db`. Agents never write to the client database.
- Client data is read only through the MCP server (`mcp_tools/`). Writes happen only in `resolution/executor.py`,
  only for a fix whose approval has been recorded first.
- Detection and SQL are deterministic. The LLM only writes narrative text and must have a template fallback.
- Frontend: reusable UI goes in `components/shared`, page-specific UI in `components/features/<page>`. Colours come
  from `styles/tokens.css`; never hard-code a theme colour in a component.
- Files stay under ~150 lines with one responsibility. Split before a file grows past that.
- Secrets live only in the repo-root `.env`, `infra/*/terraform.tfvars` (both git-ignored) and AWS SSM. Every
  setting is listed in `.env.example`; add new ones there.
- One of each at the repo root: `README.md` (both parts), `.env.example` (every setting) and `.gitignore`
  (everything). Do not add these inside `frontend/` or `backend/` (`infra/*/README.md` and `docs/` hold the
  deeper detail).
  Never put a key or password in code, docs or a commit.
- If a change does not fit these rules, stop, update this file and `docs/02-architecture.md` first, then code.
- Review every AI-generated change against these rules before accepting it.

## Workflow

1. Plan: write what changes and in which module (a short note in the PR or `docs/11-module-plan.md`).
2. Implement in small commits, one module per commit, each with a message that says what changed.
3. Check: `cd backend && ruff check . && pytest`, `cd frontend && npm run lint && npm test && npm run build`.
4. Run the demo flow in `docs/12-demo-script.md` end to end before a demo.
5. Update `docs/` in the same change (see below). A change is not done until `docs/` is updated.

## Docs folder (context management: keep it current on every change)

`docs/` describes the project as it is now. After **any** code change (new feature, bug fix, deletion,
rename, refactor, new or removed dependency, API change):

1. Add an entry at the top of `docs/10-change-log.md`: date, type (Added / Changed / Fixed / Removed),
   what changed and why, files touched, and which `docs/` files were updated.
2. Update every `docs/` file the change affects, for example:
   - new or changed endpoint -> `07-api-contract.md`
   - agent, check or fix logic -> `06-agents.md`
   - report, finding, fix or health-score shape -> `08-reports.md`
   - new page, flow step or monitoring behaviour -> `05-end-to-end-flow.md` (and `01-project-overview.md` for pages)
   - new process, port, table or folder -> `02-architecture.md`
   - frontend/backend wiring (proxy, hooks, polling, SSE) -> `03-frontend-backend-connection.md`
   - package added, removed or upgraded -> `04-tech-stack.md`
3. When something is deleted, remove it from `docs/` too; never leave a description of code that is gone.
