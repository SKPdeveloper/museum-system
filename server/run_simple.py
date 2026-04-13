# -*- coding: utf-8 -*-
"""Простий запуск серверу без SocketIO"""

from flask import Flask, jsonify
from flask_cors import CORS
from flask_login import LoginManager
from config import Config
from models import db
from routes.auth import auth_bp
from routes.news import news_bp
from routes.excursions import excursions_bp
from routes.reviews import reviews_bp
from routes.tickets import tickets_bp
from routes.chat import chat_bp
from routes.reports import reports_bp

app = Flask(__name__)
app.config.from_object(Config)

# Ініціалізація розширень
db.init_app(app)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173", "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"], "allow_headers": ["Content-Type"], "supports_credentials": True}})

# Flask-Login setup
login_manager = LoginManager()
login_manager.init_app(app)

@login_manager.user_loader
def load_user(user_id):
    from models import User
    return User.query.get(int(user_id))

@login_manager.unauthorized_handler
def unauthorized():
    return jsonify({'error': 'Необхідна авторизація'}), 401

# Реєстрація blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(news_bp, url_prefix='/api/news')
app.register_blueprint(excursions_bp, url_prefix='/api/excursions')
app.register_blueprint(reviews_bp, url_prefix='/api/reviews')
app.register_blueprint(tickets_bp, url_prefix='/api/tickets')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(reports_bp, url_prefix='/api/reports')

# Створення таблиць БД
with app.app_context():
    db.create_all()

@app.route('/')
def index():
    return jsonify({
        'message': 'Інформаційна система підтримки діяльності музею',
        'version': '1.0.0',
        'status': 'running'
    })

if __name__ == '__main__':
    print("\n" + "="*60)
    print("   СЕРВЕР МУЗЕЮ ЗАПУЩЕНО!")
    print("="*60)
    print("   URL:  http://localhost:5000")
    print("   API:  http://localhost:5000/api")
    print("   Docs: http://localhost:5000/")
    print("="*60 + "\n")

    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)
