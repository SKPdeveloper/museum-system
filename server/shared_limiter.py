# -*- coding: utf-8 -*-
"""Спільний Rate Limiter для всіх маршрутів"""

from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

# Глобальний limiter - ініціалізується в create_app
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

# Ліміти для різних типів запитів
RATE_LIMITS = {
    'login': "5 per minute",
    'register': "3 per minute",
    'ai_chat': "20 per minute",
    'default': "100 per minute"
}
