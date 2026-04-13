# -*- coding: utf-8 -*-
"""Комплексне тестування всіх функцій системи"""

import requests
import json

BASE_URL = 'http://localhost:5000/api'

def test_client_workflow():
    """Тестування робочого процесу клієнта"""
    print("\n" + "="*60)
    print("ТЕСТ 1: Робочий процес клієнта")
    print("="*60)

    session = requests.Session()

    # 1. Вхід як клієнт
    print("\n[1] Вхід як client1...")
    response = session.post(f'{BASE_URL}/auth/login', json={
        'username': 'client1',
        'password': 'client123'
    })
    print(f"   Статус: {response.status_code}")
    print(f"   Cookies: {list(session.cookies.keys())}")
    user_data = response.json()
    print(f"   Роль: {user_data['user']['role']}")
    assert response.status_code == 200, "Вхід не виконано"
    assert user_data['user']['role'] == 'client', "Невірна роль"

    # 2. Перевірка /me
    print("\n[2] Перевірка /me...")
    response = session.get(f'{BASE_URL}/auth/me')
    print(f"   Статус: {response.status_code}")
    me_data = response.json()
    print(f"   ID: {me_data['id']}, Роль: {me_data['role']}")
    assert response.status_code == 200, "/me не працює"
    assert me_data['role'] == 'client', "Роль змінилась!"
    assert me_data['id'] == user_data['user']['id'], "ID не співпадає!"

    # 3. Створення відгуку
    print("\n[3] Створення відгуку...")
    response = session.post(f'{BASE_URL}/reviews', json={
        'content': 'Тестовий відгук від автотесту',
        'rating': 5
    })
    print(f"   Статус: {response.status_code}")
    if response.status_code == 201:
        print(f"   Відгук створено: ID={response.json()['review']['id']}")
    else:
        print(f"   Помилка: {response.json()}")
    assert response.status_code == 201, "Не вдалось створити відгук"

    # 4. Купівля квитка
    print("\n[4] Купівля квитка...")
    response = session.post(f'{BASE_URL}/tickets', json={
        'excursion_id': 1,
        'people_count': 2,
        'visit_date': '2025-10-20T10:00:00Z'
    })
    print(f"   Статус: {response.status_code}")
    if response.status_code == 201:
        print(f"   Квиток куплено: ID={response.json()['ticket']['id']}")
    else:
        print(f"   Помилка: {response.json()}")
    assert response.status_code == 201, "Не вдалось купити квиток"

    # 5. Перегляд своїх квитків
    print("\n[5] Перегляд своїх квитків...")
    response = session.get(f'{BASE_URL}/tickets')
    print(f"   Статус: {response.status_code}")
    print(f"   Кількість квитків: {len(response.json())}")
    assert response.status_code == 200, "Не вдалось отримати квитки"

    # 6. Отримання списку менеджерів для чату
    print("\n[6] Отримання списку менеджерів...")
    response = session.get(f'{BASE_URL}/chat/managers')
    print(f"   Статус: {response.status_code}")
    managers = response.json()
    print(f"   Кількість менеджерів: {len(managers)}")
    assert response.status_code == 200, "Не вдалось отримати менеджерів"

    if len(managers) > 0:
        # 7. Відправка повідомлення менеджеру
        print("\n[7] Відправка повідомлення менеджеру...")
        response = session.post(f'{BASE_URL}/chat/messages', json={
            'receiver_id': managers[0]['id'],
            'content': 'Тестове повідомлення від клієнта'
        })
        print(f"   Статус: {response.status_code}")
        if response.status_code == 201:
            print(f"   Повідомлення відправлено")
        else:
            print(f"   Помилка: {response.json()}")
        assert response.status_code == 201, "Не вдалось відправити повідомлення"

    print("\n[OK] Всі тести клієнта ПРОЙДЕНО!")


