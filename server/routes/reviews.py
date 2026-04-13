# -*- coding: utf-8 -*-
"""Маршрути відгуків"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Review, User

reviews_bp = Blueprint('reviews', __name__)

@reviews_bp.route('/', methods=['GET'])
def get_all_reviews():
    """Отримати всі відгуки (доступно всім)"""
    reviews = Review.query.order_by(Review.created_at.desc()).all()
    return jsonify([review.to_dict() for review in reviews]), 200


@reviews_bp.route('/', methods=['POST'])
@login_required
def create_review():
    """Створити відгук (тільки клієнт)"""
    if not current_user or current_user.role != 'client':
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()

    if not data or not data.get('content') or not data.get('rating'):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    rating = data['rating']
    if not isinstance(rating, int) or rating < 1 or rating > 5:
        return jsonify({'error': 'Оцінка має бути від 1 до 5'}), 400

    review = Review(
        content=data['content'],
        rating=rating,
        user_id=current_user.id
    )

    db.session.add(review)
    db.session.commit()

    return jsonify({
        'message': 'Відгук успішно створено',
        'review': review.to_dict()
    }), 201


@reviews_bp.route('/<int:review_id>', methods=['DELETE'])
@login_required
def delete_review(review_id):
    """Видалити відгук (автор або менеджер)"""
    if not current_user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    review = Review.query.get(review_id)

    if not review:
        return jsonify({'error': 'Відгук не знайдено'}), 404

    # Тільки автор або менеджер можуть видалити відгук
    if review.user_id != current_user.id and current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    db.session.delete(review)
    db.session.commit()

    return jsonify({'message': 'Відгук успішно видалено'}), 200
