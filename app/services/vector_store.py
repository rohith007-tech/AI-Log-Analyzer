"""
ChromaDB singleton client.

Import `get_chroma_client()` anywhere in the app to get the shared
PersistentClient. The client is created once and reused across requests.
"""

import chromadb
from typing import Optional

_client: Optional[chromadb.PersistentClient] = None



def get_chroma_client() -> chromadb.PersistentClient:
    """
    Return (or create) the shared ChromaDB persistent client.

    Returns:
        chromadb.PersistentClient: The configured ChromaDB client instance.
    """
    global _client
    if _client is None:
        import os
        from app.config import Config
        persist_dir = os.path.abspath(Config.CHROMA_PERSIST_DIR)
        os.makedirs(persist_dir, exist_ok=True)
        _client = chromadb.PersistentClient(path=persist_dir)
    return _client
