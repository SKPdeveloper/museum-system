# -*- coding: utf-8 -*-
"""Скрипт міграції даних з MySQL/SQLite на PostgreSQL"""

import os
import sys
from datetime import datetime

# Додаємо server до path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'server'))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# URL джерела (MySQL або SQLite)
SOURCE_DB_URL = os.getenv('SOURCE_DATABASE_URL', 'sqlite:///server/museum.db')

# URL призначення (PostgreSQL)
TARGET_DB_URL = os.getenv(
    'DATABASE_URL',
    'postgresql://museum_user:museum_password@localhost:5432/museum_db'
)

# Таблиці для міграції в порядку залежностей
TABLES = [
    'users',
    'news',
    'excursions',
    'reviews',
    'tickets',
    'messages'
]


def migrate_table(source_session, target_session, table_name):
    """Мігрувати дані однієї таблиці"""
    print(f"  Мігрую таблицю: {table_name}...")

    # Отримати всі записи з джерела
    result = source_session.execute(text(f"SELECT * FROM {table_name}"))
    rows = result.fetchall()
    columns = result.keys()

    if not rows:
        print(f"    Таблиця {table_name} порожня, пропускаю")
        return 0

    # Підготувати INSERT запит
    col_names = ', '.join(columns)
    placeholders = ', '.join([f':{col}' for col in columns])
    insert_sql = f"INSERT INTO {table_name} ({col_names}) VALUES ({placeholders})"

    # Вставити кожен запис
    count = 0
    for row in rows:
        row_dict = dict(zip(columns, row))
        try:
            target_session.execute(text(insert_sql), row_dict)
            count += 1
        except Exception as e:
            print(f"    Помилка вставки запису: {e}")

    target_session.commit()
    print(f"    Мігровано {count} записів")
    return count


def reset_sequences(target_session):
    """Оновити послідовності PostgreSQL після міграції"""
    print("\n  Оновлюю послідовності...")
    for table in TABLES:
        try:
            target_session.execute(text(f"""
                SELECT setval(pg_get_serial_sequence('{table}', 'id'),
                       COALESCE(MAX(id), 1)) FROM {table}
            """))
        except Exception as e:
            print(f"    Не вдалося оновити послідовність для {table}: {e}")
    target_session.commit()


def main():
    """Головна функція міграції"""
    print("=" * 50)
    print("  Міграція даних на PostgreSQL")
    print("=" * 50)
    print(f"\n  Джерело: {SOURCE_DB_URL}")
    print(f"  Призначення: {TARGET_DB_URL}\n")

    # Підключення до баз даних
    try:
        source_engine = create_engine(SOURCE_DB_URL)
        target_engine = create_engine(TARGET_DB_URL)
    except Exception as e:
        print(f"Помилка підключення: {e}")
        sys.exit(1)

    SourceSession = sessionmaker(bind=source_engine)
    TargetSession = sessionmaker(bind=target_engine)

    source_session = SourceSession()
    target_session = TargetSession()

    try:
        # Перевірка підключення
        source_session.execute(text("SELECT 1"))
        target_session.execute(text("SELECT 1"))
        print("  Підключення успішне!\n")

        # Міграція таблиць
        total_records = 0
        for table in TABLES:
            try:
                count = migrate_table(source_session, target_session, table)
                total_records += count
            except Exception as e:
                print(f"    Помилка міграції {table}: {e}")

        # Оновлення послідовностей
        reset_sequences(target_session)

        print("\n" + "=" * 50)
        print(f"  Міграцію завершено! Всього записів: {total_records}")
        print("=" * 50)

    except Exception as e:
        print(f"\nКритична помилка: {e}")
        target_session.rollback()
        sys.exit(1)

    finally:
        source_session.close()
        target_session.close()


if __name__ == '__main__':
    main()
