# -*- coding: utf-8 -*-
"""
Адмін-панель: управління користувачами та розширені звіти
"""

from datetime import datetime, timedelta
from functools import wraps
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func, desc
from models import db, User, Ticket, Excursion, News, Review, Message

admin_bp = Blueprint('admin', __name__)


def admin_required(f):
    """Декоратор для перевiрки ролi адмiнiстратора"""
    @wraps(f)
    @login_required
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or current_user.role != 'admin':
            return jsonify({'error': 'Доступ заборонено. Потрiбнi права адмiнiстратора'}), 403
        return f(*args, **kwargs)
    return decorated_function


# ==================== УПРАВЛІННЯ КОРИСТУВАЧАМИ ====================

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Отримати всіх користувачів з фільтрацією"""
    role = request.args.get('role')
    search = request.args.get('search', '')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    query = User.query

    if role:
        query = query.filter(User.role == role)

    if search:
        query = query.filter(
            (User.username.ilike(f'%{search}%')) |
            (User.email.ilike(f'%{search}%'))
        )

    # Сортування: спочатку адміни, потім менеджери, потім клієнти
    role_order = func.case(
        (User.role == 'admin', 1),
        (User.role == 'manager', 2),
        (User.role == 'client', 3),
        else_=4
    )
    query = query.order_by(role_order, desc(User.created_at))

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    users_data = []
    for user in pagination.items:
        user_dict = user.to_dict()
        # Додаємо статистику
        user_dict['tickets_count'] = Ticket.query.filter_by(user_id=user.id).count()
        user_dict['reviews_count'] = Review.query.filter_by(user_id=user.id).count()
        user_dict['total_spent'] = db.session.query(func.sum(Ticket.total_price))\
            .filter(Ticket.user_id == user.id, Ticket.status != 'cancelled').scalar() or 0
        users_data.append(user_dict)

    return jsonify({
        'users': users_data,
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })


@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user_details(user_id):
    """Отримати детальну інформацію про користувача"""
    user = User.query.get_or_404(user_id)

    # Історія покупок
    tickets = Ticket.query.filter_by(user_id=user_id)\
        .order_by(desc(Ticket.created_at)).limit(10).all()

    # Відгуки
    reviews = Review.query.filter_by(user_id=user_id)\
        .order_by(desc(Review.created_at)).limit(5).all()

    # Статистика
    total_tickets = Ticket.query.filter_by(user_id=user_id).count()
    total_spent = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.user_id == user_id, Ticket.status != 'cancelled').scalar() or 0
    avg_rating = db.session.query(func.avg(Review.rating))\
        .filter(Review.user_id == user_id).scalar() or 0

    return jsonify({
        'user': user.to_dict(),
        'statistics': {
            'total_tickets': total_tickets,
            'total_spent': round(total_spent, 2),
            'reviews_count': len(reviews),
            'average_rating_given': round(avg_rating, 1)
        },
        'recent_tickets': [t.to_dict() for t in tickets],
        'recent_reviews': [r.to_dict() for r in reviews]
    })


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@admin_required
def change_user_role(user_id):
    """Змінити роль користувача"""
    user = User.query.get_or_404(user_id)
    data = request.get_json()

    new_role = data.get('role')
    if new_role not in ['client', 'manager', 'admin']:
        return jsonify({'error': 'Невірна роль'}), 400

    # Захист від зміни власної ролі
    current_user_id = current_user.id
    if user_id == current_user_id:
        return jsonify({'error': 'Не можна змінити власну роль'}), 400

    user.role = new_role
    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'Роль користувача {user.username} змінено на {new_role}',
        'user': user.to_dict()
    })


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Видалити користувача"""
    user = User.query.get_or_404(user_id)

    # Захист від самовидалення
    current_user_id = current_user.id
    if user_id == current_user_id:
        return jsonify({'error': 'Не можна видалити власний акаунт'}), 400

    # Захист від видалення інших адмінів
    if user.role == 'admin':
        return jsonify({'error': 'Не можна видалити іншого адміністратора'}), 400

    username = user.username
    db.session.delete(user)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'Користувача {username} видалено'
    })


