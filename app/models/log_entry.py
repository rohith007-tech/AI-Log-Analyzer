"""
Database model for storing parsed log entries.
"""

from app import db
import datetime

class LogEntry(db.Model):
    """
    Model representing a single parsed log entry.

    Attributes:
        id (int): Primary key for the log entry.
        batch_id (str): The ID of the batch this log belongs to.
        timestamp (datetime.datetime): The time the log entry was processed.
        level (str): The log level (e.g., INFO, ERROR, WARN).
        message (str): The main content of the log entry.
        source (str): The source file or origin of the log.
    """
    __tablename__ = 'log_entries'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.String(50), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=lambda: datetime.datetime.now(datetime.UTC))
    level = db.Column(db.String(20), nullable=True)
    message = db.Column(db.Text, nullable=False)
    source = db.Column(db.String(100), nullable=True)

    def __repr__(self):
        """
        String representation of the LogEntry.

        Returns:
            str: A string showing the batch ID and log level.
        """
        return f"<LogEntry {self.batch_id} - {self.level}>"
