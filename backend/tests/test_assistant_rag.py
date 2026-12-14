"""The chat assistant answers from the vector database: its documentation comes from ChromaDB, not from files.

Review check: index the project docs, delete them, and confirm the assistant still finds the answer.
"""
import pytest

from app.core.config import get_settings
from app.rag import store
from app.services import assistant

README = """# Sample project

## Sign out
Open Settings in the top corner and choose Sign out; the session ends on the server as well.
"""
NOTE = """# 03 · Ports

## Mock APIs
The inventory API listens on port 8103 and answers price quotes.
"""


@pytest.fixture
def project(tmp_path, monkeypatch):
    (tmp_path / "docs").mkdir()
    (tmp_path / "README.md").write_text(README, encoding="utf-8")
    (tmp_path / "docs" / "03-ports.md").write_text(NOTE, encoding="utf-8")
    monkeypatch.setenv("CHROMA_DIR", str(tmp_path / "chroma"))
    monkeypatch.setenv("EMBEDDING_BACKEND", "onnx")
    get_settings.cache_clear()
    store._collection.cache_clear()
    yield tmp_path
    get_settings.cache_clear()
    store._collection.cache_clear()


def test_assistant_finds_answers_after_the_doc_files_are_deleted(project):
    assert store.ingest_project_docs(project) == 2
    (project / "README.md").unlink()
    (project / "docs" / "03-ports.md").unlink()

    docs = assistant._knowledge("Which port does the inventory API use?")
    assert "port 8103" in docs
    assert "### docs/03-ports.md" in docs


def test_project_docs_stay_out_of_root_cause_and_knowledge_search(project):
    store.ingest_project_docs(project)
    store.add_document("runbook.md", "# Runbook\n\n## Quotes failing\nRestart the inventory API on port 8103.")
    hits = store.search("inventory API port", k=3)  # what the root-cause agent and Knowledge search use
    assert hits and all(h["kind"] != "project" for h in hits)
    assert store.list_sources() == [{"source": "runbook.md", "kind": "doc", "chunks": 1}]
