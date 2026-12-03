"""
API routes for the chat interface over log embeddings.
"""

import json

from flask import Blueprint, Response, jsonify, request, stream_with_context

from app.models.chat_message import ChatMessage
from app.models.log_entry import LogEntry
from app.schemas.chat_schema import ChatMessageSchema
from app.services.chat_service import stream_chat_response
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.batch import Batch

chat_bp = Blueprint("chat", __name__)
chat_schema = ChatMessageSchema(many=True)


@chat_bp.route("/<batch_id>", methods=["POST"])
@jwt_required()
def chat(batch_id: str):
    """
    Handle a chat message and stream the AI response.

    POST /api/v1/chat/<batch_id>
    Body: { "message": "..." }
    Returns: SSE stream (text/event-stream)

    Each SSE event looks like:
      data: {"token": "hello"}\n\n
    A final event signals completion:
      data: {"done": true}\n\n

    Args:
        batch_id (str): The ID of the log batch being queried.

    Returns:
        flask.Response | tuple: A streamed Response object for SSE,
            or a JSON error tuple.
    """
    # Validate batch exists and belongs to user
    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({"error": f"No log batch found or access denied for id '{batch_id}'"}), 404

    body = request.get_json(silent=True) or {}
    question = (body.get("message") or "").strip()
    if not question:
        return jsonify({"error": "message is required"}), 400

    def sse_generator():
        try:
            for token in stream_chat_response(batch_id, question):
                payload = json.dumps({"token": token})
                yield f"data: {payload}\n\n"
        except Exception as exc:
            error_payload = json.dumps({"error": str(exc)})
            yield f"data: {error_payload}\n\n"
        finally:
            yield f"data: {json.dumps({'done': True})}\n\n"

    return Response(
        stream_with_context(sse_generator()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # disable nginx buffering if proxied
        },
    )


@chat_bp.route("/<batch_id>/history", methods=["GET"])
@jwt_required()
def get_history(batch_id: str):
    """
    Retrieve the full chat history for a log batch.

    GET /api/v1/chat/<batch_id>/history

    Args:
        batch_id (str): The ID of the log batch.

    Returns:
        tuple: A JSON response containing the chat messages,
            along with the HTTP status code.
    """
    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({"error": "Access denied"}), 403

    messages = (
        ChatMessage.query.filter_by(batch_id=batch_id)
        .order_by(ChatMessage.id.asc())
        .all()
    )
    return jsonify({"messages": chat_schema.dump(messages)}), 200


@chat_bp.route("/<batch_id>/ready", methods=["GET"])
@jwt_required()
def is_ready(batch_id: str):
    """
    Check if log embeddings exist in ChromaDB for a batch.

    GET /api/v1/chat/<batch_id>/ready

    Args:
        batch_id (str): The ID of the log batch.

    Returns:
        tuple: A JSON response indicating readiness status and chunk count,
            along with the HTTP status code.
    """
    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({"error": "Access denied"}), 403

    from app.services.vector_store import get_chroma_client
    chroma = get_chroma_client()
    try:
        collection = chroma.get_collection(name=batch_id)
        count = collection.count()
        return jsonify({"ready": count > 0, "chunks": count}), 200
    except Exception:
        return jsonify({"ready": False, "chunks": 0}), 200
