# -*- coding: utf-8 -*-
"""Комплексний тест всіх endpoint'ів системи"""

import requests
import json

BASE_URL = "http://localhost:5000/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_success(msg):
    print(f"{Colors.GREEN}[OK] {msg}{Colors.END}")

def print_error(msg):
    print(f"{Colors.RED}[ERROR] {msg}{Colors.END}")

def print_warning(msg):
    print(f"{Colors.YELLOW}[WARNING] {msg}{Colors.END}")

def print_header(msg):
    print(f"\n{Colors.BLUE}{'='*60}\n{msg}\n{'='*60}{Colors.END}")

# Створюємо сесію для збереження cookies
session = requests.Session()

# Глобальні змінні для ID створених об'єктів
manager_data = None
client_data = None
news_id = None
excursion_id = None
ticket_id = None
review_id = None

def test_guest_endpoints():
    """Тест публічних endpoint'ів (без авторизації)"""
    print_header("ТЕСТ 1: Публічні endpoint'и (гості)")

    # GET /api/auth/me - має повернути 401 для гостя
    try:
        response = session.get(f"{BASE_URL}/auth/me")
        if response.status_code == 401:
            print_success("GET /api/auth/me - 401 Unauthorized (очікувано)")
        else:
            print_error(f"GET /api/auth/me - статус {response.status_code}, очікувалось 401")
    except Exception as e:
        print_error(f"GET /api/auth/me - помилка: {e}")

    # GET /api/news - має працювати без авторизації
    try:
        response = session.get(f"{BASE_URL}/news")
        if response.status_code == 200:
            news = response.json()
            print_success(f"GET /api/news - OK, отримано {len(news)} новин")
        else:
            print_error(f"GET /api/news - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/news - помилка: {e}")

    # GET /api/excursions - має працювати без авторизації
    try:
        response = session.get(f"{BASE_URL}/excursions")
        if response.status_code == 200:
            excursions = response.json()
            print_success(f"GET /api/excursions - OK, отримано {len(excursions)} екскурсій")
        else:
            print_error(f"GET /api/excursions - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/excursions - помилка: {e}")

    # GET /api/reviews - має працювати без авторизації
    try:
        response = session.get(f"{BASE_URL}/reviews")
        if response.status_code == 200:
            reviews = response.json()
            print_success(f"GET /api/reviews - OK, отримано {len(reviews)} відгуків")
        else:
            print_error(f"GET /api/reviews - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/reviews - помилка: {e}")

def test_manager_registration_and_login():
    """Тест реєстрації та входу менеджера"""
    global manager_data
    print_header("ТЕСТ 2: Реєстрація та вхід менеджера")

    # Реєстрація менеджера
    manager_data = {
        "username": "test_manager",
        "email": "manager@test.com",
        "password": "manager123",
        "role": "manager"
    }

    try:
        response = session.post(f"{BASE_URL}/auth/register", json=manager_data)
        if response.status_code == 201:
            user = response.json().get('user')
            print_success(f"POST /api/auth/register - менеджер створений: {user['username']}")
            manager_data['id'] = user['id']
        elif response.status_code == 400:
            # Можливо вже існує, спробуємо залогінитись
            print_warning(f"POST /api/auth/register - {response.json().get('error')}")
            response = session.post(f"{BASE_URL}/auth/login", json={
                "username": manager_data["username"],
                "password": manager_data["password"]
            })
            if response.status_code == 200:
                user = response.json().get('user')
                print_success(f"POST /api/auth/login - менеджер увійшов: {user['username']}")
                manager_data['id'] = user['id']
            else:
                print_error(f"POST /api/auth/login - статус {response.status_code}")
                return False
        else:
            print_error(f"POST /api/auth/register - статус {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Реєстрація менеджера - помилка: {e}")
        return False

    # Перевірка поточного користувача
    try:
        response = session.get(f"{BASE_URL}/auth/me")
        if response.status_code == 200:
            user = response.json()
            if user['role'] == 'manager':
                print_success(f"GET /api/auth/me - менеджер авторизований: {user['username']}")
            else:
                print_error(f"GET /api/auth/me - роль {user['role']}, очікувалось manager")
        else:
            print_error(f"GET /api/auth/me - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/auth/me - помилка: {e}")

    return True

