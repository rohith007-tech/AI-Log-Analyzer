"""
Configuration settings for the Flask application.

This module loads environment variables and sets up the configuration
class used by the application factory.
"""

import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """
    Base configuration class.

    Attributes:
        SQLALCHEMY_DATABASE_URI (str): The database URI.
        SQLALCHEMY_TRACK_MODIFICATIONS (bool): Disable modification tracking.
        CELERY_BROKER_URL (str): The broker URL for Celery.
        CELERY_RESULT_BACKEND (str): The result backend URL for Celery.
        GEMINI_API_KEY (str): API key for Google Gemini.
        CHROMA_PERSIST_DIR (str): Directory for ChromaDB persistence.
    """
    # Use SQLite by default, placeholder for PostgreSQL
    # e.g., postgresql://user:password@localhost/dbname
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'sqlite:///app.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Celery configuration
    CELERY_BROKER_URL = os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0')
    CELERY_RESULT_BACKEND = os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')

    # Gemini configuration — no fallback; fail fast if missing
    GEMINI_API_KEY = os.environ['GEMINI_API_KEY']

    # ChromaDB persistence directory — stored inside Flask instance folder
    CHROMA_PERSIST_DIR = os.getenv('CHROMA_PERSIST_DIR', './instance/chroma_db')

    # JWT configuration
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'super-secret-key-change-in-production')
    JWT_BLOCKLIST_TOKEN_CHECKS = ['access']
    JWT_BLOCKLIST_ENABLED = True