def test_manager_workflow():
    """Тестування робочого процесу менеджера"""
    print("\n" + "="*60)
    print("ТЕСТ 2: Робочий процес менеджера")
    print("="*60)

    session = requests.Session()

    # 1. Вхід як менеджер
    print("\n[1] Вхід як manager...")
    response = session.post(f'{BASE_URL}/auth/login', json={
        'username': 'manager',
        'password': 'manager123'
    })
    print(f"   Статус: {response.status_code}")
    user_data = response.json()
    print(f"   Роль: {user_data['user']['role']}")
    assert response.status_code == 200, "Вхід не виконано"
    assert user_data['user']['role'] == 'manager', "Невірна роль"

    # 2. Перевірка /me
    print("\n[2] Перевірка /me...")
    response = session.get(f'{BASE_URL}/auth/me')
    print(f"   Статус: {response.status_code}")
    me_data = response.json()
    print(f"   ID: {me_data['id']}, Роль: {me_data['role']}")
    assert response.status_code == 200, "/me не працює"
    assert me_data['role'] == 'manager', "Роль змінилась!"

    # 3. Отримання звіту по квитках
    print("\n[3] Отримання звіту по квитках...")
    response = session.get(f'{BASE_URL}/reports/tickets')
    print(f"   Статус: {response.status_code}")
    if response.status_code == 200:
        report = response.json()
        print(f"   Всього квитків: {report.get('total_tickets', 0)}")
        print(f"   Активні: {report.get('active_tickets', 0)}")
        print(f"   Скасовані: {report.get('cancelled_tickets', 0)}")
        print(f"   Загальний дохід: {report.get('total_revenue', 0)}")
        print(f"   Учасників: {report.get('total_participants', 0)}")
        print(f"   Деталізація квитків: {len(report.get('tickets', []))} записів")
        print(f"   Статистика екскурсій: {len(report.get('excursion_stats', []))} записів")
    else:
        print(f"   Помилка: {response.json()}")
    assert response.status_code == 200, "Не вдалось отримати звіт"

    # 4. Отримання загального звіту
    print("\n[4] Отримання загального звіту...")
    response = session.get(f'{BASE_URL}/reports/summary')
    print(f"   Статус: {response.status_code}")
    if response.status_code == 200:
        summary = response.json()
        print(f"   Користувачів: {summary.get('total_users', 0)}")
        print(f"   Відгуків: {summary.get('total_reviews', 0)}")
        print(f"   Середня оцінка: {summary.get('average_rating', 0)}")
    assert response.status_code == 200, "Не вдалось отримати загальний звіт"

    # 5. Отримання списку клієнтів для чату
    print("\n[5] Отримання списку клієнтів...")
    response = session.get(f'{BASE_URL}/chat/clients')
    print(f"   Статус: {response.status_code}")
    clients = response.json()
    print(f"   Кількість клієнтів: {len(clients)}")
    assert response.status_code == 200, "Не вдалось отримати клієнтів"

    if len(clients) > 0:
        # 6. Відправка повідомлення клієнту
        print("\n[6] Відправка повідомлення клієнту...")
        response = session.post(f'{BASE_URL}/chat/messages', json={
            'receiver_id': clients[0]['id'],
            'content': 'Тестова відповідь від менеджера'
        })
        print(f"   Статус: {response.status_code}")
        if response.status_code == 201:
            print(f"   Повідомлення відправлено")
        else:
            print(f"   Помилка: {response.json()}")
        assert response.status_code == 201, "Не вдалось відправити повідомлення"

        # 7. Отримання повідомлень з клієнтом
        print("\n[7] Отримання повідомлень з клієнтом...")
        response = session.get(f'{BASE_URL}/chat/messages', params={'user_id': clients[0]['id']})
        print(f"   Статус: {response.status_code}")
        messages = response.json()
        print(f"   Кількість повідомлень: {len(messages)}")
        assert response.status_code == 200, "Не вдалось отримати повідомлення"

    print("\n[OK] Всі тести менеджера ПРОЙДЕНО!")


def test_session_persistence():
    """Тестування збереження сесії"""
    print("\n" + "="*60)
    print("ТЕСТ 3: Збереження сесії")
    print("="*60)

    session = requests.Session()

    # 1. Вхід
    print("\n[1] Вхід як client1...")
    response = session.post(f'{BASE_URL}/auth/login', json={
        'username': 'client1',
        'password': 'client123'
    })
    user_id = response.json()['user']['id']
    print(f"   ID користувача: {user_id}")

    # 2. Перевірка /me відразу після входу
    print("\n[2] Перевірка /me відразу після входу...")
    response = session.get(f'{BASE_URL}/auth/me')
    me_data_1 = response.json()
    print(f"   ID: {me_data_1['id']}, Роль: {me_data_1['role']}")

    # 3. Перевірка /me через деякий час
    print("\n[3] Перевірка /me через 2 секунди...")
    import time
    time.sleep(2)
    response = session.get(f'{BASE_URL}/auth/me')
    me_data_2 = response.json()
    print(f"   ID: {me_data_2['id']}, Роль: {me_data_2['role']}")

    # 4. Виконання операції
    print("\n[4] Створення відгуку...")
    response = session.post(f'{BASE_URL}/reviews', json={
        'content': 'Тест збереження сесії',
        'rating': 4
    })
    print(f"   Статус: {response.status_code}")

    # 5. Перевірка /me після операції
    print("\n[5] Перевірка /me після операції...")
    response = session.get(f'{BASE_URL}/auth/me')
    me_data_3 = response.json()
    print(f"   ID: {me_data_3['id']}, Роль: {me_data_3['role']}")

    # Перевірка, що ID і роль не змінились
    assert me_data_1['id'] == user_id, "ID змінився після першого /me"
    assert me_data_2['id'] == user_id, "ID змінився через 2 секунди"
    assert me_data_3['id'] == user_id, "ID змінився після операції"
    assert me_data_1['role'] == 'client', "Роль змінилась після першого /me"
    assert me_data_2['role'] == 'client', "Роль змінилась через 2 секунди"
    assert me_data_3['role'] == 'client', "Роль змінилась після операції"

    print("\n[OK] Тест збереження сесії ПРОЙДЕНО!")


if __name__ == '__main__':
    try:
        test_client_workflow()
        test_manager_workflow()
        test_session_persistence()

        print("\n" + "="*60)
        print("ВСІ ТЕСТИ УСПІШНО ПРОЙДЕНО!")
        print("="*60)

    except AssertionError as e:
        print(f"\n[FAIL] ТЕСТ ПРОВАЛЕНО: {e}")
        import traceback
        traceback.print_exc()
    except Exception as e:
        print(f"\n[ERROR] ПОМИЛКА: {e}")
        import traceback
        traceback.print_exc()
