# -*- coding: utf-8 -*-
"""Маршрути новин"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, News, User

news_bp = Blueprint('news', __name__)

@news_bp.route('/', methods=['GET'])
def get_all_news():
    """Отримати всі новини (доступно всім)"""
    news_list = News.query.order_by(News.created_at.desc()).all()
    return jsonify([news.to_dict() for news in news_list]), 200


@news_bp.route('/<int:news_id>', methods=['GET'])
def get_news(news_id):
    """Отримати конкретну новину"""
    news = News.query.get(news_id)

    if not news:
        return jsonify({'error': 'Новину не знайдено'}), 404

    return jsonify(news.to_dict()), 200


@news_bp.route('/', methods=['POST'])
@login_required
def create_news():
    """Створити новину (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()

    if not data:
        return jsonify({'error': 'Не надано даних'}), 400

    if not data.get('title') or not data.get('content'):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    # Валідація на порожні рядки
    if not data['title'].strip():
        return jsonify({'error': 'Заголовок не може бути порожнім'}), 400
    if not data['content'].strip():
        return jsonify({'error': 'Контент не може бути порожнім'}), 400

    news = News(
        title=data['title'].strip(),
        content=data['content'].strip(),
        image_url=data.get('image_url', '').strip() if data.get('image_url') else None,
        author_id=current_user.id
    )

    db.session.add(news)
    db.session.commit()

    return jsonify({
        'message': 'Новину успішно створено',
        'news': news.to_dict()
    }), 201


@news_bp.route('/<int:news_id>', methods=['PUT'])
@login_required
def update_news(news_id):
    """Оновити новину (тільки менеджер)"""
    print(f"[DEBUG] Update news {news_id} request received")
    print(f"[DEBUG] User ID: {current_user.id}")
    print(f"[DEBUG] User found: {current_user.username}")

    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    news = News.query.get(news_id)

    if not news:
        return jsonify({'error': 'Новину не знайдено'}), 404

    data = request.get_json()

    if not data:
        return jsonify({'error': 'Не надано даних для оновлення'}), 400

    # Валідація обов'язкових полів
    if 'title' in data and not data['title']:
        return jsonify({'error': 'Заголовок не може бути порожнім'}), 400
    if 'content' in data and not data['content']:
        return jsonify({'error': 'Контент не може бути порожнім'}), 400

    if 'title' in data:
        news.title = data['title']
    if 'content' in data:
        news.content = data['content']
    if 'image_url' in data:
        news.image_url = data['image_url']

    db.session.commit()

    return jsonify({
        'message': 'Новину успішно оновлено',
        'news': news.to_dict()
    }), 200


@news_bp.route('/<int:news_id>', methods=['DELETE'])
@login_required
def delete_news(news_id):
    """Видалити новину (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    news = News.query.get(news_id)

    if not news:
        return jsonify({'error': 'Новину не знайдено'}), 404

    db.session.delete(news)
    db.session.commit()

    return jsonify({'message': 'Новину успішно видалено'}), 200
