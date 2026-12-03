import datetime
from app import db


class ChatMessage(db.Model):
    """
    Model representing a single chat message for a log batch.

    Attributes:
        id (int): Primary key for the chat message.
        batch_id (str): The ID of the associated log batch.
        role (str): The role of the message sender ("user" or "assistant").
        content (str): The textual content of the message.
        created_at (datetime.datetime): The timestamp when the message was created.
    """
    __tablename__ = "chat_messages"

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.String(50), nullable=False, index=True)
    role = db.Column(db.String(10), nullable=False)   # "user" | "assistant"
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.datetime.now(datetime.UTC)
    )

    def __repr__(self) -> str:
        """
        String representation of the ChatMessage.

        Returns:
            str: A string showing the batch ID and the role of the message sender.
        """
        return f"<ChatMessage {self.batch_id} [{self.role}]>"
