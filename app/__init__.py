"""
Application factory and Celery initialization module.

This module provides the core initialization for the Flask application
and the Celery worker.
"""

from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from celery import Celery
from flask_jwt_extended import JWTManager
from .config import Config

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()

# Module-level Celery instance — configured later via init_celery().
# Services import this directly to avoid circular imports.
celery_app = Celery(__name__)


def init_celery(app: Flask, celery: Celery) -> None:
    """
    Bind Flask config to the Celery instance and push app context on task calls.

    Args:
        app (Flask): The initialized Flask application instance.
        celery (Celery): The Celery instance to configure.
    """
    celery.conf.broker_url = app.config['CELERY_BROKER_URL']
    celery.conf.result_backend = app.config['CELERY_RESULT_BACKEND']

    class ContextTask(celery.Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)

    celery.Task = ContextTask


def create_app() -> Flask:
    """
    Create and configure the Flask application.

    Returns:
        Flask: The configured Flask application instance.
    """
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    app.config.from_object(Config)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    init_celery(app, celery_app)

    # Register Blocklist callback
    from .models.user import TokenBlocklist
    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload: dict) -> bool:
        jti = jwt_payload["jti"]
        token = db.session.query(TokenBlocklist.id).filter_by(jti=jti).scalar()
        return token is not None

    # Register Blueprints
    from .routes.logs import logs_bp
    from .routes.analysis import analysis_bp
    from .routes.chat import chat_bp
    from .routes.auth import auth_bp

    app.register_blueprint(auth_bp, url_prefix='/api/v1/auth')
    app.register_blueprint(logs_bp, url_prefix='/api/v1/logs')
    app.register_blueprint(analysis_bp, url_prefix='/api/v1/analysis')
    app.register_blueprint(chat_bp, url_prefix='/api/v1/chat')

    return app
