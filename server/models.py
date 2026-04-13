# -*- coding: utf-8 -*-
"""Моделі бази даних для інформаційної системи музею"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(UserMixin, db.Model):
    """Модель користувача"""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'client', 'manager', 'admin', 'guest'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Зв'язки
    reviews = db.relationship('Review', backref='author', lazy=True, cascade='all, delete-orphan')
    tickets = db.relationship('Ticket', backref='customer', lazy=True, cascade='all, delete-orphan')
    messages_sent = db.relationship('Message', foreign_keys='Message.sender_id', backref='sender', lazy=True)
    messages_received = db.relationship('Message', foreign_keys='Message.receiver_id', backref='receiver', lazy=True)
    wishlist = db.relationship('Wishlist', backref='user', lazy=True, cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='user', lazy=True, cascade='all, delete-orphan')

    def set_password(self, password):
        """Встановити пароль"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Перевірити пароль"""
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat()
        }


class News(db.Model):
    """Модель новин"""
    __tablename__ = 'news'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    image_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    author = db.relationship('User', backref='news_articles')

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'image_url': self.image_url,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'author_id': self.author_id
        }


class Excursion(db.Model):
    """Модель екскурсії"""
    __tablename__ = 'excursions'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    duration = db.Column(db.Integer, nullable=False)  # тривалість у хвилинах
    price = db.Column(db.Float, nullable=False)
    max_people = db.Column(db.Integer, nullable=False)
    image_url = db.Column(db.String(500))
    category = db.Column(db.String(50))  # 'art', 'history', 'family', 'masterclass'
    tags = db.Column(db.JSON)  # ['interactive', 'children', 'guided']
    difficulty = db.Column(db.String(20))  # 'beginner', 'intermediate', 'expert'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Зв'язки
    tickets = db.relationship('Ticket', backref='excursion', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'duration': self.duration,
            'price': self.price,
            'max_people': self.max_people,
            'image_url': self.image_url,
            'category': self.category,
            'tags': self.tags or [],
            'difficulty': self.difficulty,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }


class Review(db.Model):
    """Модель відгуку"""
    __tablename__ = 'reviews'

    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # оцінка від 1 до 5
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    excursion_id = db.Column(db.Integer, db.ForeignKey('excursions.id'), nullable=True)
    is_verified = db.Column(db.Boolean, default=False)  # чи відвідував екскурсію
    parent_id = db.Column(db.Integer, db.ForeignKey('reviews.id'), nullable=True)  # для відповідей
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Зв'язок для відповідей
    replies = db.relationship('Review', backref=db.backref('parent', remote_side=[id]), lazy=True)

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'content': self.content,
            'rating': self.rating,
            'user_id': self.user_id,
            'username': self.author.username,
            'excursion_id': self.excursion_id,
            'is_verified': self.is_verified,
            'parent_id': self.parent_id,
            'replies': [r.to_dict() for r in self.replies] if not self.parent_id else [],
            'created_at': self.created_at.isoformat()
        }


class Ticket(db.Model):
    """Модель квитка"""
    __tablename__ = 'tickets'

    id = db.Column(db.Integer, primary_key=True)
    excursion_id = db.Column(db.Integer, db.ForeignKey('excursions.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    people_count = db.Column(db.Integer, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    visit_date = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(20), default='active')  # active, cancelled, completed
    qr_code = db.Column(db.String(500))  # URL або base64 QR-коду
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Конвертувати у словник"""
        is_completed = self.visit_date < datetime.utcnow() and self.status == 'active'
        return {
            'id': self.id,
            'excursion_id': self.excursion_id,
            'excursion_title': self.excursion.title,
            'user_id': self.user_id,
            'people_count': self.people_count,
            'total_price': self.total_price,
            'visit_date': self.visit_date.isoformat(),
            'status': 'completed' if is_completed else self.status,
            'qr_code': self.qr_code,
            'created_at': self.created_at.isoformat()
        }


class Message(db.Model):
    """Модель повідомлення чату"""
    __tablename__ = 'messages'

    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'sender_id': self.sender_id,
            'sender_username': self.sender.username,
            'receiver_id': self.receiver_id,
            'receiver_username': self.receiver.username,
            'content': self.content,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat()
        }


class Wishlist(db.Model):
    """Модель обраного (wishlist)"""
    __tablename__ = 'wishlist'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    excursion_id = db.Column(db.Integer, db.ForeignKey('excursions.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    excursion = db.relationship('Excursion', backref='wishlisted_by')

    __table_args__ = (
        db.UniqueConstraint('user_id', 'excursion_id', name='unique_wishlist_item'),
    )

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'excursion_id': self.excursion_id,
            'excursion': self.excursion.to_dict(),
            'created_at': self.created_at.isoformat()
        }


class Notification(db.Model):
    """Модель сповіщень"""
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'new_excursion', 'reminder', 'chat_message', 'promo'
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    link = db.Column(db.String(500))  # URL для переходу
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Конвертувати у словник"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'type': self.type,
            'title': self.title,
            'message': self.message,
            'link': self.link,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat()
        }


class AIConversation(db.Model):
    """Модель розмови з AI-асистентом"""
    __tablename__ = 'ai_conversations'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    session_id = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'user' або 'assistant'
    content = db.Column(db.Text, nullable=False)
    provider = db.Column(db.String(50))  # який провайдер відповів
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'role': self.role,
            'content': self.content,
            'provider': self.provider,
            'created_at': self.created_at.isoformat()
        }
