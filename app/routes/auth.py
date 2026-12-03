"""
API routes for user authentication.
"""

from flask import Blueprint, request, jsonify
import os
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
from app import db
from app.models.user import User, TokenBlocklist

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or not data.get('password') or not data.get('email') or not data.get('name'):
        return jsonify({'error': 'Email, name, and password are required'}), 400

    password = data.get('password')
    email = data.get('email')
    name = data.get('name')

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 409

    user = User(
        email=email, # type: ignore
        name=name, # type: ignore
        password_hash=generate_password_hash(password) # type: ignore
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({'message': 'User registered successfully'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password are required'}), 400

    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid email or password'}), 401

    access_token = create_access_token(identity=str(user.id))
    return jsonify({'access_token': access_token, 'email': user.email, 'name': user.name}), 200
@auth_bp.route('/google', methods=['POST'])
def google_login():
    data = request.get_json()

    if not data or not data.get('credential'):
        return jsonify({'error': 'Google credential is required'}), 400

    try:
        idinfo = id_token.verify_oauth2_token(
            data['credential'],
            google_requests.Request(),
            os.environ.get('GOOGLE_CLIENT_ID')
        )

        email = idinfo.get('email')
        name = idinfo.get('name')

        if not email or not idinfo.get('email_verified'):
            return jsonify({'error': 'Google email is not verified'}), 401

        user = User.query.filter_by(email=email).first()

        if not user:
            user = User(
                email=email,
                name=name or email.split('@')[0],
                password_hash=generate_password_hash(os.urandom(32).hex())
            )
            db.session.add(user)
            db.session.commit()

        access_token = create_access_token(identity=str(user.id))

        return jsonify({
            'access_token': access_token,
            'email': user.email,
            'name': user.name
        }), 200

    except ValueError:
        return jsonify({'error': 'Invalid Google credential'}), 401

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'id': user.id, 'email': user.email, 'name': user.name}), 200

@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    jti = get_jwt()["jti"]
    db.session.add(TokenBlocklist(jti=jti)) # type: ignore
    db.session.commit()
    return jsonify({'message': 'Successfully logged out'}), 200
