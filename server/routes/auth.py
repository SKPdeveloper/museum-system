# -*- coding: utf-8 -*-
"""Маршрути аутентифікації"""

from flask import Blueprint, request, jsonify
from flask_login import login_user, logout_user, login_required, current_user
from models import db, User

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    """Реєстрація нового користувача

    Rate limit: 3 запити на хвилину (застосовується через shared_limiter)
    """
    data = request.get_json()

    if not data or not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Користувач з таким іменем вже існує'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Користувач з таким email вже існує'}), 400

    # БЕЗПЕКА: Роль завжди 'client' при реєстрації через API
    # Менеджерів створювати тільки через CLI або адмін-панель
    role = 'client'

    user = User(
        username=data['username'],
        email=data['email'],
        role=role
    )
    user.set_password(data['password'])

    db.session.add(user)
    db.session.commit()

    # Remember user session
    login_user(user, remember=True)

    return jsonify({
        'message': 'Користувача успішно зареєстровано',
        'user': user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """Вхід користувача

    Rate limit: 5 запитів на хвилину (застосовується через shared_limiter)
    """
    data = request.get_json()

    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    user = User.query.filter_by(username=data['username']).first()

    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Невірне ім\'я користувача або пароль'}), 401

    # Remember user session
    login_user(user, remember=True)

    return jsonify({
        'message': 'Вхід виконано успішно',
        'user': user.to_dict()
    }), 200


@auth_bp.route('/logout', methods=['POST'])
@login_required
def logout():
    """Вихід користувача"""
    logout_user()
    return jsonify({'message': 'Вихід виконано успішно'}), 200


@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    """Отримати поточного користувача"""
    if current_user.is_authenticated:
        return jsonify(current_user.to_dict()), 200
    else:
        return jsonify({'error': 'Не авторизовано'}), 401
