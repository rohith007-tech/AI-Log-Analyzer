"""
Database model for users.
"""

from app import db
import datetime

class TokenBlocklist(db.Model):
    """
    Model for revoked JWT tokens (logout).
    """
    __tablename__ = 'token_blocklist'
    
    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), nullable=False, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.datetime.now(datetime.UTC))

class User(db.Model):
    """
    Model representing an application user.

    Attributes:
        id (int): Primary key.
        email (str): Unique email address.
        name (str): Full name of the user.
        password_hash (str): Hashed password.
        created_at (datetime.datetime): User creation time.
    """
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.datetime.now(datetime.UTC))

    def __repr__(self):
        return f"<User {self.email}>"
