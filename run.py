from app import create_app, db, celery_app
import app.models  # noqa: F401 — ensures all models are registered with SQLAlchemy

app = create_app()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
