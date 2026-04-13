# -*- coding: utf-8 -*-
"""Головний файл серверної частини інформаційної системи музею"""

from flask import Flask, jsonify
from flask_login import LoginManager
from flask_socketio import SocketIO
from flask_jwt_extended import JWTManager
from config import Config
from models import db
from shared_limiter import limiter, RATE_LIMITS
from routes.auth import auth_bp
from routes.news import news_bp
from routes.excursions import excursions_bp
from routes.reviews import reviews_bp
from routes.tickets import tickets_bp
from routes.chat import chat_bp
from routes.reports import reports_bp
from routes.about import about_bp
from routes.ai_assistant import ai_bp
from routes.wishlist import wishlist_bp
from routes.notifications import notifications_bp
from routes.recommendations import recommendations_bp
from routes.profile import profile_bp
from routes.admin import admin_bp

def create_app(config_class=Config):
    """Створити та налаштувати Flask додаток"""
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.url_map.strict_slashes = False

    # Ініціалізація розширень
    db.init_app(app)
    limiter.init_app(app)

    # Flask-Login setup
    login_manager = LoginManager()
    login_manager.init_app(app)

    # Flask-JWT-Extended setup
    jwt = JWTManager(app)

    @login_manager.user_loader
    def load_user(user_id):
        from models import User
        return User.query.get(int(user_id))

    @login_manager.unauthorized_handler
    def unauthorized():
        from flask import request
        # Allow unauthenticated access to public endpoints
        if request.endpoint and any(x in request.endpoint for x in ['news.get_all_news', 'excursions.get_all_excursions', 'reviews.get_all_reviews']):
            return None
        return jsonify({'error': 'Необхідна авторизація'}), 401

    socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

    # Middleware для логування всіх запитів
    @app.before_request
    def log_request():
        from flask import request, make_response
        origin = request.headers.get('Origin', '')

        print(f"\n[REQUEST] {request.method} {request.path}")
        print(f"[ORIGIN] {origin}")
        print(f"[SESSION] User ID: {getattr(__import__('flask_login').current_user, 'id', 'Anonymous')}")
        if request.is_json:
            print(f"[BODY] {request.get_json()}")
        print()

        # Handle preflight OPTIONS request
        if request.method == 'OPTIONS':
            response = make_response('', 204)
            if origin in ["http://localhost:3000", "http://localhost:5173"]:
                response.headers['Access-Control-Allow-Origin'] = origin
                response.headers['Access-Control-Allow-Credentials'] = 'true'
                response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization,X-Requested-With'
                response.headers['Access-Control-Allow-Methods'] = 'GET,POST,PUT,DELETE,OPTIONS'
                response.headers['Access-Control-Max-Age'] = '3600'
            print(f"[OPTIONS RESPONSE] Headers: {dict(response.headers)}")
            return response

    # CORS headers for all responses
    @app.after_request
    def after_request(response):
        from flask import request
        origin = request.headers.get('Origin', '')
        if origin in ["http://localhost:3000", "http://localhost:5173"]:
            response.headers['Access-Control-Allow-Origin'] = origin
            response.headers['Access-Control-Allow-Credentials'] = 'true'
            response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization,X-Requested-With'
            response.headers['Access-Control-Allow-Methods'] = 'GET,POST,PUT,DELETE,OPTIONS'
        print(f"[AFTER_REQUEST] Path: {request.path}, Origin: {origin}, Headers: {dict(response.headers)}")
        return response

    # Реєстрація blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(news_bp, url_prefix='/api/news')
    app.register_blueprint(excursions_bp, url_prefix='/api/excursions')
    app.register_blueprint(reviews_bp, url_prefix='/api/reviews')
    app.register_blueprint(tickets_bp, url_prefix='/api/tickets')
    app.register_blueprint(chat_bp, url_prefix='/api/chat')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')
    app.register_blueprint(about_bp, url_prefix='/api/about')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    app.register_blueprint(wishlist_bp, url_prefix='/api/wishlist')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    app.register_blueprint(recommendations_bp, url_prefix='/api/recommendations')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    # Rate limits для критичних endpoints
    limiter.limit(RATE_LIMITS['login'])(app.view_functions.get('auth.login', lambda: None))
    limiter.limit(RATE_LIMITS['register'])(app.view_functions.get('auth.register', lambda: None))

    # Створення таблиць БД
    with app.app_context():
        db.create_all()

    @app.route('/')
    def index():
        """Головна сторінка API"""
        return jsonify({
            'message': 'Інформаційна система підтримки діяльності музею',
            'version': '1.0.0',
            'endpoints': {
                'auth': '/api/auth',
                'news': '/api/news',
                'excursions': '/api/excursions',
                'reviews': '/api/reviews',
                'tickets': '/api/tickets',
                'chat': '/api/chat',
                'reports': '/api/reports'
            }
        })

    return app, socketio

def check_server_lock():
    """Check if server is already running using lock file"""
    import os
    import atexit

    lock_file = 'server.lock'

    # Check if lock file exists
    if os.path.exists(lock_file):
        try:
            with open(lock_file, 'r') as f:
                pid = f.read().strip()
            print("\n" + "="*50)
            print("   ERROR: Server is already running!")
            print("="*50)
            print(f"   Lock file exists: {lock_file}")
            print(f"   PID: {pid}")
            print("   Kill existing server first:")
            print("   taskkill /F /PID " + pid)
            print("="*50 + "\n")
            return False
        except:
            # Lock file is corrupted, remove it
            os.remove(lock_file)

    # Create lock file with current PID
    with open(lock_file, 'w') as f:
        f.write(str(os.getpid()))

    # Register cleanup on exit
    def remove_lock():
        try:
            os.remove(lock_file)
        except:
            pass

    atexit.register(remove_lock)
    return True

if __name__ == '__main__':
    if not check_server_lock():
        exit(1)

    app, socketio = create_app()
    print("\n" + "="*50)
    print("   Server started successfully!")
    print("="*50)
    print(f"   URL: http://localhost:5001")
    print(f"   API: http://localhost:5001/api")
    print("="*50 + "\n")
    socketio.run(app, debug=False, host='0.0.0.0', port=5001)
