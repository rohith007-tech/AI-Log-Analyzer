"""
API routes for uploading and retrieving log files.
"""

from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from app.services.log_parser import parse_and_save_log_file
from app.models.log_entry import LogEntry
from app.models.batch import Batch
from app.schemas.log_schema import LogEntrySchema
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db

logs_bp = Blueprint('logs', __name__)
log_schema = LogEntrySchema(many=True)

ALLOWED_EXTENSIONS = {'log', 'txt', 'csv'}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def _allowed_file(filename: str) -> bool:
    """
    Check if the filename has an allowed extension.

    Args:
        filename (str): The name of the file to check.

    Returns:
        bool: True if the file has an allowed extension, False otherwise.
    """
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@logs_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_logs():
    """
    Upload and parse a log file.

    Returns:
        tuple: A JSON response with the generated batch ID,
            or an error message, along with the HTTP status code.
    """
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in the request'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not _allowed_file(file.filename): # type: ignore
        return jsonify({'error': 'File type not allowed. Accepted: .log, .txt, .csv'}), 400

    # Read into memory to enforce size limit
    raw = file.read()
    if len(raw) > MAX_FILE_SIZE_BYTES:
        return jsonify({'error': f'File too large. Maximum size is {MAX_FILE_SIZE_BYTES // (1024*1024)} MB'}), 413

    safe_name = secure_filename(file.filename) # type: ignore

    try:
        user_id = get_jwt_identity()
        batch_id = parse_and_save_log_file(raw, safe_name)
        
        # Save batch info
        batch = Batch(id=batch_id, user_id=user_id, filename=safe_name)
        db.session.add(batch)
        db.session.commit()

        return jsonify({'batch_id': batch_id, 'message': 'File processed successfully'}), 201
    except ValueError as ve:
        return jsonify({'error': str(ve)}), 400
    except Exception:
        return jsonify({'error': 'An internal error occurred while processing the file'}), 500


@logs_bp.route('/<batch_id>', methods=['GET'])
@jwt_required()
def get_logs(batch_id):
    """
    Retrieve parsed logs for a batch.

    Args:
        batch_id (str): The ID of the log batch.

    Returns:
        tuple: A JSON response containing the logs,
            or an error message, along with the HTTP status code.
    """
    user_id = get_jwt_identity()
    batch = Batch.query.filter_by(id=batch_id, user_id=user_id).first()
    if not batch:
        return jsonify({'error': 'Log batch not found or access denied'}), 404

    logs = LogEntry.query.filter_by(batch_id=batch_id).all()
    if not logs:
        return jsonify({'error': 'Log entries not found'}), 404

    return jsonify({'batch_id': batch_id, 'logs': log_schema.dump(logs)}), 200

@logs_bp.route('/history', methods=['GET'])
@jwt_required()
def user_history():
    """
    Retrieve all log batches and their analysis status for the current user.

    Returns:
        tuple: A JSON response containing the list of batches.
    """
    user_id = get_jwt_identity()
    batches = Batch.query.filter_by(user_id=user_id).order_by(Batch.created_at.desc()).all()
    
    result = []
    for b in batches:
        result.append({
            'batch_id': b.id,
            'filename': b.filename,
            'created_at': b.created_at.isoformat()
        })
        
    return jsonify({'history': result}), 200