def test_manager_operations():
    """Тест операцій менеджера"""
    global news_id, excursion_id
    print_header("ТЕСТ 3: Операції менеджера")

    # Створення новини
    try:
        news_data = {
            "title": "Тестова новина",
            "content": "Це тестовий контент новини",
            "image_url": "https://example.com/image.jpg"
        }
        response = session.post(f"{BASE_URL}/news", json=news_data)
        if response.status_code == 201:
            news = response.json().get('news')
            news_id = news['id']
            print_success(f"POST /api/news - новина створена, ID: {news_id}")
        else:
            print_error(f"POST /api/news - статус {response.status_code}: {response.text}")
    except Exception as e:
        print_error(f"POST /api/news - помилка: {e}")

    # Оновлення новини
    if news_id:
        try:
            update_data = {"title": "Оновлена тестова новина"}
            response = session.put(f"{BASE_URL}/news/{news_id}", json=update_data)
            if response.status_code == 200:
                print_success(f"PUT /api/news/{news_id} - новина оновлена")
            else:
                print_error(f"PUT /api/news/{news_id} - статус {response.status_code}: {response.text}")
        except Exception as e:
            print_error(f"PUT /api/news/{news_id} - помилка: {e}")

    # Створення екскурсії
    try:
        excursion_data = {
            "title": "Тестова екскурсія",
            "description": "Опис тестової екскурсії",
            "price": 150.0,
            "duration": "2 години",
            "max_people": 20,
            "image_url": "https://example.com/excursion.jpg"
        }
        response = session.post(f"{BASE_URL}/excursions", json=excursion_data)
        if response.status_code == 201:
            excursion = response.json().get('excursion')
            excursion_id = excursion['id']
            print_success(f"POST /api/excursions - екскурсія створена, ID: {excursion_id}")
        else:
            print_error(f"POST /api/excursions - статус {response.status_code}: {response.text}")
    except Exception as e:
        print_error(f"POST /api/excursions - помилка: {e}")

    # Оновлення екскурсії
    if excursion_id:
        try:
            update_data = {"price": 200.0}
            response = session.put(f"{BASE_URL}/excursions/{excursion_id}", json=update_data)
            if response.status_code == 200:
                print_success(f"PUT /api/excursions/{excursion_id} - екскурсія оновлена")
            else:
                print_error(f"PUT /api/excursions/{excursion_id} - статус {response.status_code}: {response.text}")
        except Exception as e:
            print_error(f"PUT /api/excursions/{excursion_id} - помилка: {e}")

    # Отримання звітів
    try:
        response = session.get(f"{BASE_URL}/reports/summary")
        if response.status_code == 200:
            report = response.json()
            print_success(f"GET /api/reports/summary - звіт отримано")
        else:
            print_error(f"GET /api/reports/summary - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/reports/summary - помилка: {e}")

    try:
        response = session.get(f"{BASE_URL}/reports/tickets")
        if response.status_code == 200:
            report = response.json()
            print_success(f"GET /api/reports/tickets - звіт по квитках отримано")
        else:
            print_error(f"GET /api/reports/tickets - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/reports/tickets - помилка: {e}")

def test_manager_logout_and_client_login():
    """Вихід менеджера та вхід клієнта"""
    global client_data
    print_header("ТЕСТ 4: Вихід менеджера та реєстрація клієнта")

    # Вихід менеджера
    try:
        response = session.post(f"{BASE_URL}/auth/logout")
        if response.status_code == 200:
            print_success("POST /api/auth/logout - менеджер вийшов")
        else:
            print_error(f"POST /api/auth/logout - статус {response.status_code}")
    except Exception as e:
        print_error(f"POST /api/auth/logout - помилка: {e}")

    # Реєстрація клієнта
    client_data = {
        "username": "test_client",
        "email": "client@test.com",
        "password": "client123",
        "role": "client"
    }

    try:
        response = session.post(f"{BASE_URL}/auth/register", json=client_data)
        if response.status_code == 201:
            user = response.json().get('user')
            print_success(f"POST /api/auth/register - клієнт створений: {user['username']}")
            client_data['id'] = user['id']
        elif response.status_code == 400:
            # Можливо вже існує, спробуємо залогінитись
            print_warning(f"POST /api/auth/register - {response.json().get('error')}")
            response = session.post(f"{BASE_URL}/auth/login", json={
                "username": client_data["username"],
                "password": client_data["password"]
            })
            if response.status_code == 200:
                user = response.json().get('user')
                print_success(f"POST /api/auth/login - клієнт увійшов: {user['username']}")
                client_data['id'] = user['id']
            else:
                print_error(f"POST /api/auth/login - статус {response.status_code}")
                return False
        else:
            print_error(f"POST /api/auth/register - статус {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Реєстрація клієнта - помилка: {e}")
        return False

    # Перевірка поточного користувача
    try:
        response = session.get(f"{BASE_URL}/auth/me")
        if response.status_code == 200:
            user = response.json()
            if user['role'] == 'client':
                print_success(f"GET /api/auth/me - клієнт авторизований: {user['username']}")
            else:
                print_error(f"GET /api/auth/me - роль {user['role']}, очікувалось client")
        else:
            print_error(f"GET /api/auth/me - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/auth/me - помилка: {e}")

    return True

