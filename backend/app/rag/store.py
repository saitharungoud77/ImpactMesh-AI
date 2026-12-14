"""ChromaDB knowledge base: docs, business rules and past incident resolutions."""
from functools import lru_cache
from pathlib import Path

import chromadb
from chromadb.utils import embedding_functions as ef

from app.core.config import BACKEND_DIR, get_settings

COLLECTION = "knowledge"


@lru_cache
def _collection():
    s = get_settings()
    client = chromadb.PersistentClient(path=s.chroma_dir)
    if s.embedding_backend == "sentence-transformers":
        embed = ef.SentenceTransformerEmbeddingFunction(model_name=s.embedding_model)
    else:  # "onnx": Chroma's bundled MiniLM, no torch needed
        embed = ef.DefaultEmbeddingFunction()
    return client.get_or_create_collection(COLLECTION, embedding_function=embed)


def _chunks(text: str) -> list[tuple[str, str]]:
    """Split markdown on '## ' headings: (section title, section text)."""
    parts, title = [], text.splitlines()[0].lstrip("# ").strip()
    for block in text.split("\n## ")[1:] or [text]:
        head, _, body = block.partition("\n")
        parts.append((f"{title} › {head.strip()}", body.strip() or head))
    return parts


def add_document(name: str, text: str, kind: str = "doc") -> int:
    chunks = _chunks(text)
    _collection().upsert(ids=[f"{name}#{i}" for i in range(len(chunks))],
                         documents=[body for _, body in chunks],
                         metadatas=[{"source": name, "section": t, "kind": kind} for t, _ in chunks])
    return len(chunks)


def ingest_folder() -> int:
    """Load backend/knowledge/*.md once (upsert, so restarts are safe)."""
    return sum(add_document(p.name, p.read_text()) for p in sorted(Path(get_settings().knowledge_dir).glob("*.md")))


def ingest_project_docs(root: Path = BACKEND_DIR.parent) -> int:
    """Load the project's own docs (README.md and docs/*.md, without the long change log) for the chat
    assistant, which answers from this database, not from the files."""
    files = [root / "README.md", *(p for p in sorted((root / "docs").glob("*.md")) if "change-log" not in p.name)]
    return sum(add_document(p.relative_to(root).as_posix(), p.read_text(encoding="utf-8"), kind="project")
               for p in files if p.is_file())


def search(query: str, k: int = 3, project_docs: bool = False) -> list[dict]:
    """Closest chunks. The project's own docs are left out unless asked for (only the chat assistant wants them),
    so the root-cause agent and Knowledge search see runbooks and incidents only."""
    where = None if project_docs else {"kind": {"$ne": "project"}}
    res = _collection().query(query_texts=[query], n_results=k, where=where)
    return [{"source": m["source"], "section": m["section"], "kind": m["kind"], "text": d[:600],
             "score": round(1 - dist, 3)}
            for d, m, dist in zip(res["documents"][0], res["metadatas"][0], res["distances"][0])]


def list_sources() -> list[dict]:
    metas = _collection().get(include=["metadatas"])["metadatas"]
    seen: dict[str, dict] = {}
    for m in (m for m in metas if m["kind"] != "project"):  # the Connect page lists the knowledge base only
        seen.setdefault(m["source"], {"source": m["source"], "kind": m["kind"], "chunks": 0})["chunks"] += 1
    return sorted(seen.values(), key=lambda x: (x["kind"], x["source"]))
