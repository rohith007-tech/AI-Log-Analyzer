"""
Marshmallow schema for serializing LogEntry objects.
"""

from marshmallow import Schema, fields

class LogEntrySchema(Schema):
    """
    Schema for LogEntry model serialization.
    """
    id = fields.Int(dump_only=True)
    batch_id = fields.Str(required=True)
    timestamp = fields.DateTime(dump_only=True)
    level = fields.Str(allow_none=True)
    message = fields.Str(required=True)
    source = fields.Str(allow_none=True)
