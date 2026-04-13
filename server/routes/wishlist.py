# -*- coding: utf-8 -*-
"""Роути для обраного (wishlist)"""

from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from models import db, Wishlist, Excursion

wishlist_bp = Blueprint('wishlist', __name__)


@wishlist_bp.route('', methods=['GET'])
@login_required
def get_wishlist():
    """Отримати список обраного користувача"""
    items = Wishlist.query.filter_by(user_id=current_user.id)\
        .order_by(Wishlist.created_at.desc())\
        .all()

    return jsonify({
        'items': [item.to_dict() for item in items],
        'count': len(items)
    })


@wishlist_bp.route('/<int:excursion_id>', methods=['POST'])
@login_required
def add_to_wishlist(excursion_id):
    """Додати екскурсію до обраного"""
    # Перевіряємо чи існує екскурсія
    excursion = Excursion.query.get(excursion_id)
    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    # Перевіряємо чи вже є в обраному
    existing = Wishlist.query.filter_by(
        user_id=current_user.id,
        excursion_id=excursion_id
    ).first()

    if existing:
        return jsonify({'error': 'Екскурсія вже в обраному'}), 400

    wishlist_item = Wishlist(
        user_id=current_user.id,
        excursion_id=excursion_id
    )
    db.session.add(wishlist_item)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Додано до обраного',
        'item': wishlist_item.to_dict()
    }), 201


@wishlist_bp.route('/<int:excursion_id>', methods=['DELETE'])
@login_required
def remove_from_wishlist(excursion_id):
    """Видалити екскурсію з обраного"""
    item = Wishlist.query.filter_by(
        user_id=current_user.id,
        excursion_id=excursion_id
    ).first()

    if not item:
        return jsonify({'error': 'Екскурсію не знайдено в обраному'}), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Видалено з обраного'
    })


@wishlist_bp.route('/check/<int:excursion_id>', methods=['GET'])
@login_required
def check_in_wishlist(excursion_id):
    """Перевірити чи екскурсія в обраному"""
    exists = Wishlist.query.filter_by(
        user_id=current_user.id,
        excursion_id=excursion_id
    ).first() is not None

    return jsonify({'in_wishlist': exists})