@admin_bp.route('/users/<int:user_id>/block', methods=['PUT'])
@admin_required
def toggle_user_block(user_id):
    """Заблокувати/розблокувати користувача (змінити роль на guest)"""
    user = User.query.get_or_404(user_id)

    current_user_id = current_user.id
    if user_id == current_user_id:
        return jsonify({'error': 'Не можна заблокувати себе'}), 400

    if user.role == 'admin':
        return jsonify({'error': 'Не можна заблокувати адміністратора'}), 400

    data = request.get_json()
    blocked = data.get('blocked', True)

    if blocked:
        user.role = 'guest'
        message = f'Користувача {user.username} заблоковано'
    else:
        user.role = 'client'
        message = f'Користувача {user.username} розблоковано'

    db.session.commit()

    return jsonify({
        'success': True,
        'message': message,
        'user': user.to_dict()
    })


# ==================== ФІНАНСОВІ ЗВІТИ ====================

@admin_bp.route('/reports/financial', methods=['GET'])
@admin_required
def get_financial_report():
    """Детальний фінансовий звіт"""
    period = request.args.get('period', 'month')  # day, week, month, year, all

    # Визначаємо дату початку періоду
    now = datetime.utcnow()
    if period == 'day':
        start_date = now - timedelta(days=1)
    elif period == 'week':
        start_date = now - timedelta(weeks=1)
    elif period == 'month':
        start_date = now - timedelta(days=30)
    elif period == 'year':
        start_date = now - timedelta(days=365)
    else:
        start_date = datetime(2000, 1, 1)

    # Загальна статистика
    total_revenue = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.created_at >= start_date, Ticket.status != 'cancelled').scalar() or 0

    total_tickets = Ticket.query.filter(
        Ticket.created_at >= start_date,
        Ticket.status != 'cancelled'
    ).count()

    cancelled_tickets = Ticket.query.filter(
        Ticket.created_at >= start_date,
        Ticket.status == 'cancelled'
    ).count()

    avg_ticket_price = db.session.query(func.avg(Ticket.total_price))\
        .filter(Ticket.created_at >= start_date, Ticket.status != 'cancelled').scalar() or 0

    # Дохід по екскурсіях
    revenue_by_excursion = db.session.query(
        Excursion.title,
        Excursion.id,
        func.sum(Ticket.total_price).label('revenue'),
        func.count(Ticket.id).label('tickets_count'),
        func.sum(Ticket.people_count).label('visitors')
    ).join(Ticket).filter(
        Ticket.created_at >= start_date,
        Ticket.status != 'cancelled'
    ).group_by(Excursion.id).order_by(desc('revenue')).all()

    # Дохід по днях (для графіка)
    daily_revenue = db.session.query(
        func.date(Ticket.created_at).label('date'),
        func.sum(Ticket.total_price).label('revenue'),
        func.count(Ticket.id).label('tickets')
    ).filter(
        Ticket.created_at >= start_date,
        Ticket.status != 'cancelled'
    ).group_by(func.date(Ticket.created_at))\
     .order_by('date').all()

    # Топ покупці
    top_customers = db.session.query(
        User.id,
        User.username,
        User.email,
        func.sum(Ticket.total_price).label('total_spent'),
        func.count(Ticket.id).label('tickets_count')
    ).join(Ticket).filter(
        Ticket.created_at >= start_date,
        Ticket.status != 'cancelled'
    ).group_by(User.id).order_by(desc('total_spent')).limit(10).all()

    return jsonify({
        'period': period,
        'start_date': start_date.isoformat(),
        'summary': {
            'total_revenue': round(total_revenue, 2),
            'total_tickets': total_tickets,
            'cancelled_tickets': cancelled_tickets,
            'cancellation_rate': round(cancelled_tickets / (total_tickets + cancelled_tickets) * 100, 1) if (total_tickets + cancelled_tickets) > 0 else 0,
            'avg_ticket_price': round(avg_ticket_price, 2)
        },
        'revenue_by_excursion': [
            {
                'excursion_id': r.id,
                'title': r.title,
                'revenue': round(r.revenue, 2),
                'tickets_count': r.tickets_count,
                'visitors': r.visitors
            } for r in revenue_by_excursion
        ],
        'daily_revenue': [
            {
                'date': str(d.date),
                'revenue': round(d.revenue, 2),
                'tickets': d.tickets
            } for d in daily_revenue
        ],
        'top_customers': [
            {
                'id': c.id,
                'username': c.username,
                'email': c.email,
                'total_spent': round(c.total_spent, 2),
                'tickets_count': c.tickets_count
            } for c in top_customers
        ]
    })


