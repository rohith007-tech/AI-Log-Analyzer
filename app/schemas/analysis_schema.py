"""
Marshmallow schema for serializing AnalysisResult objects.
"""

from marshmallow import Schema, fields

class AnalysisResultSchema(Schema):
    """
    Schema for AnalysisResult model serialization.
    """
    id = fields.Str(dump_only=True)
    batch_id = fields.Str(required=True)
    status = fields.Str(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    completed_at = fields.DateTime(dump_only=True, allow_none=True)
    findings = fields.Str(allow_none=True)
    anomalies = fields.Str(allow_none=True)
    solution = fields.Str(allow_none=True)
    error_message = fields.Str(allow_none=True)
