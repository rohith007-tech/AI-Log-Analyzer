"""
Database model for log batches.
"""

from app import db
import datetime

class Batch(db.Model):
    """
    Model representing a batch of uploaded logs.

    Attributes:
        id (str): Primary key, the batch ID.
        user_id (int): ID of the user who uploaded the batch.
        filename (str): Original filename of the uploaded log.
        created_at (datetime.datetime): Upload timestamp.
    """
    __tablename__ = 'batches'

    id = db.Column(db.String(50), primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    filename = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.datetime.now(datetime.UTC))

    def __repr__(self):
        return f"<Batch {self.id} User {self.user_id}>"
