# -*- coding: utf-8 -*-
"""Маршрути звітів"""

from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from models import db, User, Ticket, Review, News, Excursion
from sqlalchemy import func

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/summary', methods=['GET'])
@login_required
def get_summary_report():
    """Отримати загальний звіт (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    # Загальна статистика
    total_users = User.query.filter_by(role='client').count()
    total_tickets = Ticket.query.filter_by(status='active').count()
    total_reviews = Review.query.count()
    total_excursions = Excursion.query.count()
    total_news = News.query.count()

    # Загальний дохід
    total_revenue = db.session.query(func.sum(Ticket.total_price)).filter_by(status='active').scalar() or 0

    # Середній рейтинг
    avg_rating = db.session.query(func.avg(Review.rating)).scalar() or 0

    # Популярні екскурсії
    popular_excursions = db.session.query(
        Excursion.id,
        Excursion.title,
        func.count(Ticket.id).label('ticket_count'),
        func.sum(Ticket.total_price).label('revenue')
    ).join(Ticket).filter(Ticket.status == 'active').group_by(Excursion.id).order_by(func.count(Ticket.id).desc()).limit(5).all()

    popular_excursions_data = [
        {
            'id': exc[0],
            'title': exc[1],
            'tickets_sold': exc[2],
            'revenue': float(exc[3] or 0)
        }
        for exc in popular_excursions
    ]

    return jsonify({
        'total_users': total_users,
        'total_tickets': total_tickets,
        'total_reviews': total_reviews,
        'total_excursions': total_excursions,
        'total_news': total_news,
        'total_revenue': float(total_revenue),
        'average_rating': round(float(avg_rating), 2),
        'popular_excursions': popular_excursions_data
    }), 200


@reports_bp.route('/tickets', methods=['GET'])
@login_required
def get_tickets_report():
    """Отримати звіт по квитках (тільки менеджер)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    tickets = Ticket.query.all()
    active_tickets = [t for t in tickets if t.status == 'active']
    cancelled_tickets = [t for t in tickets if t.status == 'cancelled']

    # Calculate totals
    total_revenue = sum(t.total_price for t in active_tickets)
    total_participants = sum(t.people_count for t in active_tickets)

    # Prepare detailed ticket data
    tickets_data = []
    for ticket in tickets:
        tickets_data.append({
            'id': ticket.id,
            'purchase_date': ticket.created_at.isoformat(),
            'client_username': ticket.customer.username,
            'excursion_name': ticket.excursion.title,
            'excursion_date': ticket.visit_date.isoformat(),
            'participants_count': ticket.people_count,
            'total_price': ticket.total_price,
            'status': ticket.status
        })

    # Calculate excursion stats
    excursion_stats = {}
    for ticket in active_tickets:
        exc_name = ticket.excursion.title
        if exc_name not in excursion_stats:
            excursion_stats[exc_name] = {
                'excursion_name': exc_name,
                'tickets_sold': 0,
                'total_participants': 0,
                'revenue': 0
            }
        excursion_stats[exc_name]['tickets_sold'] += 1
        excursion_stats[exc_name]['total_participants'] += ticket.people_count
        excursion_stats[exc_name]['revenue'] += ticket.total_price

    return jsonify({
        'total_tickets': len(tickets),
        'active_tickets': len(active_tickets),
        'cancelled_tickets': len(cancelled_tickets),
        'total_revenue': float(total_revenue),
        'total_participants': total_participants,
        'excursion_stats': list(excursion_stats.values()),
        'tickets': tickets_data
    }), 200
