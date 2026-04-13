# -*- coding: utf-8 -*-
"""Маршрути екскурсій"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Excursion, User

excursions_bp = Blueprint('excursions', __name__)

@excursions_bp.route('/', methods=['GET'])
def get_all_excursions():
    """Отримати всі екскурсії (доступно всім)"""
    excursions = Excursion.query.order_by(Excursion.created_at.desc()).all()
    return jsonify([excursion.to_dict() for excursion in excursions]), 200


@excursions_bp.route('/<int:excursion_id>', methods=['GET'])
def get_excursion(excursion_id):
    """Отримати конкретну екскурсію"""
    excursion = Excursion.query.get(excursion_id)

    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    return jsonify(excursion.to_dict()), 200


@excursions_bp.route('/', methods=['POST'])
@login_required
def create_excursion():
    """Створити екскурсію (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()
    print(f"[CREATE EXCURSION] Received data: {data}")

    required_fields = ['title', 'description', 'duration', 'price', 'max_people']
    if not data:
        print("[CREATE EXCURSION] Error: No data provided")
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    missing_fields = [field for field in required_fields if field not in data]
    if missing_fields:
        print(f"[CREATE EXCURSION] Error: Missing fields: {missing_fields}")
        return jsonify({'error': f'Відсутні поля: {", ".join(missing_fields)}'}), 400

    excursion = Excursion(
        title=data['title'],
        description=data['description'],
        duration=data['duration'],
        price=data['price'],
        max_people=data['max_people'],
        image_url=data.get('image_url')
    )

    db.session.add(excursion)
    db.session.commit()

    return jsonify({
        'message': 'Екскурсію успішно створено',
        'excursion': excursion.to_dict()
    }), 201


@excursions_bp.route('/<int:excursion_id>', methods=['PUT'])
@login_required
def update_excursion(excursion_id):
    """Оновити екскурсію (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    excursion = Excursion.query.get(excursion_id)

    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    data = request.get_json()

    if data.get('title'):
        excursion.title = data['title']
    if data.get('description'):
        excursion.description = data['description']
    if data.get('duration'):
        excursion.duration = data['duration']
    if data.get('price'):
        excursion.price = data['price']
    if data.get('max_people'):
        excursion.max_people = data['max_people']
    if 'image_url' in data:
        excursion.image_url = data['image_url']

    db.session.commit()

    return jsonify({
        'message': 'Екскурсію успішно оновлено',
        'excursion': excursion.to_dict()
    }), 200


@excursions_bp.route('/<int:excursion_id>', methods=['DELETE'])
@login_required
def delete_excursion(excursion_id):
    """Видалити екскурсію (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    excursion = Excursion.query.get(excursion_id)

    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    db.session.delete(excursion)
    db.session.commit()

    return jsonify({'message': 'Екскурсію успішно видалено'}), 200