def test_client_operations():
    """Тест операцій клієнта"""
    global ticket_id, review_id, excursion_id
    print_header("ТЕСТ 5: Операції клієнта")

    # Якщо немає екскурсії, отримаємо першу доступну
    if not excursion_id:
        try:
            response = session.get(f"{BASE_URL}/excursions")
            if response.status_code == 200:
                excursions = response.json()
                if excursions:
                    excursion_id = excursions[0]['id']
                    print_warning(f"Використовується екскурсія ID: {excursion_id}")
        except Exception as e:
            print_error(f"GET /api/excursions - помилка: {e}")

    # Купівля квитка
    if excursion_id:
        try:
            ticket_data = {
                "excursion_id": excursion_id,
                "people_count": 2,
                "visit_date": "2025-10-15"
            }
            response = session.post(f"{BASE_URL}/tickets", json=ticket_data)
            if response.status_code == 201:
                ticket = response.json().get('ticket')
                ticket_id = ticket['id']
                print_success(f"POST /api/tickets - квиток куплено, ID: {ticket_id}")
            else:
                print_error(f"POST /api/tickets - статус {response.status_code}: {response.text}")
        except Exception as e:
            print_error(f"POST /api/tickets - помилка: {e}")

    # Отримання квитків клієнта
    try:
        response = session.get(f"{BASE_URL}/tickets")
        if response.status_code == 200:
            tickets = response.json()
            print_success(f"GET /api/tickets - отримано {len(tickets)} квитків")
        else:
            print_error(f"GET /api/tickets - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/tickets - помилка: {e}")

    # Створення відгуку
    try:
        review_data = {
            "content": "Чудовий музей, дуже сподобалось!",
            "rating": 5
        }
        response = session.post(f"{BASE_URL}/reviews", json=review_data)
        if response.status_code == 201:
            review = response.json().get('review')
            review_id = review['id']
            print_success(f"POST /api/reviews - відгук створено, ID: {review_id}")
        else:
            print_error(f"POST /api/reviews - статус {response.status_code}: {response.text}")
    except Exception as e:
        print_error(f"POST /api/reviews - помилка: {e}")

    # Отримання списку менеджерів для чату
    try:
        response = session.get(f"{BASE_URL}/chat/managers")
        if response.status_code == 200:
            managers = response.json()
            print_success(f"GET /api/chat/managers - отримано {len(managers)} менеджерів")

            # Надіслати повідомлення менеджеру
            if managers and manager_data:
                try:
                    message_data = {
                        "receiver_id": manager_data['id'],
                        "content": "Привіт, у мене питання про екскурсію"
                    }
                    response = session.post(f"{BASE_URL}/chat/messages", json=message_data)
                    if response.status_code == 201:
                        print_success("POST /api/chat/messages - повідомлення відправлено")
                    else:
                        print_error(f"POST /api/chat/messages - статус {response.status_code}: {response.text}")
                except Exception as e:
                    print_error(f"POST /api/chat/messages - помилка: {e}")
        else:
            print_error(f"GET /api/chat/managers - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/chat/managers - помилка: {e}")

def test_about_page():
    """Тест сторінки 'Про нас'"""
    print_header("ТЕСТ 6: Сторінка 'Про нас'")

    # Отримання інформації
    try:
        response = session.get(f"{BASE_URL}/about")
        if response.status_code == 200:
            about = response.json()
            print_success(f"GET /api/about - інформація отримана")
        else:
            print_error(f"GET /api/about - статус {response.status_code}")
    except Exception as e:
        print_error(f"GET /api/about - помилка: {e}")

def cleanup():
    """Очищення тестових даних"""
    print_header("ОЧИЩЕННЯ: Видалення тестових даних")

    # Логін як менеджер для видалення
    try:
        session.post(f"{BASE_URL}/auth/login", json={
            "username": manager_data["username"],
            "password": manager_data["password"]
        })
    except:
        pass

    # Видалення новини
    if news_id:
        try:
            response = session.delete(f"{BASE_URL}/news/{news_id}")
            if response.status_code == 200:
                print_success(f"DELETE /api/news/{news_id} - новину видалено")
            else:
                print_warning(f"DELETE /api/news/{news_id} - статус {response.status_code}")
        except Exception as e:
            print_warning(f"DELETE /api/news/{news_id} - помилка: {e}")

    # Видалення екскурсії
    if excursion_id:
        try:
            response = session.delete(f"{BASE_URL}/excursions/{excursion_id}")
            if response.status_code == 200:
                print_success(f"DELETE /api/excursions/{excursion_id} - екскурсію видалено")
            else:
                print_warning(f"DELETE /api/excursions/{excursion_id} - статус {response.status_code}")
        except Exception as e:
            print_warning(f"DELETE /api/excursions/{excursion_id} - помилка: {e}")

def main():
    print(f"\n{Colors.BLUE}{'='*60}")
    print("  КОМПЛЕКСНЕ ТЕСТУВАННЯ СИСТЕМИ МУЗЕЮ")
    print(f"{'='*60}{Colors.END}\n")

    try:
        # Тести
        test_guest_endpoints()

        if test_manager_registration_and_login():
            test_manager_operations()

        if test_manager_logout_and_client_login():
            test_client_operations()

        test_about_page()

        # Очищення
        cleanup()

        print(f"\n{Colors.BLUE}{'='*60}")
        print("  ТЕСТУВАННЯ ЗАВЕРШЕНО")
        print(f"{'='*60}{Colors.END}\n")

    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Тестування перервано користувачем{Colors.END}")
    except Exception as e:
        print(f"\n{Colors.RED}Критична помилка: {e}{Colors.END}")

if __name__ == "__main__":
    main()
