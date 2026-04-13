# -*- coding: utf-8 -*-
"""Маршрути сторінки "Про музей" """

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db

about_bp = Blueprint('about', __name__)

# Дефолтний контент
DEFAULT_CONTENT = {
    'title': 'Про наш музей',
    'description': 'Ласкаво просимо до нашого музею! Ми зберігаємо та демонструємо унікальні експонати, які розповідають історію нашого краю.',
    'history': 'Музей був заснований у 1950 році і з тих пір став одним з провідних культурних центрів регіону.',
    'mission': 'Наша місія - зберігати культурну спадщину та робити її доступною для всіх.'
}

# Зберігаємо контент у файлі (можна використати БД)
import json
import os

CONTENT_FILE = 'about_content.json'

def load_content():
    if os.path.exists(CONTENT_FILE):
        with open(CONTENT_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return DEFAULT_CONTENT

def save_content(content):
    with open(CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(content, f, ensure_ascii=False, indent=2)

@about_bp.route('/', methods=['GET'])
def get_about():
    """Отримати інформацію про музей"""
    content = load_content()
    return jsonify(content), 200

@about_bp.route('/', methods=['PUT'])
@login_required
def update_about():
    """Оновити інформацію про музей (тільки для менеджерів)"""
    # БЕЗПЕКА: Перевірка прав доступу
    if current_user.role != 'manager':
        return jsonify({'error': 'Доступ заборонено'}), 403

    data = request.get_json()

    if not data:
        return jsonify({'error': 'Не надано даних'}), 400

    save_content(data)
    return jsonify({'message': 'Інформацію оновлено', 'content': data}), 200
