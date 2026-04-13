# -*- coding: utf-8 -*-
"""Перевірка бази даних"""

from models import db, User
from app import create_app

app, socketio = create_app()
with app.app_context():
    users = User.query.all()
    print("=== Користувачі в базі даних ===")
    for u in users:
        print(f"ID: {u.id}, Username: {u.username}, Role: {u.role}, Email: {u.email}")
