"""
Marshmallow schema for serializing ChatMessage objects.
"""

from marshmallow import Schema, fields


class ChatMessageSchema(Schema):
    """
    Schema for ChatMessage model serialization.
    """
    id = fields.Int(dump_only=True)
    batch_id = fields.Str(dump_only=True)
    role = fields.Str(dump_only=True)
    content = fields.Str(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
