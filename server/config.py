# -*- coding: utf-8 -*-
"""Конфігурація серверної частини інформаційної системи музею"""

import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Базова конфігурація"""

    # Основні налаштування
    SECRET_KEY = os.getenv('SECRET_KEY', 'museum-super-secret-key-2024')

    # База даних - PostgreSQL за замовчуванням, SQLite як fallback
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL',
        'postgresql://museum_user:museum_password@localhost:5432/museum_db'
    )
    # Fallback на SQLite якщо PostgreSQL недоступний
    SQLALCHEMY_DATABASE_URI_FALLBACK = 'sqlite:///museum.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Session налаштування
    SESSION_COOKIE_SAMESITE = 'Lax'
    SESSION_COOKIE_SECURE = False  # True в production з HTTPS
    SESSION_COOKIE_HTTPONLY = True
    PERMANENT_SESSION_LIFETIME = 86400  # 24 години

    # CORS
    CORS_HEADERS = 'Content-Type'

    # SocketIO
    SOCKETIO_CORS_ALLOWED_ORIGINS = "*"

    # Rate Limiting
    RATELIMIT_ENABLED = True
    RATELIMIT_STORAGE_URL = os.getenv('REDIS_URL', 'memory://')
    RATELIMIT_DEFAULT = "200 per day, 50 per hour"
    RATELIMIT_HEADERS_ENABLED = True

    # JWT налаштування
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'museum-jwt-secret-key-2024')
    JWT_TOKEN_LOCATION = ['cookies', 'headers']
    JWT_ACCESS_COOKIE_NAME = 'access_token_cookie'
    JWT_COOKIE_CSRF_PROTECT = False
    JWT_COOKIE_SAMESITE = 'Lax'
    JWT_COOKIE_SECURE = False  # True в production з HTTPS

    # AI провайдери
    GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
    GROK_API_KEY = os.getenv('GROK_API_KEY', '')
    OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY', '')
