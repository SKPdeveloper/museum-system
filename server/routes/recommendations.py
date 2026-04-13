# -*- coding: utf-8 -*-
"""Роути для рекомендацій екскурсій"""

from datetime import datetime, timedelta
from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func
from models import db, Excursion, Ticket, Wishlist

recommendations_bp = Blueprint('recommendations', __name__)


@recommendations_bp.route('/personal', methods=['GET'])
@login_required
def get_personal_recommendations():
    """Отримати персональні рекомендації на основі історії покупок"""
    user_id = current_user.id

    # Отримуємо категорії та теги з попередніх покупок користувача
    user_tickets = Ticket.query.filter_by(user_id=user_id).all()
    purchased_excursion_ids = [t.excursion_id for t in user_tickets]

    if not purchased_excursion_ids:
        # Якщо немає покупок, повертаємо популярні
        return get_popular_recommendations()

    # Знаходимо категорії та теги придбаних екскурсій
    purchased_excursions = Excursion.query.filter(
        Excursion.id.in_(purchased_excursion_ids)
    ).all()

    categories = set()
    all_tags = set()
    for exc in purchased_excursions:
        if exc.category:
            categories.add(exc.category)
        if exc.tags:
            all_tags.update(exc.tags)

    # Рекомендуємо екскурсії з тими ж категоріями/тегами, які користувач ще не купував
    recommendations = Excursion.query.filter(
        ~Excursion.id.in_(purchased_excursion_ids)
    )

    if categories:
        recommendations = recommendations.filter(
            Excursion.category.in_(categories)
        )

    recommendations = recommendations.limit(6).all()

    # Якщо недостатньо, доповнюємо популярними
    if len(recommendations) < 6:
        popular_ids = [r.id for r in recommendations]
        additional = Excursion.query.filter(
            ~Excursion.id.in_(purchased_excursion_ids + popular_ids)
        ).limit(6 - len(recommendations)).all()
        recommendations.extend(additional)

    return jsonify({
        'recommendations': [e.to_dict() for e in recommendations],
        'type': 'personal',
        'based_on': list(categories) if categories else ['загальні вподобання']
    })


@recommendations_bp.route('/popular', methods=['GET'])
def get_popular_recommendations():
    """Отримати популярні екскурсії (топ за останній місяць)"""
    month_ago = datetime.utcnow() - timedelta(days=30)

    # Підраховуємо кількість продажів за останній місяць
    popular = db.session.query(
        Excursion,
        func.count(Ticket.id).label('sales_count')
    ).outerjoin(Ticket, Ticket.excursion_id == Excursion.id)\
     .filter(Ticket.created_at >= month_ago)\
     .group_by(Excursion.id)\
     .order_by(func.count(Ticket.id).desc())\
     .limit(6)\
     .all()

    if popular:
        recommendations = [{'excursion': e.to_dict(), 'sales': count} for e, count in popular]
    else:
        # Якщо немає продажів, просто беремо найновіші
        excursions = Excursion.query.order_by(Excursion.created_at.desc()).limit(6).all()
        recommendations = [{'excursion': e.to_dict(), 'sales': 0} for e in excursions]

    return jsonify({
        'recommendations': recommendations,
        'type': 'popular',
        'period': 'last_month'
    })


@recommendations_bp.route('/similar/<int:excursion_id>', methods=['GET'])
def get_similar_excursions(excursion_id):
    """Отримати схожі екскурсії"""
    excursion = Excursion.query.get(excursion_id)
    if not excursion:
        return jsonify({'error': 'Екскурсію не знайдено'}), 404

    # Шукаємо екскурсії з тією ж категорією або спільними тегами
    similar = Excursion.query.filter(
        Excursion.id != excursion_id
    )

    if excursion.category:
        similar = similar.filter(Excursion.category == excursion.category)

    similar = similar.limit(4).all()

    # Якщо недостатньо з тієї ж категорії, беремо інші
    if len(similar) < 4:
        similar_ids = [s.id for s in similar] + [excursion_id]
        additional = Excursion.query.filter(
            ~Excursion.id.in_(similar_ids)
        ).limit(4 - len(similar)).all()
        similar.extend(additional)

    return jsonify({
        'similar': [e.to_dict() for e in similar],
        'based_on': {
            'excursion_id': excursion_id,
            'category': excursion.category,
            'tags': excursion.tags
        }
    })


@recommendations_bp.route('/for-you', methods=['GET'])
def get_recommendations_for_you():
    """Отримати рекомендації для поточного користувача або гостя"""
    if current_user.is_authenticated:
        # Для авторизованого користувача - персональні рекомендації
        user_id = current_user.id
        # Отримуємо категорії та теги з попередніх покупок користувача
        user_tickets = Ticket.query.filter_by(user_id=user_id).all()
        purchased_excursion_ids = [t.excursion_id for t in user_tickets]

        if purchased_excursion_ids:
            purchased_excursions = Excursion.query.filter(
                Excursion.id.in_(purchased_excursion_ids)
            ).all()

            categories = set()
            for exc in purchased_excursions:
                if exc.category:
                    categories.add(exc.category)

            recommendations = Excursion.query.filter(
                ~Excursion.id.in_(purchased_excursion_ids)
            )

            if categories:
                recommendations = recommendations.filter(
                    Excursion.category.in_(categories)
                )

            recommendations = recommendations.limit(6).all()

            if len(recommendations) < 6:
                popular_ids = [r.id for r in recommendations]
                additional = Excursion.query.filter(
                    ~Excursion.id.in_(purchased_excursion_ids + popular_ids)
                ).limit(6 - len(recommendations)).all()
                recommendations.extend(additional)

            return jsonify({
                'recommendations': [e.to_dict() for e in recommendations],
                'type': 'personal',
                'based_on': list(categories) if categories else ['general']
            })

    # Для гостя - популярні
    return get_popular_recommendations()


@recommendations_bp.route('/new', methods=['GET'])
def get_new_excursions():
    """Отримати нові екскурсії"""
    week_ago = datetime.utcnow() - timedelta(days=7)

    new_excursions = Excursion.query.filter(
        Excursion.created_at >= week_ago
    ).order_by(Excursion.created_at.desc()).limit(6).all()

    return jsonify({
        'excursions': [e.to_dict() for e in new_excursions],
        'type': 'new'
    })
