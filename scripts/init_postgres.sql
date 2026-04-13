-- Скрипт ініціалізації PostgreSQL для Museum App
-- Запускати від імені суперкористувача (postgres)

-- Створення користувача
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'museum_user') THEN
        CREATE USER museum_user WITH PASSWORD 'museum_password';
    END IF;
END
$$;

-- Створення бази даних
SELECT 'CREATE DATABASE museum_db OWNER museum_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'museum_db')\gexec

-- Надання прав
GRANT ALL PRIVILEGES ON DATABASE museum_db TO museum_user;

-- Підключення до museum_db для створення розширень
\c museum_db

-- Розширення для UUID (опціонально)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Надання прав на схему public
GRANT ALL ON SCHEMA public TO museum_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO museum_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO museum_user;

-- Вивід інформації
SELECT 'PostgreSQL database museum_db initialized successfully!' as message;
