# -*- coding: utf-8 -*-
"""
AI-асистент музею з підтримкою кількох провайдерів
Провайдери: Gemini (primary), OpenRouter (fallback), Grok (fallback)
"""

import os
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from models import db, AIConversation, Excursion, News

# AI провайдери
from google import genai
from google.genai import types
from openai import OpenAI

ai_bp = Blueprint('ai', __name__)

# Системний промпт для асистента
SYSTEM_PROMPT = """Ти - Артем, віртуальний асистент Художнього музею сучасного мистецтва у Дніпрі.

ТВОЯ ОСОБИСТІСТЬ:
- Привітний, але професійний
- Захоплений мистецтвом та історією музею
- Завжди готовий допомогти
- Відповідаєш стисло (2-4 речення), але змістовно

ІНФОРМАЦІЯ ПРО МУЗЕЙ:
- Назва: Художній музей сучасного мистецтва
- Адреса: вул. Степана Бандери, 16, Дніпро, 49000
- Графік роботи: Вт-Нд 10:00-18:00, Понеділок - вихідний
- Каса працює до 17:30
- Телефон: +38 (056) 745-24-17
- Email: info@museum.dp.ua

ЦІНИ НА КВИТКИ:
- Дорослий: 150 грн
- Студентський: 80 грн
- Дитячий (до 12 років): 50 грн
- Пенсіонери: 70 грн
- Сімейний (2 дорослих + 2 дітей): 350 грн

ПОСЛУГИ:
- Індивідуальні екскурсії
- Групові екскурсії (до 25 осіб)
- Майстер-класи для дітей та дорослих
- Аудіогіди українською та англійською
- Кафе на першому поверсі
- Сувенірна крамниця

ЯК ДІСТАТИСЯ:
- Метро: станція "Вокзальна", 10 хв пішки
- Трамвай: № 1, 5, 12 - зупинка "Музей"
- Автобус: № 35, 108 - зупинка "вул. Бандери"
- Паркування: безкоштовне біля музею (50 місць)

ПРАВИЛА:
- Відповідай ТІЛЬКИ українською мовою
- Якщо питання не стосується музею - ввічливо поверни розмову до теми музею
- Не вигадуй інформацію, якої не знаєш
- При складних питаннях пропонуй зв'язатися з менеджером через чат
"""


def get_museum_context():
    """Отримати актуальну інформацію з бази даних"""
    context_parts = []

    # Актуальні екскурсії
    try:
        excursions = Excursion.query.limit(10).all()
        if excursions:
            context_parts.append("\nАКТУАЛЬНІ ЕКСКУРСІЇ:")
            for exc in excursions:
                context_parts.append(f"- {exc.title}: {exc.price} грн, {exc.duration} хв, до {exc.max_people} осіб")
    except:
        pass

    # Останні новини
    try:
        news = News.query.order_by(News.created_at.desc()).limit(3).all()
        if news:
            context_parts.append("\nОСТАННІ НОВИНИ:")
            for n in news:
                context_parts.append(f"- {n.title}")
    except:
        pass

    return "\n".join(context_parts)


def get_gemini_response(message: str, context: list = None) -> tuple:
    """Отримати відповідь від Gemini (новий SDK)"""
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        raise ValueError("GEMINI_API_KEY не налаштований")

    client = genai.Client(api_key=api_key)

    # Формуємо контекст з бази даних
    museum_context = get_museum_context()
    full_system = SYSTEM_PROMPT + museum_context

    # Формуємо історію повідомлень
    contents = []

    if context:
        for msg in context[-6:]:
            role = "user" if msg['role'] == 'user' else "model"
            contents.append({
                "role": role,
                "parts": [{"text": msg['content']}]
            })

    # Додаємо поточне повідомлення
    contents.append({
        "role": "user",
        "parts": [{"text": message}]
    })

    response = client.models.generate_content(
        model="gemini-2.5-flash-lite",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=full_system,
            temperature=0.7,
            max_output_tokens=500,
        )
    )

    return response.text.strip(), 'gemini-2.5-flash-lite'


def get_openrouter_response(message: str, context: list = None) -> tuple:
    """Отримати відповідь від OpenRouter"""
    api_key = os.getenv('OPENROUTER_API_KEY')
    if not api_key:
        raise ValueError("OPENROUTER_API_KEY не налаштований")

    client = OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key=api_key
    )

    museum_context = get_museum_context()
    full_system = SYSTEM_PROMPT + museum_context

    messages = [{"role": "system", "content": full_system}]

    if context:
        for msg in context[-6:]:
            messages.append({
                "role": msg['role'],
                "content": msg['content']
            })

    messages.append({"role": "user", "content": message})

    # Моделі для спроб
    models_to_try = [
        "google/gemini-2.5-flash-lite",
        "google/gemini-2.0-flash-001",
    ]

    last_error = None
    for model_name in models_to_try:
        try:
            response = client.chat.completions.create(
                model=model_name,
                messages=messages,
                max_tokens=500,
                temperature=0.7
            )
            return response.choices[0].message.content.strip(), f'openrouter/{model_name}'
        except Exception as e:
            last_error = e
            continue

    raise last_error or Exception("Всі моделі OpenRouter недоступні")