# ==================== ЗВІТИ ПО КОРИСТУВАЧАХ ====================

@admin_bp.route('/reports/users', methods=['GET'])
@admin_required
def get_users_report():
    """Звіт по користувачах"""
    period = request.args.get('period', 'month')

    now = datetime.utcnow()
    if period == 'day':
        start_date = now - timedelta(days=1)
    elif period == 'week':
        start_date = now - timedelta(weeks=1)
    elif period == 'month':
        start_date = now - timedelta(days=30)
    elif period == 'year':
        start_date = now - timedelta(days=365)
    else:
        start_date = datetime(2000, 1, 1)

    # Загальна статистика
    total_users = User.query.count()
    new_users = User.query.filter(User.created_at >= start_date).count()

    # По ролях
    users_by_role = db.session.query(
        User.role,
        func.count(User.id).label('count')
    ).group_by(User.role).all()

    # Активність (користувачі з квитками)
    active_users = db.session.query(func.count(func.distinct(Ticket.user_id)))\
        .filter(Ticket.created_at >= start_date).scalar() or 0

    # Нові реєстрації по днях
    daily_registrations = db.session.query(
        func.date(User.created_at).label('date'),
        func.count(User.id).label('count')
    ).filter(User.created_at >= start_date)\
     .group_by(func.date(User.created_at))\
     .order_by('date').all()

    # Найактивніші користувачі (по кількості дій)
    most_active = db.session.query(
        User.id,
        User.username,
        User.role,
        func.count(Ticket.id).label('tickets'),
        func.count(Review.id).label('reviews')
    ).outerjoin(Ticket).outerjoin(Review)\
     .filter(User.created_at >= start_date)\
     .group_by(User.id)\
     .order_by(desc('tickets'))\
     .limit(10).all()

    return jsonify({
        'period': period,
        'summary': {
            'total_users': total_users,
            'new_users': new_users,
            'active_users': active_users,
            'activity_rate': round(active_users / total_users * 100, 1) if total_users > 0 else 0
        },
        'by_role': {r.role: r.count for r in users_by_role},
        'daily_registrations': [
            {'date': str(d.date), 'count': d.count} for d in daily_registrations
        ],
        'most_active': [
            {
                'id': u.id,
                'username': u.username,
                'role': u.role,
                'tickets': u.tickets or 0,
                'reviews': u.reviews or 0
            } for u in most_active
        ]
    })


# ==================== ЗВІТИ ПО ЕКСКУРСІЯХ ====================

@admin_bp.route('/reports/excursions', methods=['GET'])
@admin_required
def get_excursions_report():
    """Детальний звіт по екскурсіях"""
    period = request.args.get('period', 'month')

    now = datetime.utcnow()
    if period == 'day':
        start_date = now - timedelta(days=1)
    elif period == 'week':
        start_date = now - timedelta(weeks=1)
    elif period == 'month':
        start_date = now - timedelta(days=30)
    elif period == 'year':
        start_date = now - timedelta(days=365)
    else:
        start_date = datetime(2000, 1, 1)

    # Статистика по кожній екскурсії
    excursions_stats = db.session.query(
        Excursion.id,
        Excursion.title,
        Excursion.category,
        Excursion.price,
        func.count(Ticket.id).label('tickets_sold'),
        func.sum(Ticket.people_count).label('total_visitors'),
        func.sum(Ticket.total_price).label('revenue'),
        func.avg(Review.rating).label('avg_rating'),
        func.count(Review.id).label('reviews_count')
    ).outerjoin(Ticket, (Ticket.excursion_id == Excursion.id) & (Ticket.created_at >= start_date) & (Ticket.status != 'cancelled'))\
     .outerjoin(Review)\
     .group_by(Excursion.id)\
     .order_by(desc('revenue')).all()

    # По категоріях
    by_category = db.session.query(
        Excursion.category,
        func.count(Ticket.id).label('tickets'),
        func.sum(Ticket.total_price).label('revenue')
    ).join(Ticket).filter(
        Ticket.created_at >= start_date,
        Ticket.status != 'cancelled'
    ).group_by(Excursion.category).all()

    # Тренди (порівняння з попереднім періодом)
    prev_start = start_date - (now - start_date)

    current_revenue = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.created_at >= start_date, Ticket.status != 'cancelled').scalar() or 0

    prev_revenue = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.created_at >= prev_start, Ticket.created_at < start_date, Ticket.status != 'cancelled').scalar() or 0

    revenue_change = ((current_revenue - prev_revenue) / prev_revenue * 100) if prev_revenue > 0 else 0

    return jsonify({
        'period': period,
        'excursions': [
            {
                'id': e.id,
                'title': e.title,
                'category': e.category,
                'base_price': e.price,
                'tickets_sold': e.tickets_sold or 0,
                'total_visitors': e.total_visitors or 0,
                'revenue': round(e.revenue or 0, 2),
                'avg_rating': round(e.avg_rating or 0, 1),
                'reviews_count': e.reviews_count or 0
            } for e in excursions_stats
        ],
        'by_category': [
            {
                'category': c.category or 'other',
                'tickets': c.tickets,
                'revenue': round(c.revenue or 0, 2)
            } for c in by_category
        ],
        'trends': {
            'current_revenue': round(current_revenue, 2),
            'previous_revenue': round(prev_revenue, 2),
            'change_percent': round(revenue_change, 1)
        }
    })


