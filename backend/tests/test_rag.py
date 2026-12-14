"""The knowledge base answers from the vector database, not from the files it was built from.

Review check: index a document, delete the source file, and confirm the answer still comes back from ChromaDB.
Uses Chroma's bundled MiniLM ("onnx", downloaded once) and a temporary database, never the real one.
"""
import pytest

from app.core.config import get_settings
from app.rag import store

DOC = """# Returns policy

## Refund window
Customers can ask for a refund within 47 days of delivery.

## Exchanges
Exchanges are free for the first purchase only.
"""


@pytest.fixture
def knowledge(tmp_path, monkeypatch):
    folder = tmp_path / "knowledge"
    folder.mkdir()
    (folder / "returns-policy.md").write_text(DOC, encoding="utf-8")
    monkeypatch.setenv("CHROMA_DIR", str(tmp_path / "chroma"))
    monkeypatch.setenv("KNOWLEDGE_DIR", str(folder))
    monkeypatch.setenv("EMBEDDING_BACKEND", "onnx")
    get_settings.cache_clear()
    store._collection.cache_clear()
    yield folder
    get_settings.cache_clear()
    store._collection.cache_clear()


def test_answers_come_from_the_vector_database_after_the_file_is_deleted(knowledge):
    assert store.ingest_folder() == 2  # one chunk per "## " section
    (knowledge / "returns-policy.md").unlink()
    knowledge.rmdir()
    assert not knowledge.exists()

    best = store.search("How many days do customers have to get a refund?", k=1)[0]
    assert best["source"] == "returns-policy.md"
    assert "47 days" in best["text"]


def test_the_vector_database_lists_what_it_holds(knowledge):
    store.ingest_folder()
    assert store.list_sources() == [{"source": "returns-policy.md", "kind": "doc", "chunks": 2}]
