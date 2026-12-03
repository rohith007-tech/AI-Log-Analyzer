"""
Embedding service.

Uses ChromaDB's built-in DefaultEmbeddingFunction (all-MiniLM-L6-v2 via ONNX).
Runs fully locally — no API calls, no quota, no extra dependencies beyond chromadb.

ChromaDB stores the embedding function with the collection, so the same function
is used automatically for both indexing (upsert) and retrieval (query).
"""

import logging

from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

from app.models.log_entry import LogEntry
from app.services.vector_store import get_chroma_client

log = logging.getLogger(__name__)

CHUNK_SIZE = 20   # log lines per chunk
_ef = DefaultEmbeddingFunction()  # shared instance — loads model once


def _build_chunks(logs: list, batch_id: str) -> list:
    """
    Split logs into fixed-size text chunks with metadata.

    Args:
        logs (list): A list of LogEntry objects to chunk.
        batch_id (str): The ID of the log batch.

    Returns:
        list: A list of chunk dictionaries containing ID, text, and metadata.
    """
    chunks = []
    for i in range(0, len(logs), CHUNK_SIZE):
        group = logs[i : i + CHUNK_SIZE]
        text = "\n".join(
            f"[{e.level or 'INFO'}] {e.message}" for e in group
        )
        chunks.append(
            {
                "id": f"{batch_id}_chunk_{i // CHUNK_SIZE}",
                "text": text,
                "metadata": {
                    "batch_id": batch_id,
                    "start_line": i,
                    "end_line": min(i + CHUNK_SIZE, len(logs)),
                },
            }
        )
    return chunks


def embed_batch(batch_id: str) -> int:
    """
    Chunk and index all log entries for *batch_id* into ChromaDB.

    ChromaDB's DefaultEmbeddingFunction generates embeddings locally —
    no external API calls are made.

    Args:
        batch_id (str): The ID of the log batch to embed.

    Returns:
        int: The number of chunks stored in ChromaDB.

    Raises:
        ValueError: If no logs exist for this batch.
    """
    logs = LogEntry.query.filter_by(batch_id=batch_id).order_by(LogEntry.id).all()
    if not logs:
        raise ValueError(f"No logs found for batch '{batch_id}'")

    chunks = _build_chunks(logs, batch_id)
    log.info("Indexing %d chunks for batch %s (local embeddings)", len(chunks), batch_id)

    chroma = get_chroma_client()

    # Get or create the collection — embedding function is stored with it
    collection = chroma.get_or_create_collection(
        name=batch_id,
        embedding_function=_ef,
        metadata={"hnsw:space": "cosine"},
    )

    collection.upsert(
        ids=[c["id"] for c in chunks],
        documents=[c["text"] for c in chunks],   # ChromaDB auto-embeds these
        metadatas=[c["metadata"] for c in chunks],
    )

    log.info("Indexed %d chunks into ChromaDB for batch %s", len(chunks), batch_id)
    return len(chunks)


def query_batch(batch_id: str, question: str, n_results: int = 5) -> list:
    """
    Return the top *n_results* log chunks most relevant to *question*.

    ChromaDB auto-embeds the query using the same local function.
    Returns an empty list if the collection does not exist.

    Args:
        batch_id (str): The ID of the log batch to query.
        question (str): The user's question to retrieve relevant logs for.
        n_results (int, optional): Number of results to return. Defaults to 5.

    Returns:
        list: A list of relevant log chunk texts.
    """
    chroma = get_chroma_client()

    try:
        collection = chroma.get_collection(name=batch_id, embedding_function=_ef)
    except Exception:
        log.warning("No ChromaDB collection found for batch %s", batch_id)
        return []

    count = collection.count()
    if count == 0:
        return []

    results = collection.query(
        query_texts=[question],          # ChromaDB auto-embeds the question
        n_results=min(n_results, count),
        include=["documents"],
    )

    docs: list = results.get("documents", [[]])[0]
    log.info("Retrieved %d chunks for batch %s", len(docs), batch_id)
    return docs
