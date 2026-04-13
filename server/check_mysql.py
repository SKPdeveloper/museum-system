# -*- coding: utf-8 -*-
"""Скрипт для перевірки підключення до MySQL та створення БД"""

import pymysql
from pymysql import Error
import sys

def check_mysql_connection():
    """Перевірити підключення до MySQL сервера"""
    print("=" * 60)
    print("ПЕРЕВІРКА ПІДКЛЮЧЕННЯ ДО MySQL")
    print("=" * 60)

    # Параметри підключення
    host = 'localhost'
    user = 'root'
    password = '1111'
    database = 'museum'

    try:
        # Спроба підключення до MySQL сервера (без БД)
        print(f"\n[1/3] Перевірка підключення до MySQL сервера...")
        print(f"      Host: {host}")
        print(f"      User: {user}")
        print(f"      Password: {'*' * len(password)}")

        connection = pymysql.connect(
            host=host,
            user=user,
            password=password
        )

        print("      ✓ Підключення до MySQL сервера успішне!")

        # Створення бази даних якщо не існує
        print(f"\n[2/3] Перевірка існування бази даних '{database}'...")
        cursor = connection.cursor()

        cursor.execute(f"SHOW DATABASES LIKE '{database}'")
        result = cursor.fetchone()

        if result:
            print(f"      ✓ База даних '{database}' вже існує")
        else:
            print(f"      ⚠ База даних '{database}' не знайдена")
            print(f"      Створюємо базу даних '{database}'...")
            cursor.execute(f"CREATE DATABASE {database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            print(f"      ✓ База даних '{database}' успішно створена!")

        # Перевірка підключення до бази даних
        print(f"\n[3/3] Перевірка підключення до бази даних '{database}'...")
        connection.select_db(database)
        print(f"      ✓ Підключення до бази даних '{database}' успішне!")

        # Показати інформацію про MySQL
        cursor.execute("SELECT VERSION()")
        version = cursor.fetchone()
        print(f"\n" + "=" * 60)
        print(f"ІНФОРМАЦІЯ ПРО MySQL СЕРВЕР")
        print("=" * 60)
        print(f"Версія MySQL: {version[0]}")

        cursor.execute("SHOW VARIABLES LIKE 'character_set_database'")
        charset = cursor.fetchone()
        print(f"Кодування БД: {charset[1]}")

        cursor.execute("SHOW VARIABLES LIKE 'collation_database'")
        collation = cursor.fetchone()
        print(f"Collation БД: {collation[1]}")

        print("=" * 60)
        print("✓ ВСІ ПЕРЕВІРКИ УСПІШНО ПРОЙДЕНІ!")
        print("=" * 60)
        print()
        print("Ваш проект готовий до роботи з MySQL!")
        print("Тепер запустіть Flask додаток командою:")
        print("  cd server && python app.py")
        print()

        cursor.close()
        connection.close()
        return True

    except Error as e:
        print(f"\n❌ ПОМИЛКА: {e}")
        print("=" * 60)
        print("МОЖЛИВІ ПРИЧИНИ ПОМИЛКИ:")
        print("=" * 60)
        print("1. MySQL сервер не запущений")
        print("   Рішення: Запустіть MySQL сервер")
        print("   - Через MySQL Workbench")
        print("   - Або через командний рядок: net start MySQL")
        print()
        print("2. Невірний пароль для користувача root")
        print("   Рішення: Перевірте пароль (зараз встановлено '1111')")
        print()
        print("3. MySQL не встановлений")
        print("   Рішення: Завантажте та встановіть MySQL:")
        print("   https://dev.mysql.com/downloads/installer/")
        print()
        print("4. Користувач root не має прав доступу")
        print("   Рішення: Надайте права користувачу root:")
        print("   GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost';")
        print("=" * 60)
        print()
        return False

    except Exception as e:
        print(f"\n❌ НЕОЧІКУВАНА ПОМИЛКА: {e}")
        return False

if __name__ == '__main__':
    success = check_mysql_connection()
    sys.exit(0 if success else 1)
