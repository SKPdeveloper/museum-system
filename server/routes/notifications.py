# -*- coding: utf-8 -*-
"""Роути для сповіщень"""

from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from models import db, Notification

notifications_bp = Blueprint('notifications', __name__)


@notifications_bp.route('', methods=['GET'])
@login_required
def get_notifications():
    """Отримати сповіщення користувача"""
    user_id = current_user.id

    notifications = Notification.query.filter_by(user_id=user_id)\
        .order_by(Notification.created_at.desc())\
        .limit(50)\
        .all()

    unread_count = Notification.query.filter_by(
        user_id=user_id,
        is_read=False
    ).count()

    return jsonify({
        'notifications': [n.to_dict() for n in notifications],
        'unread_count': unread_count
    })


@notifications_bp.route('/unread-count', methods=['GET'])
@login_required
def get_unread_count():
    """Отримати кількість непрочитаних сповіщень"""
    user_id = current_user.id

    count = Notification.query.filter_by(
        user_id=user_id,
        is_read=False
    ).count()

    return jsonify({'count': count})


@notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@login_required
def mark_as_read(notification_id):
    """Позначити сповіщення як прочитане"""
    user_id = current_user.id

    notification = Notification.query.filter_by(
        id=notification_id,
        user_id=user_id
    ).first()

    if not notification:
        return jsonify({'error': 'Сповіщення не знайдено'}), 404

    notification.is_read = True
    db.session.commit()

    return jsonify({
        'success': True,
        'notification': notification.to_dict()
    })


@notifications_bp.route('/read-all', methods=['PUT'])
@login_required
def mark_all_as_read():
    """Позначити всі сповіщення як прочитані"""
    user_id = current_user.id

    Notification.query.filter_by(
        user_id=user_id,
        is_read=False
    ).update({'is_read': True})

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Всі сповіщення прочитані'
    })


@notifications_bp.route('/<int:notification_id>', methods=['DELETE'])
@login_required
def delete_notification(notification_id):
    """Видалити сповіщення"""
    user_id = current_user.id

    notification = Notification.query.filter_by(
        id=notification_id,
        user_id=user_id
    ).first()

    if not notification:
        return jsonify({'error': 'Сповіщення не знайдено'}), 404

    db.session.delete(notification)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Сповіщення видалено'
    })


def create_notification(user_id: int, type: str, title: str, message: str, link: str = None):
    """Створити нове сповіщення (хелпер для інших модулів)"""
    notification = Notification(
        user_id=user_id,
        type=type,
        title=title,
        message=message,
        link=link
    )
    db.session.add(notification)
    db.session.commit()
    return notification
