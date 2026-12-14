"""The ImpactMesh assistant: the chat button on every signed-in page.

It answers questions about ImpactMesh and about the problems on screen, grounded in the project's own docs
(README, docs/, the knowledge folder), retrieved from the vector database (ChromaDB), plus live context:
the page, the investigation shown there (problems, root cause, fixes and their status, re-scan) and the active
data source.
It uses OpenAI when a key is set, else the configured local model. It only reads; it never runs fixes.
"""
import logging

import httpx

from app.core import llm, sources
from app.core.config import get_settings
from app.rag import store
from app.services import assistant_context

log = logging.getLogger(__name__)
MAX_TURNS = 12
TOP_K = 8  # documentation sections retrieved per question

RULES = """You are the ImpactMesh AI assistant inside the ImpactMesh web app.
Answer questions about ImpactMesh (what it does, its pages, its five agents, how to run it, the demo
scenarios, data sources, Data Quality pipelines, fixes and approvals) AND about the problems in the live
context: explain each problem in simple words, say which fix solves it and what it changes, what is still
open, why the score is what it is, and the next step. Refer to problems and fixes by their names and numbers.
Use ONLY the facts, documentation and live context below. If the answer is not there, say you don't know
and suggest where in the app to look.
Be concrete: name the page, the buttons and the fields, and give numbered steps for how-to questions.
Never invent numbers. You cannot run investigations or fixes: point to Command Center or Fix & Validate.
Reply in plain text with short paragraphs, '- ' bullets or '1.' steps; **bold** is allowed for page and
button names; no headings or tables. Keep it under 220 words.

## Key facts
- All database access goes through the MCP server "impactmesh-postgres" (MCP Python SDK, stdio). It offers
  three tools: list_tables, describe_table, run_readonly_query. It allows only one SELECT/WITH statement on
  the approved schema, inside a read-only transaction, with a 10 s timeout and at most 500 rows.
- Connecting your own PostgreSQL database: open **Connect**, go to **Data sources**, fill in Name, Host,
  Port, Database, User, Password and Schema (default public), press **Test connection** (it connects through
  MCP and lists the tables), then **Save and use**. The new source becomes active; switch with **Use this**,
  delete with **Remove**. The table browser on the same page shows columns and the first 50 rows via MCP.
- You do not need to make your database read-only yourself: ImpactMesh treats added sources as read-only.
  Their SQL fixes are suggestions only: the user runs them and presses **Mark as done** (or **Not needed**).
  API Health and Pipeline agents run only where an API or pipeline is linked to the source (demo, carsales,
  or a Data Quality pipeline); otherwise only the Database agent runs.
- Source 0, "Demo database", comes from backend/.env and cannot be removed.
- The carsales source is linked to its own pipeline (etl_vehicle_stock: stock file -> public.vehicle_stock) and
  API (inventory-api on port 8103, price quotes), so all three agents run on it. **Reset car-sales scenario** on
  **Connect** creates the incident (renamed price column -> NULL prices -> 502 quotes). One-time setup:
  backend/sql/carsales/stock_pipeline_setup.sql in pgAdmin. Its pipeline re-runs and API replays can be
  approved; its SQL fixes stay suggestions.
- **Monitoring** page (Prevent): scheduled checks run an investigation every N minutes, keep a health trend,
  check tables for column/type changes, and raise alerts in the bell (top right) when health drops by the
  threshold or new failures appear. The schema drift guard (per pipeline, off by default) pauses a run before
  loading when the vendor file's columns changed; resolve it with Map and re-run, Accept new schema, or Dismiss."""


def _knowledge(question: str) -> str:
    """The documentation sections closest to the question, from ChromaDB (project docs and knowledge base)."""
    try:
        hits = store.search(question, k=TOP_K, project_docs=True)
    except Exception as exc:  # noqa: BLE001 - the assistant still answers from the key facts and live context
        log.warning("knowledge search failed: %s", exc)
        return "No documentation available."
    return "\n\n".join(f"### {h['source']} › {h['section']}\n{h['text']}" for h in hits) or "No documentation found."


def _live(page: str | None = None, investigation_id: str | None = None) -> str:
    lines = [assistant_context.page_line(page)]
    try:
        lines.append(f"Active data source: {sources.active()['name']}")
        lines.append(assistant_context.investigation(investigation_id) or "No investigation has been run yet.")
    except Exception as exc:  # noqa: BLE001 - live context is optional
        log.warning("assistant live context unavailable: %s", exc)
    return "\n".join(lines) or "No live context available."


def _call(messages: list[dict]) -> tuple[str, str]:
    s, cfg = get_settings(), llm.current()
    key = llm.runtime.get("openai_api_key", s.openai_api_key)
    if key:
        model = s.openai_model if cfg["provider"] != "openai" else cfg["model"]
        r = httpx.post("https://api.openai.com/v1/chat/completions", timeout=s.llm_timeout_s,
                       headers={"Authorization": f"Bearer {key}"},
                       json={"model": model, "messages": messages, "temperature": 0.3, "max_tokens": 600})
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"].strip(), model
    r = httpx.post(f"{s.ollama_url}/api/chat", timeout=s.llm_timeout_s,
                   json={"model": s.ollama_model, "messages": messages, "stream": False})
    r.raise_for_status()
    return r.json()["message"]["content"].strip(), s.ollama_model


def chat(history: list[dict], page: str | None = None, investigation_id: str | None = None) -> dict:
    question = next((m["content"] for m in reversed(history) if m.get("role") == "user"), "")
    docs = _knowledge(f"{page or ''} {question}".strip())
    system = f"{RULES}\n\n## Live context\n{_live(page, investigation_id)}\n\n## Documentation\n{docs}"
    messages = [{"role": "system", "content": system}, *history[-MAX_TURNS:]]
    try:
        reply, model = _call(messages)
        return {"reply": reply, "model": model, "ok": True}
    except Exception as exc:  # noqa: BLE001 - shown to the user as a friendly message
        log.warning("assistant failed: %s", exc)
        return {"reply": "I can't reach the AI model right now. Check OPENAI_API_KEY in backend/.env (or that Ollama "
                         "is running), restart the backend, and try again.", "model": "", "ok": False}
