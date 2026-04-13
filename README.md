# Museum Information System

**Сучасна інформаційна система для художнього музею**

Повнофункціональний веб-застосунок для управління музеєм з AI-асистентом, системою бронювання екскурсій, чатом підтримки та аналітикою.

---

## Ключові нововведення (2026)

### AI-асистент "Артем"
- **Google Gemini 2.5 Flash Lite** - найновіша модель з мінімальною затримкою
- **Новий SDK google-genai** замість застарілого google-generativeai
- Мультипровайдерна архітектура з автоматичним fallback:
  ```
  Gemini (primary) -> OpenRouter -> Grok (fallback)
  ```
- Контекстна обізнаність: асистент знає актуальні екскурсії та новини з бази даних
- Збереження історії чату з підтримкою сесій для гостей та авторизованих користувачів

```python
# Новий SDK (2025+)
from google import genai
from google.genai import types

client = genai.Client(api_key=api_key)
response = client.models.generate_content(
    model="gemini-2.5-flash-lite",
    contents=contents,
    config=types.GenerateContentConfig(
        system_instruction=system_prompt,
        temperature=0.7,
        max_output_tokens=500,
    )
)
```

### Сучасний стек технологій
| Компонент | Технологія | Опис |
|-----------|------------|------|
| Backend | Flask 3.x + SQLAlchemy 2.x | RESTful API |
| Auth | Flask-Login | Сесійна автентифікація (не JWT) |
| Frontend | React 18 + Vite 5 | SPA з HMR |
| Styling | styled-components | CSS-in-JS |
| AI | google-genai | Gemini 2.5 Flash Lite |
| DB | SQLite / PostgreSQL | ORM-абстракція |

### UX/UI покращення
- **Український календар**: react-datepicker з date-fns локалізацією
- **Бароковий дизайн**: елегантний музейний стиль із золотими акцентами
- **Попередній перегляд зображень**: прев'ю обкладинок при редагуванні новин та екскурсій
- **Адаптивний інтерфейс**: працює на desktop та мобільних пристроях

### Архітектурні зміни
- **Flask-Login замість JWT** - безпечніше та простіше
- **Port 5001** замість 5000 (конфлікт з Windows System)
- **Unified auth decorator** - @login_required + current_user

---

## Архітектура системи

```
Museum/
|-- client/                 # React SPA
|   |-- src/
|   |   |-- components/     # DatePickerUa, Layout, ...
|   |   |-- pages/          # AdminDashboard, ManagerDashboard, ...
|   |   |-- services/       # API-клієнт (axios)
|   |   `-- context/        # AuthContext
|   `-- vite.config.js      # Vite + proxy на 5001
|
|-- server/                 # Flask API
|   |-- routes/
|   |   |-- ai_assistant.py # AI-чат з Gemini 2.5
|   |   |-- auth.py         # Flask-Login
|   |   |-- excursions.py   # CRUD екскурсій
|   |   |-- tickets.py      # Бронювання
|   |   |-- chat.py         # Чат клієнт-менеджер
|   |   |-- wishlist.py     # Обране (Flask-Login)
|   |   |-- notifications.py # Сповіщення
|   |   |-- profile.py      # Профіль користувача
|   |   |-- recommendations.py # Персональні рекомендації
|   |   `-- admin.py        # Адмін-панель
|   |-- models.py           # SQLAlchemy моделі
|   `-- app.py              # Port 5001
|
`-- scripts/
    `-- seed_data.py        # Тестові дані
```

---

## Ролі користувачів

| Роль | Можливості |
|------|------------|
| **Гість** | Перегляд екскурсій, новин, AI-асистент |
| **Клієнт** | + Бронювання, відгуки, wishlist, чат |
| **Менеджер** | + Управління екскурсіями, новинами, чат |
| **Адмін** | + Управління користувачами, аналітика |

---

## API Endpoints

### AI-асистент (НОВЕ)
```
POST   /api/ai/chat          # Gemini 2.5 Flash Lite
GET    /api/ai/history       # Історія чату
DELETE /api/ai/history       # Очистити історію
GET    /api/ai/quick-questions
```

### Wishlist (ОНОВЛЕНО: Flask-Login)
```
GET    /api/wishlist                    # @login_required
POST   /api/wishlist/:excursion_id      # current_user.id
DELETE /api/wishlist/:excursion_id
GET    /api/wishlist/check/:excursion_id
```

### Profile (ОНОВЛЕНО: Flask-Login)
```
GET    /api/profile           # @login_required
PUT    /api/profile           # current_user
GET    /api/profile/activity
```

### Рекомендації (ОНОВЛЕНО: Flask-Login)
```
GET    /api/recommendations/personal    # @login_required
GET    /api/recommendations/popular     # публічний
GET    /api/recommendations/for-you     # автовизначення
```

---

## Встановлення

### Вимоги
- Python 3.10+
- Node.js 18+
- Git

### 1. Клонування
```bash
git clone https://github.com/USERNAME/museum-system.git
cd museum-system
```

### 2. Сервер
```bash
cd server
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

### 3. .env
```env
DATABASE_URL=sqlite:///museum.db
SECRET_KEY=your-secret-key

# AI (потрібен хоча б один)
GEMINI_API_KEY=your-gemini-key
OPENROUTER_API_KEY=your-openrouter-key
GROK_API_KEY=your-grok-key
```

### 4. Клієнт
```bash
cd ../client
npm install
```

### 5. Запуск
```bash
# Термінал 1
cd server && python app.py    # http://localhost:5001

# Термінал 2
cd client && npm run dev      # http://localhost:3000
```

---

## Тестові акаунти

| Email | Пароль | Роль |
|-------|--------|------|
| admin@museum.ua | admin123 | Адміністратор |
| manager@museum.ua | manager123 | Менеджер |
| user@museum.ua | user123 | Клієнт |

---

## Технології

### Backend
- Flask 3.1
- SQLAlchemy 2.0
- Flask-Login (session-based auth)
- Flask-CORS
- **google-genai** (Gemini SDK 2025)
- OpenAI SDK (для OpenRouter/Grok)

### Frontend
- React 18
- Vite 5
- styled-components
- axios
- **react-datepicker** + **date-fns** (українська локалізація)
- lucide-react

---

## Changelog

### v2.0.0 (2026-04)
- Перехід на google-genai SDK
- Gemini 2.5 Flash Lite
- Flask-Login замість JWT (wishlist, profile, notifications, recommendations)
- Український DatePicker
- Попередній перегляд зображень у формах
- Бароковий дизайн dashboard'ів
- Port 5001

### v1.0.0 (2025)
- Початкова версія
- Flask + React
- JWT auth
- SQLite

---

## Ліцензія

MIT License
