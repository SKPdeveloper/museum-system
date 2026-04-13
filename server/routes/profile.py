# -*- coding: utf-8 -*-
"""Роути для профілю користувача"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, User, Ticket, Review
from sqlalchemy import func

profile_bp = Blueprint('profile', __name__)


@profile_bp.route('', methods=['GET'])
@login_required
def get_profile():
    """Отримати профіль поточного користувача"""
    user = current_user

    if not user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    # Статистика користувача
    tickets_count = Ticket.query.filter_by(user_id=user.id).count()
    reviews_count = Review.query.filter_by(user_id=user.id).count()

    # Кількість відвіданих екскурсій (унікальних)
    visited_excursions = db.session.query(
        func.count(func.distinct(Ticket.excursion_id))
    ).filter(Ticket.user_id == user.id).scalar() or 0

    return jsonify({
        'user': user.to_dict(),
        'stats': {
            'tickets_count': tickets_count,
            'reviews_count': reviews_count,
            'visited_excursions': visited_excursions
        }
    })


@profile_bp.route('', methods=['PUT'])
@login_required
def update_profile():
    """Оновити профіль користувача"""
    user = current_user

    if not user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    data = request.get_json()

    # Оновлюємо лише дозволені поля
    if 'username' in data:
        new_username = data['username'].strip()
        if len(new_username) < 3:
            return jsonify({'error': 'Ім\'я користувача занадто коротке'}), 400

        # Перевіряємо унікальність
        existing = User.query.filter(
            User.username == new_username,
            User.id != user.id
        ).first()
        if existing:
            return jsonify({'error': 'Це ім\'я вже зайнято'}), 400

        user.username = new_username

    if 'email' in data:
        new_email = data['email'].strip().lower()
        if '@' not in new_email:
            return jsonify({'error': 'Невірний формат email'}), 400

        existing = User.query.filter(
            User.email == new_email,
            User.id != user.id
        ).first()
        if existing:
            return jsonify({'error': 'Ця email адреса вже використовується'}), 400

        user.email = new_email

    db.session.commit()

    return jsonify({
        'success': True,
        'user': user.to_dict()
    })


@profile_bp.route('/password', methods=['PUT'])
@login_required
def change_password():
    """Змінити пароль користувача"""
    user = current_user

    if not user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    data = request.get_json()

    if 'current_password' not in data or 'new_password' not in data:
        return jsonify({'error': 'Потрібні поточний та новий паролі'}), 400

    if not user.check_password(data['current_password']):
        return jsonify({'error': 'Невірний поточний пароль'}), 400

    if len(data['new_password']) < 6:
        return jsonify({'error': 'Новий пароль занадто короткий (мін. 6 символів)'}), 400

    user.set_password(data['new_password'])
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Пароль успішно змінено'
    })


@profile_bp.route('/activity', methods=['GET'])
@login_required
def get_activity():
    """Отримати історію активності користувача"""
    # Останні квитки
    tickets = Ticket.query.filter_by(user_id=current_user.id)\
        .order_by(Ticket.created_at.desc())\
        .limit(10)\
        .all()

    # Останні відгуки
    reviews = Review.query.filter_by(user_id=current_user.id)\
        .order_by(Review.created_at.desc())\
        .limit(10)\
        .all()

    return jsonify({
        'tickets': [t.to_dict() for t in tickets],
        'reviews': [r.to_dict() for r in reviews]
    })
