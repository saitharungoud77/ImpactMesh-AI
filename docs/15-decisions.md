# 15 · Decisions

The big design choices, why they were made and what else was considered. Newest decisions go at the bottom.
Smaller structural decisions stay in `02-architecture.md` (Decisions section).

| # | Decision | Why | Considered instead |
|---|---|---|---|
| 1 | **Find one root cause across the database, APIs and pipelines** | Each team sees only its own symptom; the cause sits upstream in another system | One tool per layer (data quality only, or API monitoring only), which is what existing tools already do (`14-competitors.md`) |
| 2 | **Specialist agents in parallel (LangGraph): database, API, pipeline, then root cause and resolution** | Each layer needs different checks; running them together keeps an investigation to seconds | One general agent with all tools (slower, harder to test); a fixed script with no planner |
| 3 | **Detection and SQL are deterministic; the LLM only writes the explanation** | Findings must be repeatable and testable; numbers must never be invented | Letting the LLM write and judge SQL (not repeatable, risky on client data) |
| 4 | **Link layers on business keys (VIN, order_id)** | Proves the chain row by row: these failed calls are for these broken rows | Time correlation only ("errors started after the job"), which can be coincidence |
| 5 | **Client databases are read through a read-only MCP server** | Agents can never change client data; schemas are allow-listed; queries are limited | Direct database connections from the agents |
| 6 | **Every fix needs a person's approval; SQL on client databases stays a suggestion** | The user stays in control; a wrong automatic fix on production data is worse than a slow one | Fully automatic fixes; fixes only as text with no way to run them |
| 7 | **API replay after the data fix** | The incident is only over when the customers' failed requests succeed | Fixing the data and leaving the failed requests behind |
| 8 | **Data Quality checks a file before loading; loading needs approval** | Bad data loaded automatically is exactly what causes the incidents above | Load first and clean later |
| 9 | **RAG with ChromaDB for runbooks, past incidents and the project docs** | The root-cause text and the chat cite the team's own knowledge; answers keep working without the files | Pasting all docs into every prompt (hit the context limit, failed the review's "delete the files" check) |
| 10 | **Built-in sign-in with three roles (scrypt, server-side sessions)** | No extra service or package for a POC; roles map to who may run or approve | An external identity provider (more setup than the POC needed) |
| 11 | **PostgreSQL for the platform and the demo data, one server locally, no Docker** | Fast to set up on a Windows laptop; one database to back up | Docker Compose (heavier on the team's laptops); separate databases (later, see `13-known-issues.md`) |
| 12 | **React + TypeScript frontend, separate from the FastAPI backend** | A front-end developer can work without touching the backend; review point 03 | A Python UI framework (the review flagged an all-Python UI as a problem) |
| 13 | **One repo with `frontend/`, `backend/`, `infra/`, `docs/`** | Matches the project review's layout; one link, one copy of the docs, history kept | Two repos (tried: two copies of `docs/` to keep in step and two links for reviewers) |
| 14 | **AWS with Terraform: EC2 + RDS + S3 for the backend** | Repeatable setup from code; fits the free plan; Terraform shows a plan before any change | Clicking resources in the console; containers on ECS (more moving parts for a POC) |
| 15 | **Frontend on Amplify Hosting, not our own CloudFront** | AWS refused CloudFront distributions on this new account; Amplify runs CloudFront itself and still gives HTTPS | Waiting for AWS; serving the site only from EC2 (kept as a fallback) |
| 16 | **HTTPS on EC2 with Let's Encrypt and an sslip.io name** | Amplify only forwards to HTTPS; free, renews itself; no domain needed yet | Buying a domain first; a load balancer with an ACM certificate (production path) |
| 17 | **Both Terraform states in one S3 bucket, shared by the PC and the pipelines** | The pipelines must know what exists (or they would create duplicates) and can read the backend's outputs | Local state only (pipelines cannot use it) |
| 18 | **Only the two AWS keys are GitHub secrets; everything else is read from Terraform** | No ids or names to copy by hand, and a rebuilt server is picked up by itself | A secret or variable per value (instance id, buckets, domain), which goes stale when the infrastructure changes |
| 19 | **One pipeline file (`deploy.yml`) with a job per part** | One place to read and run the whole deploy; a "what changed" job still keeps the parts independent (review point 06) | One workflow file per part (worked the same, but two files to keep in step) |
| 20 | **Backend deploys before the frontend publishes** | Amplify forwards `/api` to the backend's HTTPS website; the frontend must never go live against a backend that is still updating or missing | Both in parallel (worked only because the backend already existed) |
| 21 | **One README, one `.env.example` and one `.gitignore` at the repo root** | One place to read and one place to configure both parts; matches the one-repo layout | A README and `.env` per part (three READMEs and two templates to keep in step) |
