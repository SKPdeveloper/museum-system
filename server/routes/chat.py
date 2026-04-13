# -*- coding: utf-8 -*-
"""Маршрути чату"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Message, User

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/messages', methods=['GET'])
@login_required
def get_messages():
    """Отримати повідомлення"""
    if not current_user or current_user.role not in ['client', 'manager']:
        return jsonify({'error': 'Доступ заборонено'}), 403

    # Отримати ID співрозмовника
    other_user_id = request.args.get('user_id', type=int)

    if not other_user_id:
        return jsonify({'error': 'Не вказано ID співрозмовника'}), 400

    # Отримати повідомлення між двома користувачами
    messages = Message.query.filter(
        ((Message.sender_id == current_user.id) & (Message.receiver_id == other_user_id)) |
        ((Message.sender_id == other_user_id) & (Message.receiver_id == current_user.id))
    ).order_by(Message.created_at.asc()).all()

    # Відмітити повідомлення як прочитані
    for msg in messages:
        if msg.receiver_id == current_user.id and not msg.is_read:
            msg.is_read = True

    db.session.commit()

    return jsonify([msg.to_dict() for msg in messages]), 200


@chat_bp.route('/messages', methods=['POST'])
@login_required
def send_message():
    """Відправити повідомлення"""
    if not current_user or current_user.role not in ['client', 'manager']:
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()

    if not data or not data.get('receiver_id') or not data.get('content'):
        return jsonify({'error': 'Не всі поля заповнені'}), 400

    receiver = User.query.get(data['receiver_id'])

    if not receiver:
        return jsonify({'error': 'Отримувача не знайдено'}), 404

    # Клієнт може писати тільки менеджеру, менеджер - тільки клієнту
    if current_user.role == 'client' and receiver.role != 'manager':
        return jsonify({'error': 'Клієнт може писати тільки менеджеру'}), 403

    if current_user.role == 'manager' and receiver.role != 'client':
        return jsonify({'error': 'Менеджер може писати тільки клієнту'}), 403

    message = Message(
        sender_id=current_user.id,
        receiver_id=data['receiver_id'],
        content=data['content']
    )

    db.session.add(message)
    db.session.commit()

    return jsonify({
        'message': 'Повідомлення успішно відправлено',
        'data': message.to_dict()
    }), 201


@chat_bp.route('/conversations', methods=['GET'])
@login_required
def get_conversations():
    """Отримати список розмов"""
    if not current_user or current_user.role not in ['client', 'manager']:
        return jsonify({'error': 'Доступ заборонено'}), 403

    # Знайти всіх унікальних співрозмовників
    sent_messages = db.session.query(Message.receiver_id).filter(Message.sender_id == current_user.id).distinct()
    received_messages = db.session.query(Message.sender_id).filter(Message.receiver_id == current_user.id).distinct()

    conversation_ids = set()
    for msg in sent_messages:
        conversation_ids.add(msg[0])
    for msg in received_messages:
        conversation_ids.add(msg[0])

    conversations = []
    for conv_id in conversation_ids:
        conv_user = User.query.get(conv_id)
        if conv_user:
            # Отримати останнє повідомлення
            last_message = Message.query.filter(
                ((Message.sender_id == current_user.id) & (Message.receiver_id == conv_id)) |
                ((Message.sender_id == conv_id) & (Message.receiver_id == current_user.id))
            ).order_by(Message.created_at.desc()).first()

            # Підрахувати непрочитані повідомлення
            unread_count = Message.query.filter(
                Message.sender_id == conv_id,
                Message.receiver_id == current_user.id,
                Message.is_read == False
            ).count()

            conversations.append({
                'user': conv_user.to_dict(),
                'last_message': last_message.to_dict() if last_message else None,
                'unread_count': unread_count
            })

    # Сортувати за останнім повідомленням
    conversations.sort(
        key=lambda x: x['last_message']['created_at'] if x['last_message'] else '',
        reverse=True
    )

    return jsonify(conversations), 200


@chat_bp.route('/managers', methods=['GET'])
@login_required
def get_managers():
    """Отримати список менеджерів (для клієнтів)"""
    if not current_user or current_user.role != 'client':
        return jsonify({'error': 'Доступ заборонено'}), 403

    managers = User.query.filter_by(role='manager').all()
    return jsonify([manager.to_dict() for manager in managers]), 200


@chat_bp.route('/clients', methods=['GET'])
@login_required
def get_clients():
    """Отримати список клієнтів з якими є переписка (для менеджерів)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    # Знайти клієнтів з якими є переписка
    sent_messages = db.session.query(Message.receiver_id).filter(
        Message.sender_id == current_user.id
    ).distinct()
    received_messages = db.session.query(Message.sender_id).filter(
        Message.receiver_id == current_user.id
    ).distinct()

    client_ids = set()
    for msg in sent_messages:
        client_ids.add(msg[0])
    for msg in received_messages:
        client_ids.add(msg[0])

    # Отримати тільки клієнтів
    clients = User.query.filter(
        User.id.in_(client_ids),
        User.role == 'client'
    ).all()

    return jsonify([client.to_dict() for client in clients]), 200


@chat_bp.route('/conversation/<int:user_id>', methods=['DELETE'])
@login_required
def delete_conversation(user_id):
    """Видалити всю переписку з користувачем (для менеджерів)"""
    if not current_user or current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    # Видалити всі повідомлення між менеджером та клієнтом
    Message.query.filter(
        ((Message.sender_id == current_user.id) & (Message.receiver_id == user_id)) |
        ((Message.sender_id == user_id) & (Message.receiver_id == current_user.id))
    ).delete()

    db.session.commit()

    return jsonify({'message': 'Переписку успішно видалено'}), 200
