# ImpactMesh AI

**AI-powered enterprise data and application reliability platform. Detect. Understand. Resolve. Prevent.**

Five agents investigate a PostgreSQL database, REST APIs and an ETL pipeline together, find the root cause
across them, and propose fixes that run only after a person approves each one.

> Proof of concept. The demo scenario uses a sample CRM database and mock microservices.
> See [docs/13-known-issues.md](docs/13-known-issues.md) before showing it to anyone.

**Demo video:** [Watch the walkthrough on Loom](https://www.loom.com/share/509c65aacffc4a75b7f3dab0d4b5ba79)
· **Live app:** https://main.d3py31g5sr47gb.amplifyapp.com

This README is the one guide for the whole repo: frontend, backend, settings, running, checks and deployment.
Deeper notes live in [docs/](docs/README.md); deployment details in [infra/backend](infra/backend/README.md) and
[infra/frontend](infra/frontend/README.md).

**Contents:** [What the demo shows](#what-the-demo-shows) · [How ImpactMesh works](#how-impactmesh-works) ·
[Structure map](#structure-map) · [Set up](#set-up-windows-first-time) · [Settings](#settings-env-in-the-repo-root) ·
[Run](#run-three-terminals) · [Sign-in](#sign-in-and-the-admin-account) · [Car-sales database](#car-sales-database-optional-demo) ·
[Checks](#checks) · [Deploy to AWS](#deploy-to-aws) · [Working on this repo](#working-on-this-repo) ·
[Tech stack](#tech-stack) · [Docs](#docs)

## What the demo shows

1. A vendor renames `customer_id` to `customer_ref` in the daily orders file.
2. `etl_daily_orders` loads the file anyway and fails its quality check, leaving 84 orders with NULL `customer_id`.
3. `payments-api` returns 502 for those 84 orders.
4. One prompt starts an investigation. The Database agent profiles the schema through an **MCP server**,
   the API agent reads request logs and checks responses against **OpenAPI**, the Pipeline agent reads run logs,
   and the Root Cause agent links all three and cites the knowledge base (**RAG**).
5. The Resolution agent proposes 8 fixes. Each one is approved separately. The pipeline fix adds a column alias
   and re-runs the job (failed → success), the 84 failed calls are replayed (502 → 200), and two SQL schema
   changes (each with rollback SQL) harden the schema.
6. "Re-scan and validate" proves it: the health score rises, with before and after counts per check (it reaches
   100 only when every fix is applied, run by hand or rejected).

The same run also finds 127 duplicate customers, 9 invalid emails, prices stored as text and 7 employees
without a department.

**Car-sales scenario (your own data).** With the `carsales` database added on **Connect**, the same story runs on
it: `etl_vehicle_stock` loads a dealer stock file whose `on_road_price_inr` column was renamed to `price_inr`, the
prices land as NULL, and `inventory-api` (port 8103) returns 502 for those cars' quotes (setup below).

**Data Quality (check before load).** Create a pipeline in the app, then check each file before it loads: column
changes and a data quality report (duplicates, empty values, wrong formats, existing rows, unknown references).
Nothing is written until you choose Load all, Load clean rows only, Fix and load, or Reject, and confirm.

**Sign-in and the assistant.** Discover is public; every other page needs sign-in (viewer, reviewer or admin).
A chat button on every signed-in page explains the problems on screen and which fix solves what; it answers from
the project docs and knowledge base stored in the vector database (ChromaDB).

**Monitoring (Prevent).** Scheduled checks investigate a source every N minutes, keep a health trend, compare table
columns with the last snapshot, and raise alerts in the bell (top right). The schema drift guard, per pipeline,
pauses a run *before* loading when the vendor file's columns changed; resolve it with Map and re-run or Accept.

## How ImpactMesh works

### The problem it solves

Data breaks in one place and the damage shows up somewhere else. A supplier renames a column, a nightly job loads
bad rows anyway, and an hour later another team's API starts failing. Each team sees only its own symptom, so
symptoms get fixed and the cause stays. ImpactMesh looks at the database, the APIs and the pipelines **together**,
links them into **one root cause**, proposes fixes that run **only after a person approves**, and proves the result.
How it compares with Datadog, Monte Carlo, Great Expectations and others: [docs/14-competitors.md](docs/14-competitors.md).

### Architecture

```mermaid
flowchart LR
  B[Browser] --> FE[React app]
  FE -- /api --> API[FastAPI backend]
  API --> G[LangGraph: plan → agents in parallel → root cause → resolution]
  G --> DBA[Database agent] -- read-only MCP --> PG[(PostgreSQL)]
  G --> APIA[API agent] --> LOG[(API request log)]
  G --> PA[Pipeline agent] --> RUNS[(ETL runs)]
  G --> RCA[Root cause agent] --> RAG[(ChromaDB)]
  RCA --> LLM[Ollama or OpenAI]
  MOCK[Mock APIs] --> LOG
  ETL[ETL jobs] --> PG
```

Locally the React dev server forwards `/api` to FastAPI. On AWS the same app runs as:
**Browser → Amplify (HTTPS) → nginx on EC2 (HTTPS) → FastAPI → RDS PostgreSQL**, with documents in S3 and secrets
in SSM. Details: [docs/02-architecture.md](docs/02-architecture.md), [docs/03-frontend-backend-connection.md](docs/03-frontend-backend-connection.md).

### One investigation, step by step

1. **Ask.** On **Command Center** you describe the problem in plain words and pick the agents (or let the planner
   choose; it keeps only agents with something to check on the active data source).
2. **Investigate.** The Database, API and Pipeline agents run **in parallel**; **Live Investigation** shows each
   step as it happens.
3. **Link.** The Root Cause agent joins the findings on business keys (`order_id`, `vin`) into one chain, for
   example *vendor renamed a column → pipeline failed → 60 cars have no price → those 60 quote calls failed*,
   cites matching runbooks and past incidents from the knowledge base, and writes a short explanation.
4. **Report.** The **Report** page gives the answer first: root cause, health score, every issue with sample rows.
5. **Fix.** **Fix & Validate** lists each proposed fix as problem → solution → approval → result. Nothing runs until
   a reviewer approves it.
6. **Prove.** **Re-scan and validate** runs the checks again and shows before and after counts and the new score.

### The five agents

| Agent | Checks | Finds |
|---|---|---|
| **Database** | The source's tables, only through the read-only MCP server | duplicates, NULLs, invalid formats, numbers stored as text, orphan keys, tables without a primary key |
| **API** | Request logs of the linked services and their OpenAPI contracts | failed calls (5xx), auth errors (401/403), slow responses (p95 over the target), contract violations |
| **Pipeline** | ETL run history and the vendor files | failed runs, renamed or missing columns (schema drift), late or missing files, files waiting on Data Quality |
| **Root cause** | All findings + knowledge base + one check query | the chain from origin to symptom, with a confidence score and cited documents |
| **Resolution** | The linked findings | the fixes: pipeline re-run with a column mapping, API replay, SQL changes with rollback, advice |

More: [docs/06-agents.md](docs/06-agents.md).

### Fixes, approvals and safety

- **Detection is plain SQL and code**, so numbers are exact and repeatable; the AI model only writes the narrative
  (with a template fallback).
- **Client databases are read through a read-only MCP server** limited to approved schemas, one SELECT at a time,
  with a timeout and a row limit.
- **Every fix needs approval** by a reviewer or admin, and is recorded with who approved it. On added databases SQL
  fixes stay suggestions: you run them and press **Mark as done**.
- **API replay** re-sends the exact failed requests after the data is fixed, so the customers get their answer.
- **Health score:** 100 minus a weight per open finding (High 9, Medium 4, Low 1) across database, API and
  pipeline; open fixes keep it below 100. Details: [docs/08-reports.md](docs/08-reports.md).

### Pages

| Page | What you do there |
|---|---|
| Discover | Public home page: what ImpactMesh does and how it works |
| Sign in / Users | Sign in (viewer, reviewer, admin); admins add people and roles |
| Connect | Pick or add a data source (any PostgreSQL, read-only), browse tables, see the services, reset the demo scenarios |
| Data Quality | Create a pipeline, check each incoming file (column changes, quality report), approve how it loads |
| Command Center | Describe the problem, pick agents, start an investigation |
| Live Investigation | Watch the agents work step by step |
| Report | Root cause, health score and every issue |
| Fix & Validate | Approve or reject each fix, see the result, re-scan to prove it |
| Monitoring | Scheduled checks, health trend, schema drift guard, alerts |
| History | Past investigations |
| Settings | AI model (Ollama or OpenAI) and theme |
| Assistant | Chat button on every signed-in page: explains the problems on screen and which fix solves what |

## Structure map

```
ImpactMesh-AI/
├── frontend/                     React 19 + Vite + TypeScript + Tailwind (package.json)
│   └── src/
│       ├── pages/                one thin file per route: Discover, Login, Connect, Data Quality (/pipelines),
│       │                         Command Center, Live Investigation, Report, Fix & Validate, Monitoring,
│       │                         History, Settings, Users
│       ├── components/
│       │   ├── layout/           AppShell, TopNav, SettingsMenu, AlertsBell, AuthProvider, RequireAuth, AssistantLauncher
│       │   ├── shared/           GlassCard, StatusPill, CodeBlock, PageHeader, ...
│       │   └── features/<page>/  page-specific pieces: investigation/AgentGraph, fix/ApproveBox, ...
│       ├── hooks/                useAsync, useAuth, useInvestigation (live events), useTheme
│       ├── lib/                  api.ts (typed client + token), auth, pipelines and type files (+ *.test.ts)
│       └── styles/               tokens.css (dark + light), components.css, login.css
├── backend/                      FastAPI (requirements, pyproject)
│   ├── app/
│   │   ├── main.py               entry point
│   │   ├── api/routes/           HTTP layer only: no SQL, calls services and module functions
│   │   ├── services/             use cases (run, approve, validate), assistant, API registry, data sources
│   │   ├── repositories/         SQL for investigations and fixes
│   │   ├── agents/               LangGraph graph + the five agents
│   │   ├── auth/                 sign-in: passwords, sessions, roles, create_admin (owns app.users, app.sessions)
│   │   ├── pipeline/             built-in ETL jobs, drift guard, Data Quality pipelines (owns their tables)
│   │   ├── monitoring/           scheduled checks and alerts (owns app.schedules, app.alerts)
│   │   ├── mcp_tools/            PostgreSQL MCP server (read-only) and client
│   │   ├── profiling/            deterministic SQL checks
│   │   ├── rag/                  ChromaDB: knowledge base + project docs for the assistant
│   │   ├── resolution/           fix templates and the executor
│   │   ├── schemas/              request bodies
│   │   ├── demo/                 demo scenario resets
│   │   └── core/                 config, db pool, sources, systems, events, llm client
│   ├── mock_services/            payments-api, customers-api, inventory-api, shared chaos + request logging
│   ├── knowledge/                runbooks and rules indexed into RAG
│   ├── data/vendor/              the vendor files the built-in pipelines load
│   ├── sql/                      platform schema, demo seed, carsales scripts
│   └── tests/
├── infra/                        deployment (Terraform + scripts), one folder per part
│   ├── backend/                  EC2 + RDS PostgreSQL + S3 docs + SSM secrets + HTTPS website (nginx, Let's Encrypt)
│   └── frontend/                 AWS Amplify Hosting (HTTPS, /api to the backend)
├── docs/                         project notes (context management): overview, architecture, decisions, ...
├── .github/workflows/deploy.yml  one pipeline: what changed → test → deploy (backend first, then frontend)
├── .env.example                  every setting for the backend and the frontend (copy to .env)
├── CLAUDE.md                     rules for AI coding tools working in this repo
├── .gitignore                    the one ignore file: secrets, Python/Node packages and builds, database dumps,
│                                 uploads, Terraform state and providers, logs, editor files
└── README.md                     this file
```

## Set up (Windows, first time)

Needs Python 3.11+ (3.12 recommended), Node 20+, a local PostgreSQL 16+ and, optionally,
[Ollama](https://ollama.com) with `qwen2.5:7b` or an OpenAI key. No Docker.

Create the `impactmesh` login and database once:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c "CREATE ROLE impactmesh LOGIN PASSWORD 'impactmesh'" -c "CREATE DATABASE impactmesh OWNER impactmesh"
```

Then, from the repo root:

```powershell
Copy-Item .env.example .env        # then edit .env: ADMIN_USERNAME, ADMIN_PASSWORD, DATABASE_URL, keys
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements-dev.txt
cd ..\frontend
npm ci
cd ..
```

## Settings (`.env` in the repo root)

One `.env` holds the settings for both parts; `.env.example` is the template. `.env` is never committed.

| Setting | Part | What it is |
|---|---|---|
| `DATABASE_URL` | backend | The `impactmesh` database (platform tables `app.*` and the demo data) |
| `MCP_ALLOWED_SCHEMAS`, `PROFILE_SCHEMA` | backend | Schemas the agents may read (`crm,staging`) and the one they profile (`crm`) |
| `LLM_PROVIDER`, `OLLAMA_URL`, `OLLAMA_MODEL` | backend | Local model for root-cause text and the assistant |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | backend | Optional cloud model (keep the key private) |
| `EMBEDDING_BACKEND`, `CHROMA_DIR` | backend | Knowledge search; `onnx` avoids downloading torch on a laptop |
| `PAYMENTS_API_URL`, `CUSTOMERS_API_URL`, `INVENTORY_API_URL` | backend | The mock APIs |
| `CORS_ORIGINS` | backend | The frontend address |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_HOURS` | backend | First admin (created on start if missing) and sign-in length |
| `VITE_PROXY_TARGET` | frontend | Where the dev server forwards `/api` (default `http://127.0.0.1:8000`) |

- Anything starting with `VITE_` can end up in the browser: never put a secret in one.
- A value set in the terminal wins over `.env`. A `backend/.env` or `frontend/.env` from older setups is still
  read; on AWS the server writes `backend/.env` from SSM at boot.

## Run (three terminals)

Set `$env:PYTHONUTF8="1"` in each backend terminal, and do not add `--reload` (on Windows the reloader cannot
start the MCP server's subprocess). "Port already in use" means that service is already running.

```powershell
# terminal 1: backend API, from backend\  ->  http://127.0.0.1:8000 (API docs at /docs)
$env:PYTHONUTF8="1"; .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# terminal 2: mock APIs, from backend\ (the first two in the background, the last in front)
$env:PYTHONUTF8="1"
Start-Process -NoNewWindow .\.venv\Scripts\python.exe "-m uvicorn mock_services.payments_api.main:app --host 127.0.0.1 --port 8101"
Start-Process -NoNewWindow .\.venv\Scripts\python.exe "-m uvicorn mock_services.customers_api.main:app --host 127.0.0.1 --port 8102"
.\.venv\Scripts\python.exe -m uvicorn mock_services.inventory_api.main:app --host 127.0.0.1 --port 8103   # car-sales quotes

# terminal 3: frontend, from frontend\  ->  http://localhost:5173
npm run dev
```

The backend creates its own tables on start; the first start downloads the embedding model (about 80 MB).
Without a reachable model, root-cause text falls back to a template; everything else works.

Then: **Connect → Reset demo scenario → Command Center → Run investigation → Report → Fix & Validate.**
The full click-through is in [docs/12-demo-script.md](docs/12-demo-script.md). Other PostgreSQL databases can be
added from **Connect → Data sources** and investigated read-only.

## Sign-in and the admin account

Sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`: the backend creates that admin on start when the
account does not exist. Add more people on **Users** (gear menu → Manage users): viewer (look only), reviewer
(investigate, approve), admin (also data sources, settings, users). To create an admin or reset a password by
hand (backend stopped, from `backend\`):

```powershell
.\.venv\Scripts\python.exe -m app.auth.create_admin            # typed hidden
.\.venv\Scripts\python.exe -m app.auth.create_admin --visible  # if the terminal will not take hidden typing
```

## Car-sales database (optional demo)

Create a `carsales` database, run `backend/sql/carsales/car_sales.sql` and then
`backend/sql/carsales/stock_pipeline_setup.sql` in pgAdmin, add it on **Connect → Data sources**, then press
**Connect → Reset car-sales scenario** (inventory-api on 8103 must be running). See `backend/sql/carsales/README.md`.

## Checks

```powershell
# backend, from backend\
ruff check .
.\.venv\Scripts\python.exe -m pytest     # first run downloads a small embedding model for the RAG tests

# frontend, from frontend\
npm run lint       # oxlint
npm test           # unit tests (vitest)
npm run build      # type-check + production build into dist/
```

The pipeline runs the same checks on every push.

## Deploy to AWS

| Part | Where | Terraform |
|---|---|---|
| Backend: API, mock APIs, database, docs, secrets, HTTPS website | EC2 + RDS PostgreSQL + S3 + SSM; nginx with a Let's Encrypt certificate | [infra/backend](infra/backend/README.md) |
| Frontend | AWS Amplify Hosting (HTTPS); `/api` forwarded to the backend | [infra/frontend](infra/frontend/README.md) |

Live: **https://main.d3py31g5sr47gb.amplifyapp.com** (frontend) and **https://13-203-51-67.sslip.io** (the same app served
from the backend server).

AWS has not allowed this new account its own CloudFront distributions, so the frontend uses Amplify, which runs
CloudFront itself. Both Terraform states live in the S3 bucket `impactmesh-tfstate-<account id>`.

**Pipeline (`.github/workflows/deploy.yml`).** On every push to `main` it checks what changed, tests the affected
parts in parallel, then deploys: **backend first** (the server pulls the commit, restarts, keeps HTTPS), **then the
frontend** (Terraform creates the Amplify app if missing, then the build is published), because the frontend
forwards `/api` to the backend. Pull requests only run the checks.

**GitHub needs only two secrets:** `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. Everything else is read from
Terraform: the state bucket from the account id, the server id and docs bucket from the backend state, and the
backend's HTTPS name (`web_domain`) by the frontend Terraform from the backend state.

**By hand (optional):** `infra\backend\backend-deploy.ps1`, `infra\backend\web-deploy.ps1` and
`infra\frontend\deploy.ps1`. Changes to the backend infrastructure itself (`infra/backend/*.tf`) are applied from
your PC with `terraform apply`, because its passwords stay in your local `terraform.tfvars`.

## Working on this repo

- **Small commits:** one change per commit with a message that says what changed, e.g. `Add competitor
  research doc` or `Fix: assistant reads docs from the repo root`. Commit after each working step.
- **Same commit, same change:** code, the matching `docs/` file and an entry at the top of
  `docs/10-change-log.md` go in together (rules in `CLAUDE.md`).
- **Bigger work:** a branch and a pull request, so the pipeline tests it before it reaches `main`.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, Framer Motion, React Three Fiber; vitest, oxlint |
| Backend | Python, FastAPI, LangGraph; pytest, ruff |
| Database access | MCP Python SDK (stdio server, read-only transaction, approved schemas only) |
| RAG | ChromaDB + sentence-transformers (all-MiniLM-L6-v2) |
| LLM | Ollama (default, local) or OpenAI (optional key on the Settings page) |
| Runtime | Local PostgreSQL 16+ (tested on 18), started by hand in three terminals; no Docker |
| Cloud | Terraform in `infra/`: EC2 + RDS + S3 + SSM (backend), AWS Amplify Hosting (frontend); GitHub Actions |

## Docs

Everything else lives in [docs/](docs/README.md), one short file per topic: overview, architecture, frontend-backend
connection, tech stack, end-to-end flow, agents, API contract, reports, skills, change log, module plan,
[demo script](docs/12-demo-script.md), [known issues](docs/13-known-issues.md), competitors and decisions.
