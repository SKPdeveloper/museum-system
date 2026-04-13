# -*- coding: utf-8 -*-
"""Маршрути квитків"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from datetime import datetime
from models import db, Ticket, Excursion, User

tickets_bp = Blueprint('tickets', __name__)

@tickets_bp.route('/', methods=['GET'])
@login_required
def get_user_tickets():
    """Отримати квитки користувача"""
    if not current_user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    if current_user.role == 'client':
        tickets = Ticket.query.filter_by(user_id=current_user.id).order_by(Ticket.created_at.desc()).all()
    elif current_user.role == 'manager':
        tickets = Ticket.query.order_by(Ticket.created_at.desc()).all()
    else:
        return jsonify({'error': 'Доступ заборонено'}), 403

    return jsonify([ticket.to_dict() for ticket in tickets]), 200


@tickets_bp.route('/', methods=['POST'])
@login_required
def create_ticket():
    """Купити квиток (тільки клієнт)"""
    if not current_user or current_user.role != 'client':
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()

    if not data or not all(k in data for k in ['excursion_id', 'people_count', 'visit_date']):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    excursion = Excursion.query.get(data['excursion_id'])

    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    people_count = data['people_count']
    if people_count < 1 or people_count > excursion.max_people:
        return jsonify({'error': f'Кількість людей має бути від 1 до {excursion.max_people}'}), 400

    try:
        visit_date = datetime.fromisoformat(data['visit_date'].replace('Z', '+00:00'))
    except:
        return jsonify({'error': 'Невірний формат дати'}), 400

    total_price = excursion.price * people_count

    ticket = Ticket(
        excursion_id=data['excursion_id'],
        user_id=current_user.id,
        people_count=people_count,
        total_price=total_price,
        visit_date=visit_date
    )

    db.session.add(ticket)
    db.session.commit()

    return jsonify({
        'message': 'Квиток успішно придбано',
        'ticket': ticket.to_dict()
    }), 201


@tickets_bp.route('/<int:ticket_id>/cancel', methods=['PUT'])
@login_required
def cancel_ticket(ticket_id):
    """Скасувати квиток"""
    if not current_user:
        return jsonify({'error': 'Користувача не знайдено'}), 404

    ticket = Ticket.query.get(ticket_id)

    if not ticket:
        return jsonify({'error': 'Квиток не знайдено'}), 404

    # Тільки власник або менеджер можуть скасувати квиток
    if ticket.user_id != current_user.id and current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    if ticket.status == 'cancelled':
        return jsonify({'error': 'Квиток вже скасовано'}), 400

    ticket.status = 'cancelled'
    db.session.commit()

    return jsonify({
        'message': 'Квиток успішно скасовано',
        'ticket': ticket.to_dict()
    }), 200
