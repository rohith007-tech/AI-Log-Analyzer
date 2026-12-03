"""
Chat service — RAG pipeline.

Flow per question:
  1. Retrieve top-K relevant log chunks from ChromaDB
  2. Load last N messages from chat history (SQLite)
  3. Build a grounded Gemini prompt
  4. Stream the response token-by-token via a generator
  5. Persist both the user message and the full assistant reply
"""

import os
from typing import Generator

from google import genai

from app import db
from app.models.chat_message import ChatMessage
from app.services.embedding_service import query_batch

HISTORY_WINDOW = 10   # messages to include for conversational context
TOP_K_CHUNKS = 5      # log chunks to retrieve per query
CHAT_MODEL = "gemini-2.5-flash-lite"

_SYSTEM_PROMPT = """\
You are a log analysis assistant. Answer the user's question using the log context provided below.

Guidelines:
- Use the provided log excerpts as your primary source.
- Be concise, specific, and helpful.
- Reference log levels (ERROR, WARN, INFO) and messages when relevant.
- If the context has partial information, use what is available and say so.
- Only say "no context" if the log context section is completely empty.
"""


def _format_history(messages: list[ChatMessage]) -> str:
    """
    Format a list of chat messages into a string for the conversation history.

    Args:
        messages (list[ChatMessage]): The list of chat messages.

    Returns:
        str: The formatted conversation history string.
    """
    if not messages:
        return ""
    lines = []
    for m in messages:
        prefix = "User" if m.role == "user" else "Assistant"
        lines.append(f"{prefix}: {m.content}")
    return "\n".join(lines)


def _build_prompt(context_chunks: list[str], history_text: str, question: str) -> str:
    """
    Build the prompt for the Gemini API.

    Args:
        context_chunks (list[str]): The relevant log chunks retrieved.
        history_text (str): The formatted conversation history.
        question (str): The user's question.

    Returns:
        str: The fully constructed prompt string.
    """
    context = "\n---\n".join(context_chunks) if context_chunks else "(no relevant log context found)"
    parts = [
        _SYSTEM_PROMPT,
        "--- LOG CONTEXT ---",
        context,
    ]
    if history_text:
        parts += ["--- CONVERSATION HISTORY ---", history_text]
    parts += ["--- CURRENT QUESTION ---", f"User: {question}", "Assistant:"]
    return "\n\n".join(parts)


def stream_chat_response(batch_id: str, question: str) -> Generator[str, None, None]:
    """
    Generator that retrieves context, streams Gemini response, and saves to DB.

    Flow:
      - Retrieves relevant chunks from ChromaDB.
      - Streams the Gemini response token-by-token.
      - Saves the exchange to the DB after the stream finishes.

    Args:
        batch_id (str): The ID of the log batch.
        question (str): The user's question.

    Yields:
        str: Plain text tokens of the response as they are generated.
    """
    # 1. Retrieve context
    context_chunks = query_batch(batch_id, question, n_results=TOP_K_CHUNKS)

    # 2. Load conversation history
    history_rows = (
        ChatMessage.query.filter_by(batch_id=batch_id)
        .order_by(ChatMessage.id.desc())
        .limit(HISTORY_WINDOW)
        .all()[::-1]   # reverse to chronological order
    )
    history_text = _format_history(history_rows)

    # 3. Build prompt
    prompt = _build_prompt(context_chunks, history_text, question)

    # 4. Save user message
    user_msg = ChatMessage(batch_id=batch_id, role="user", content=question)
    db.session.add(user_msg)
    db.session.commit()

    # 5. Stream from Gemini
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    full_reply = []

    try:
        for chunk in client.models.generate_content_stream(
            model=CHAT_MODEL,
            contents=prompt,
        ):
            token = chunk.text or ""
            if token:
                full_reply.append(token)
                yield token
    finally:
        # 6. Persist assistant reply regardless of early client disconnect
        if full_reply:
            assistant_msg = ChatMessage(
                batch_id=batch_id,
                role="assistant",
                content="".join(full_reply),
            )
            db.session.add(assistant_msg)
            db.session.commit()
