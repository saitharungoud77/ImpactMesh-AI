# ImpactMesh AI · Frontend

Part of the ImpactMesh repo: the API is in `../backend`, Terraform in `../infra`, project notes in `../docs`.
Project overview and structure map: `../README.md`.

React 19 + TypeScript + Vite + Tailwind. Discover is public; every other page needs sign-in. All data comes from
the backend through `/api`, which the Vite dev server forwards to the backend.

## Needs

- Node 20+
- The backend running (see `../backend/README.md`)

## Set up (first time, from this repo's folder)

```powershell
npm ci
Copy-Item .env.example .env   # only if .env is missing
```

## Settings (`.env`)

| Setting | What it is |
|---|---|
| `VITE_PROXY_TARGET` | The backend address the dev server forwards `/api` to (default `http://127.0.0.1:8000`) |

No secrets belong here: anything starting with `VITE_` can end up in the browser. `.env` is not committed;
`.env.example` is the template.

## Run (from this repo's folder)

```powershell
npm run dev        # http://localhost:5173
```

## Checks

```powershell
npm run lint       # oxlint
npm test           # unit tests (vitest)
npm run build      # type-check + production build into dist/
```

## Working on this repo

- **Small commits:** one change per commit with a message that says what changed, e.g. `Add competitor
  research doc` or `Fix: assistant reads docs from the repo root`. Commit after each working step.
- **Same commit, same change:** code, the matching `docs/` file and an entry at the top of
  `docs/10-change-log.md` go in together (rule in `CLAUDE.md`).
- **Bigger work:** a branch and a pull request, so the pipeline tests it before it reaches `main`.
- Earlier history is in the archived `ImpactMesh-AI` repo.

## Layout

```
src/
├── pages/                 one file per route: Discover, Login, Connect, Data Quality (/pipelines),
│                          Command Center, Live Investigation, Report, Fix & Validate, Monitoring,
│                          History, Settings, Users
├── components/
│   ├── layout/            AppShell, TopNav, SettingsMenu, AlertsBell, AuthProvider, RequireAuth
│   ├── shared/            GlassCard, StatusPill, CodeBlock, PageHeader, ...
│   └── features/<page>/   page-specific pieces (auth/MeshArt, fix/ApproveBox, pipelines/QualityReport, ...)
├── hooks/                 useAsync, useAuth, useInvestigation (live events), useTheme
├── lib/                   api.ts (client + token), auth.ts, authApi.ts, pipelinesApi.ts, types
└── styles/                tokens.css (dark + light), components.css, login.css
```

## On AWS

Terraform in `../infra/frontend`: AWS Amplify Hosting (HTTPS, `/api/*` forwarded to the backend). Pushes to `main`
that change `frontend/` deploy it through `.github/workflows/frontend.yml` (or `../infra/frontend/deploy.ps1` by hand).
See `../infra/frontend/README.md`.
