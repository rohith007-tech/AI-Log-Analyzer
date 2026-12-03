"""
Database model for storing AI analysis results.
"""

from app import db
import datetime

class AnalysisResult(db.Model):
    """
    Model representing the result of an AI analysis on a log batch.

    Attributes:
        id (str): The unique task ID.
        batch_id (str): The ID of the associated log batch.
        status (str): The current status of the analysis ('PENDING', 'SUCCESS', 'FAILURE').
        created_at (datetime.datetime): The timestamp when the analysis was requested.
        completed_at (datetime.datetime): The timestamp when the analysis finished.
        findings (str): The general findings from the analysis.
        anomalies (str): Extracted anomalies.
        solution (str): Suggested actionable fix.
        error_message (str): Error message if the analysis failed.
    """
    __tablename__ = 'analysis_results'

    id = db.Column(db.String(50), primary_key=True)  # task ID
    batch_id = db.Column(db.String(50), nullable=False, index=True)
    status = db.Column(db.String(20), default='PENDING') # PENDING, SUCCESS, FAILURE
    created_at = db.Column(db.DateTime, default=lambda: datetime.datetime.now(datetime.UTC))
    completed_at = db.Column(db.DateTime, nullable=True)
    findings = db.Column(db.Text, nullable=True)
    anomalies = db.Column(db.Text, nullable=True)
    solution = db.Column(db.Text, nullable=True)
    error_message = db.Column(db.Text, nullable=True)

    def __repr__(self):
        """
        String representation of the AnalysisResult.

        Returns:
            str: A string showing the analysis result ID and status.
        """
        return f"<AnalysisResult {self.id} - {self.status}>"