# ==================== ЗВІТИ ПО НОВИНАХ ====================

@admin_bp.route('/reports/news', methods=['GET'])
@admin_required
def get_news_report():
    """Звіт по новинах"""
    # Статистика новин
    total_news = News.query.count()

    # По авторах
    news_by_author = db.session.query(
        User.id,
        User.username,
        func.count(News.id).label('articles_count')
    ).join(News, News.author_id == User.id)\
     .group_by(User.id)\
     .order_by(desc('articles_count')).all()

    # Останні новини
    recent_news = News.query.order_by(desc(News.created_at)).limit(10).all()

    # По місяцях
    news_by_month = db.session.query(
        func.strftime('%Y-%m', News.created_at).label('month'),
        func.count(News.id).label('count')
    ).group_by('month').order_by(desc('month')).limit(12).all()

    return jsonify({
        'summary': {
            'total_news': total_news,
            'authors_count': len(news_by_author)
        },
        'by_author': [
            {
                'id': a.id,
                'username': a.username,
                'articles_count': a.articles_count
            } for a in news_by_author
        ],
        'recent': [n.to_dict() for n in recent_news],
        'by_month': [
            {'month': m.month, 'count': m.count} for m in news_by_month
        ]
    })


# ==================== DASHBOARD СТАТИСТИКА ====================

@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def get_admin_dashboard():
    """Загальна статистика для адмін-панелі"""
    now = datetime.utcnow()
    month_ago = now - timedelta(days=30)
    week_ago = now - timedelta(weeks=1)

    # Користувачі
    total_users = User.query.count()
    new_users_month = User.query.filter(User.created_at >= month_ago).count()
    new_users_week = User.query.filter(User.created_at >= week_ago).count()

    # Фінанси
    total_revenue = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.status != 'cancelled').scalar() or 0
    month_revenue = db.session.query(func.sum(Ticket.total_price))\
        .filter(Ticket.created_at >= month_ago, Ticket.status != 'cancelled').scalar() or 0

    # Квитки
    total_tickets = Ticket.query.filter(Ticket.status != 'cancelled').count()
    month_tickets = Ticket.query.filter(
        Ticket.created_at >= month_ago,
        Ticket.status != 'cancelled'
    ).count()

    # Екскурсії
    total_excursions = Excursion.query.count()

    # Новини
    total_news = News.query.count()
    month_news = News.query.filter(News.created_at >= month_ago).count()

    # Відгуки
    total_reviews = Review.query.count()
    avg_rating = db.session.query(func.avg(Review.rating)).scalar() or 0

    # Активні чати
    active_conversations = db.session.query(func.count(func.distinct(Message.sender_id)))\
        .filter(Message.created_at >= week_ago).scalar() or 0

    return jsonify({
        'users': {
            'total': total_users,
            'new_month': new_users_month,
            'new_week': new_users_week
        },
        'finance': {
            'total_revenue': round(total_revenue, 2),
            'month_revenue': round(month_revenue, 2)
        },
        'tickets': {
            'total': total_tickets,
            'month': month_tickets
        },
        'content': {
            'excursions': total_excursions,
            'news_total': total_news,
            'news_month': month_news,
            'reviews': total_reviews,
            'avg_rating': round(avg_rating, 1)
        },
        'activity': {
            'active_chats': active_conversations
        }
    })