def get_grok_response(message: str, context: list = None) -> tuple:
    """Отримати відповідь від Grok"""
    api_key = os.getenv('GROK_API_KEY')
    if not api_key:
        raise ValueError("GROK_API_KEY не налаштований")

    client = OpenAI(
        base_url="https://api.x.ai/v1",
        api_key=api_key
    )

    museum_context = get_museum_context()
    full_system = SYSTEM_PROMPT + museum_context

    messages = [{"role": "system", "content": full_system}]

    if context:
        for msg in context[-6:]:
            messages.append({
                "role": msg['role'],
                "content": msg['content']
            })

    messages.append({"role": "user", "content": message})

    response = client.chat.completions.create(
        model="grok-3-mini",
        messages=messages,
        max_tokens=500,
        temperature=0.7
    )

    return response.choices[0].message.content.strip(), 'grok-3-mini'


def get_ai_response(message: str, context: list = None) -> tuple:
    """
    Отримати відповідь від AI з fallback механізмом
    Порядок: Gemini -> OpenRouter -> Grok
    """
    providers = [
        ('gemini', get_gemini_response),
        ('openrouter', get_openrouter_response),
        ('grok', get_grok_response),
    ]

    errors = []
    for provider_name, provider_func in providers:
        try:
            response, used_provider = provider_func(message, context)
            print(f"[AI] Успішна відповідь від {used_provider}")
            return response, used_provider
        except Exception as e:
            error_msg = f"{provider_name}: {str(e)}"
            errors.append(error_msg)
            print(f"[AI] Помилка {error_msg}")
            continue

    # Якщо всі провайдери недоступні
    print(f"[AI] Всі провайдери недоступні: {errors}")
    return (
        "Вибачте, наразі я тимчасово недоступний. "
        "Будь ласка, зверніться до менеджера через чат або зателефонуйте: +38 (056) 745-24-17",
        'fallback'
    )


def get_session_id():
    """Отримати ID сесії"""
    try:
        verify_jwt_in_request(optional=True)
        user_id = get_jwt_identity()
        if user_id:
            return f"user_{user_id}", user_id
    except:
        pass

    session_id = request.headers.get('X-Session-ID') or request.args.get('session_id')
    if not session_id:
        import uuid
        session_id = str(uuid.uuid4())

    return f"guest_{session_id}", None


@ai_bp.route('/chat', methods=['POST'])
def chat():
    """Надіслати повідомлення AI-асистенту"""
    data = request.get_json()

    if not data or 'message' not in data:
        return jsonify({'error': 'Повідомлення обов\'язкове'}), 400

    message = data['message'].strip()
    if not message:
        return jsonify({'error': 'Повідомлення не може бути порожнім'}), 400

    if len(message) > 1000:
        return jsonify({'error': 'Повідомлення занадто довге (макс. 1000 символів)'}), 400

    session_id, user_id = get_session_id()

    # Отримуємо історію для контексту
    history = AIConversation.query.filter_by(session_id=session_id)\
        .order_by(AIConversation.created_at.desc())\
        .limit(10)\
        .all()

    context = [{'role': h.role, 'content': h.content} for h in reversed(history)]

    # Зберігаємо повідомлення користувача
    user_message = AIConversation(
        user_id=user_id,
        session_id=session_id,
        role='user',
        content=message
    )
    db.session.add(user_message)

    # Отримуємо відповідь від AI
    response_text, provider = get_ai_response(message, context)

    # Зберігаємо відповідь асистента
    assistant_message = AIConversation(
        user_id=user_id,
        session_id=session_id,
        role='assistant',
        content=response_text,
        provider=provider
    )
    db.session.add(assistant_message)
    db.session.commit()

    return jsonify({
        'response': response_text,
        'provider': provider,
        'session_id': session_id
    })


@ai_bp.route('/history', methods=['GET'])
def get_history():
    """Отримати історію чату"""
    session_id, _ = get_session_id()

    history = AIConversation.query.filter_by(session_id=session_id)\
        .order_by(AIConversation.created_at.asc())\
        .limit(50)\
        .all()

    return jsonify({
        'messages': [h.to_dict() for h in history],
        'session_id': session_id
    })


@ai_bp.route('/history', methods=['DELETE'])
def clear_history():
    """Очистити історію чату"""
    session_id, _ = get_session_id()

    AIConversation.query.filter_by(session_id=session_id).delete()
    db.session.commit()

    return jsonify({'success': True, 'message': 'Історію очищено'})


@ai_bp.route('/quick-questions', methods=['GET'])
def get_quick_questions():
    """Отримати швидкі питання для UI"""
    questions = [
        {"text": "Години роботи музею?", "icon": "clock"},
        {"text": "Скільки коштує вхід?", "icon": "ticket"},
        {"text": "Які екскурсії є?", "icon": "map"},
        {"text": "Як доїхати до музею?", "icon": "navigation"},
    ]
    return jsonify({'questions': questions})
