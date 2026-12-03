"""
Service for parsing raw log files and saving them to the database.
"""

import uuid
import re

from app import db
from app.models.log_entry import LogEntry

# Matches: [LEVEL] message  e.g. "[ERROR] Connection timeout"
_LOG_LINE_PATTERN = re.compile(r'^\[([^\]]+)\]\s+(.+)$')


def parse_log_line(line: str) -> tuple[str, str]:
    """
    Parse a single log line into (level, message). Defaults to INFO.

    Args:
        line (str): The raw log line to parse.

    Returns:
        tuple[str, str]: A tuple containing the log level and the log message.
    """
    match = _LOG_LINE_PATTERN.match(line.strip())
    if match:
        return match.group(1).upper(), match.group(2)
    return 'INFO', line.strip()


def parse_and_save_log_file(raw_bytes: bytes, filename: str = None) -> str:
    """
    Parse raw log bytes, persist entries to the database.
    Returns the generated batch_id.

    Args:
        raw_bytes (bytes): The raw bytes of the uploaded log file.
        filename (str, optional): The name of the uploaded file. Defaults to None.

    Returns:
        str: The generated batch ID for the parsed logs.

    Raises:
        ValueError: If the file encoding is invalid or contains no parseable lines.
    """
    batch_id = str(uuid.uuid4())
    log_entries = []

    try:
        content = raw_bytes.decode('utf-8')
    except UnicodeDecodeError:
        raise ValueError("File encoding is not valid UTF-8. Please upload a UTF-8 encoded text file.")

    lines = content.splitlines()

    for line in lines:
        if not line.strip():
            continue

        level, message = parse_log_line(line)

        log_entries.append(LogEntry(
            batch_id=batch_id,
            level=level,
            message=message,
            source=filename
        ))

    if not log_entries:
        raise ValueError("The uploaded file contained no parseable log lines.")

    db.session.add_all(log_entries)
    db.session.commit()

    # Embed log entries into ChromaDB for chat retrieval.
    # Failure is non-fatal — upload still succeeds, but chat won't have context.
    try:
        from app.services.embedding_service import embed_batch
        embed_batch(batch_id)
    except Exception as exc:
        import logging
        import traceback
        logging.getLogger(__name__).warning(
            "Embedding failed for batch %s — chat context unavailable.\n%s",
            batch_id,
            traceback.format_exc(),
        )

    return batch_id
