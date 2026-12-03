"""
API routes for triggering and retrieving log analysis results.
"""

from flask import Blueprint, jsonify

from app import db
from app.models.analysis_result import AnalysisResult
from app.models.log_entry import LogEntry
from app.models.batch import Batch
from app.schemas.analysis_schema import AnalysisResultSchema
from app.services.ai_analyzer import run_ai_analysis
from flask_jwt_extended import jwt_required, get_jwt_identity


analysis_bp = Blueprint('analysis', __name__)
analysis_schema = AnalysisResultSchema()


@analysis_bp.route('/analyze/<batch_id>', methods=['POST'])
@jwt_required()
def trigger_analysis(batch_id: str):
    """
    Trigger an async AI analysis job for a given log batch.

    Args:
        batch_id (str): The unique ID of the log batch to analyze.

    Returns:
        tuple: A JSON response containing the analysis task ID and message,
            along with the HTTP status code.
    """
    # Guard: ensure the batch actually has logs before enqueuing a job
    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({'error': f"Log batch not found or access denied for id '{batch_id}'"}), 404

    batch_exists = LogEntry.query.filter_by(batch_id=batch_id).first()
    if not batch_exists:
        return jsonify({'error': f"No log batch found for id '{batch_id}'"}), 404

    task = run_ai_analysis.delay(batch_id) # type: ignore
    return jsonify({'analysis_id': task.id, 'message': 'Analysis started in background'}), 202


@analysis_bp.route('/<analysis_id>', methods=['GET'])
@jwt_required()
def get_analysis(analysis_id: str):
    """
    Retrieve the result of a previously triggered analysis job.

    Args:
        analysis_id (str): The unique ID of the analysis task.

    Returns:
        tuple: A JSON response containing the analysis result,
            along with the HTTP status code.
    """
    result = db.session.get(AnalysisResult, analysis_id)
    if not result:
        return jsonify({'error': f"Analysis result not found for id '{analysis_id}'"}), 404

    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=result.batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({'error': "Access denied"}), 403

    return jsonify(analysis_schema.dump(result)), 200
