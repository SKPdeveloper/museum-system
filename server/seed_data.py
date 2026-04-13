# -*- coding: utf-8 -*-
"""Скрипт для заповнення бази даних тестовими даними"""

from app import create_app
from models import db, User, News, Excursion, Review, Ticket, Message, Wishlist, Notification
from datetime import datetime, timedelta
import random

def seed_database():
    """Заповнити базу даних тестовими даними"""
    app, _ = create_app()

    with app.app_context():
        # Очистити існуючі дані
        print("Очищення бази даних...")
        db.drop_all()
        db.create_all()

        # ============================================
        # КОРИСТУВАЧІ
        # ============================================
        print("Створення користувачів...")

        # Менеджери
        manager1 = User(
            username='manager',
            email='manager@museum.com',
            role='manager'
        )
        manager1.set_password('manager123')
        db.session.add(manager1)

        manager2 = User(
            username='anna_curator',
            email='anna@museum.com',
            role='manager'
        )
        manager2.set_password('manager123')
        db.session.add(manager2)

        # Адміністратор
        admin = User(
            username='admin',
            email='admin@museum.com',
            role='admin'
        )
        admin.set_password('admin123')
        db.session.add(admin)

        # Клієнти
        clients_data = [
            ('Олександр', 'oleksandr@gmail.com'),
            ('Марія', 'maria@gmail.com'),
            ('Дмитро', 'dmytro@ukr.net'),
            ('Олена', 'olena@gmail.com'),
            ('Андрій', 'andriy@outlook.com'),
            ('Наталія', 'natalia@gmail.com'),
            ('Сергій', 'sergiy@ukr.net'),
            ('Катерина', 'kateryna@gmail.com'),
            ('Віктор', 'viktor@outlook.com'),
            ('Юлія', 'yulia@gmail.com'),
        ]

        clients = []
        for username, email in clients_data:
            client = User(
                username=username,
                email=email,
                role='client'
            )
            client.set_password('client123')
            db.session.add(client)
            clients.append(client)

        db.session.commit()
        print(f"Створено користувачів: {User.query.count()}")

        # ============================================
        # НОВИНИ ТА ПОДІЇ
        # ============================================
        print("Створення новин та подій...")

        news_data = [
            {
                'title': 'Відкриття виставки "Золото Скіфії"',
                'content': '''Запрошуємо на грандіозну виставку "Золото Скіфії", яка представить понад 300 унікальних артефактів з колекцій провідних музеїв України.

Ви зможете побачити:
- Золоті прикраси скіфських царів
- Зброю та обладунки воїнів
- Предмети побуту та ритуальні речі
- Унікальну пектораль IV ст. до н.е.

Виставка триватиме з 15 квітня по 15 серпня 2026 року. Вхід за загальним квитком до музею.''',
                'image_url': 'https://images.unsplash.com/photo-1566127992631-137a642a90f4?w=800',
                'days_ago': 1
            },
            {
                'title': 'Ніч музеїв 2026 - безкоштовний вхід!',
                'content': '''18 травня 2026 року наш музей приєднується до міжнародної акції "Ніч музеїв"!

Програма заходу:
- 18:00 - Відкриття, welcome-drink
- 19:00 - Екскурсія "Таємниці музейних залів"
- 20:30 - Інтерактивний квест для дорослих
- 22:00 - Концерт камерної музики
- 23:30 - Нічна екскурсія при свічках

Вхід безкоштовний! Кількість місць обмежена, реєстрація на сайті.''',
                'image_url': 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800',
                'days_ago': 2
            },
            {
                'title': 'Новий майстер-клас з іконопису',
                'content': '''Музей відкриває курс майстер-класів з традиційного іконопису під керівництвом відомого майстра Петра Гончаренка.

Ви навчитесь:
- Готувати дошку та левкас
- Працювати з сусальним золотом
- Писати лики святих за канонами
- Створювати власну ікону

Курс складається з 8 занять по 3 години. Всі матеріали включено. Запис у менеджера.''',
                'image_url': 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
                'days_ago': 3
            },
            {
                'title': 'Виставка сучасного українського мистецтва',
                'content': '''З 1 травня відкривається виставка "Нові горизонти" - колекція робіт 25 молодих українських митців.

Представлені жанри:
- Живопис (олія, акрил)
- Графіка та принти
- Скульптура
- Інсталяції
- Цифрове мистецтво

Виставка триватиме до 30 червня. Щосуботи о 15:00 - зустрічі з художниками.''',
                'image_url': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
                'days_ago': 4
            },
            {
                'title': 'Безкоштовний вхід для студентів',
                'content': '''Протягом травня та червня 2026 року студенти можуть відвідати музей безкоштовно!

Умови акції:
- Пред\'явити студентський квиток при вході
- Діє на основну експозицію
- Тимчасові виставки - 50% знижки
- Екскурсії - 30% знижки

Запрошуємо студентів усіх ВНЗ України! Культура має бути доступною для кожного.''',
                'image_url': 'https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800',
                'days_ago': 5
            },
            {
                'title': 'Лекція: Імпресіонізм - революція у мистецтві',
                'content': '''25 квітня о 18:00 запрошуємо на лекцію професора мистецтвознавства Ірини Савченко.

Теми лекції:
- Витоки імпресіонізму
- Моне, Ренуар, Дега - три погляди на світло
- Імпресіонізм в українському мистецтві
- Спадок імпресіонізму в сучасному мистецтві

Після лекції - дискусія та автограф-сесія. Вхід вільний, реєстрація обов\'язкова.''',
                'image_url': 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
                'days_ago': 6
            },
            {
                'title': 'Дитячий фестиваль "Маленький художник"',
                'content': '''1-2 червня музей перетворюється на творчу майстерню для дітей!

Програма фестивалю:
- Майстер-класи з малювання
- Ліплення з глини
- Створення коллажів
- Театралізовані екскурсії
- Квести по музею
- Конкурс дитячих малюнків з призами

Вік учасників: 5-14 років. Реєстрація відкрита!''',
                'image_url': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
                'days_ago': 7
            },
            {
                'title': 'Реставрація картини Репіна завершена',
                'content': '''Після двох років кропіткої роботи реставратори музею завершили відновлення картини Іллі Репіна "Запорожці пишуть листа турецькому султанові" (копія 1893 року).

Що було зроблено:
- Укріплення красочного шару
- Видалення пізніших записів
- Відновлення авторського колориту
- Консервація полотна

Картина повертається в експозицію 20 квітня. Запрошуємо на презентацію!''',
                'image_url': 'https://images.unsplash.com/photo-1577720643272-265f09367456?w=800',
                'days_ago': 8
            },
            {
                'title': 'Концерт класичної музики в музеї',
                'content': '''Камерний оркестр "Київські солісти" виступить у Великій залі музею з програмою "Музика та живопис".

У програмі:
- Вівальді "Пори року"
- Моцарт Серенада №13
- Шуберт "Смерть і дівчина"
- Українські класики

Концерт відбудеться 10 травня о 19:00. Квитки у касі музею та онлайн.''',
                'image_url': 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
                'days_ago': 10
            },
            {
                'title': 'Оновлення постійної експозиції',
                'content': '''Музей завершив масштабне оновлення залів постійної експозиції!

Що нового:
- Сучасне LED-освітлення
- Інтерактивні інформаційні панелі
- QR-коди біля кожного експонату
- Аудіогіди українською та англійською
- Зона відпочинку з кав\'ярнею

Запрошуємо оцінити оновлений музей!''',
                'image_url': 'https://images.unsplash.com/photo-1566127992631-137a642a90f4?w=800',
                'days_ago': 12
            },
            {
                'title': 'Тематичний тиждень "Бароко в Україні"',
                'content': '''З 5 по 12 травня - тиждень, присвячений українському бароко.

Програма:
- Понеділок: лекція "Козацьке бароко"
- Вівторок: екскурсія "Іконопис ХVII століття"
- Середа: майстер-клас з писанкарства
- Четвер: показ фільму "Мазепа"
- П\'ятниця: концерт барокової музики
- Субота: квест "Знайди скарби гетьмана"
- Неділя: ярмарок народних ремесел

Вхід на всі події за загальним квитком!''',
                'image_url': 'https://images.unsplash.com/photo-1577720643272-265f09367456?w=800',
                'days_ago': 14
            },
            {
                'title': 'Фотовиставка "Україна з висоти"',
                'content': '''Унікальна фотовиставка аерофотографій від відомого фотографа Максима Коваленка.

100 фотографій показують красу України з висоти пташиного польоту:
- Карпати та Кримські гори
- Дніпро та його притоки
- Історичні міста
- Заповідники та національні парки

Виставка працює з 20 квітня по 20 липня у Східному крилі музею.''',
                'image_url': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
                'days_ago': 15
            },
        ]

        for news_item in news_data:
            news = News(
                title=news_item['title'],
                content=news_item['content'],
                image_url=news_item['image_url'],
                author_id=manager1.id,
                created_at=datetime.utcnow() - timedelta(days=news_item['days_ago'])
            )
            db.session.add(news)

        db.session.commit()
        print(f"Створено новин: {News.query.count()}")

        # ============================================
        # ЕКСКУРСІЇ
        # ============================================
        print("Створення екскурсій...")

        excursions_data = [
            {
                'title': 'Основна оглядова екскурсія',
                'description': 'Класична екскурсія по всіх залах музею. Ви познайомитесь з історією мистецтва від давніх часів до сучасності, побачите шедеври українських та світових майстрів. Професійний екскурсовод розкаже захоплюючі історії про кожен експонат.',
                'duration': 90,
                'price': 150.00,
                'max_people': 20,
                'image_url': 'https://images.unsplash.com/photo-1577301329511-a8a3cf9d9682?w=800',
                'category': 'art',
                'tags': ['guided', 'classic', 'all-ages'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Екскурсія для дітей "Пригоди в музеї"',
                'description': 'Інтерактивна екскурсія-квест для дітей 6-12 років. Маленькі дослідники шукатимуть сховані символи, розгадуватимуть загадки та дізнаються про мистецтво у формі гри. Кожна дитина отримає пам\'ятний сертифікат!',
                'duration': 60,
                'price': 100.00,
                'max_people': 15,
                'image_url': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
                'category': 'family',
                'tags': ['children', 'interactive', 'quest'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Майстер-клас з реставрації',
                'description': 'Унікальна можливість зазирнути за лаштунки музею! Ви побуваєте в реставраційній майстерні, побачите, як відновлюють старовинні картини та ікони, спробуєте базові техніки реставрації під керівництвом професіонала.',
                'duration': 120,
                'price': 350.00,
                'max_people': 8,
                'image_url': 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
                'category': 'masterclass',
                'tags': ['hands-on', 'professional', 'exclusive'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Нічна екскурсія з ліхтариками',
                'description': 'Романтична вечірня екскурсія в особливій атмосфері. При світлі ліхтарів картини набувають містичного вигляду. Екскурсовод розповість легенди та таємниці музею, які не почуєте вдень. Включено келих шампанського.',
                'duration': 75,
                'price': 250.00,
                'max_people': 12,
                'image_url': 'https://images.unsplash.com/photo-1513531926349-466f15ec8cc7?w=800',
                'category': 'special',
                'tags': ['romantic', 'evening', 'adults-only'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Українське бароко: глибоке занурення',
                'description': 'Спеціалізована екскурсія для поціновувачів українського мистецтва XVII-XVIII століть. Детальний аналіз ікон, портретів козацької старшини, церковного начиння. Для тих, хто хоче зрозуміти глибинні смисли барокової епохи.',
                'duration': 120,
                'price': 200.00,
                'max_people': 15,
                'image_url': 'https://images.unsplash.com/photo-1577720643272-265f09367456?w=800',
                'category': 'history',
                'tags': ['specialized', 'baroque', 'ukrainian'],
                'difficulty': 'expert'
            },
            {
                'title': 'Імпресіоністи та їх спадок',
                'description': 'Подорож світом імпресіонізму: від французьких майстрів до українських послідовників. Ви дізнаєтесь, як революція кольору та світла змінила мистецтво назавжди, побачите рідкісні роботи з музейної колекції.',
                'duration': 90,
                'price': 180.00,
                'max_people': 18,
                'image_url': 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
                'category': 'art',
                'tags': ['impressionism', 'painting', 'guided'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Майстер-клас: малюємо як імпресіоністи',
                'description': 'Практичний майстер-клас з живопису в техніці імпресіонізму. Ви створите власну картину під керівництвом професійного художника. Всі матеріали включено, а готову роботу заберете з собою!',
                'duration': 150,
                'price': 450.00,
                'max_people': 10,
                'image_url': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
                'category': 'masterclass',
                'tags': ['painting', 'hands-on', 'creative'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Скіфське золото: таємниці степових царів',
                'description': 'Спеціальна екскурсія по виставці скіфських артефактів. Золоті прикраси, зброя, ритуальні предмети - кожен експонат має свою історію. Екскурсовод-археолог розповість про життя та вірування скіфів.',
                'duration': 75,
                'price': 180.00,
                'max_people': 20,
                'image_url': 'https://images.unsplash.com/photo-1566127992631-137a642a90f4?w=800',
                'category': 'history',
                'tags': ['archaeology', 'gold', 'scythians'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Фотосесія в музеї',
                'description': 'Ексклюзивна можливість провести фотосесію серед шедеврів мистецтва! Включено 2 години в музеї поза робочими годинами, допомогу з вибором локацій, дозвіл на професійну зйомку.',
                'duration': 120,
                'price': 1500.00,
                'max_people': 5,
                'image_url': 'https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800',
                'category': 'special',
                'tags': ['photography', 'exclusive', 'private'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Сімейна недільна екскурсія',
                'description': 'Ідеальний варіант для сімейного відпочинку! Екскурсія розрахована на батьків з дітьми різного віку. Цікаво буде всім: інтерактивні елементи для малечі та глибокий зміст для дорослих.',
                'duration': 75,
                'price': 120.00,
                'max_people': 25,
                'image_url': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
                'category': 'family',
                'tags': ['family', 'sunday', 'all-ages'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Аудіотур "Музей у навушниках"',
                'description': 'Самостійна екскурсія з аудіогідом. Ви отримаєте навушники та планшет з інтерактивною картою. Слухайте цікаві історії про експонати у власному темпі, зупиняйтесь біля улюблених картин.',
                'duration': 60,
                'price': 80.00,
                'max_people': 50,
                'image_url': 'https://images.unsplash.com/photo-1577301329511-a8a3cf9d9682?w=800',
                'category': 'art',
                'tags': ['self-guided', 'audio', 'flexible'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Вечір поезії в музеї',
                'description': 'Особливий формат: поєднання мистецтва та слова. Відомі поети читатимуть вірші, натхненні картинами музею. Ви побачите експонати очима митців слова. Включено легкі закуски та напої.',
                'duration': 90,
                'price': 220.00,
                'max_people': 30,
                'image_url': 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
                'category': 'special',
                'tags': ['poetry', 'evening', 'cultural'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Квест "Викрадач мистецтва"',
                'description': 'Захоплюючий квест для дорослих! Ви - детективи, які мають знайти викрадену картину. Розгадуйте загадки, шукайте підказки серед експонатів, знайдіть "злочинця" за 90 хвилин!',
                'duration': 90,
                'price': 280.00,
                'max_people': 10,
                'image_url': 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800',
                'category': 'special',
                'tags': ['quest', 'detective', 'interactive'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Сучасне українське мистецтво',
                'description': 'Екскурсія по залах сучасного мистецтва: від авангарду до наших днів. Інсталяції, відео-арт, концептуальне мистецтво - зрозумійте сучасних митців разом з нашим куратором.',
                'duration': 75,
                'price': 160.00,
                'max_people': 15,
                'image_url': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
                'category': 'art',
                'tags': ['contemporary', 'ukrainian', 'avant-garde'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'VIP-тур з директором музею',
                'description': 'Ексклюзивний тур у супроводі директора музею. Ви побачите закриті для публіки фонди, дізнаєтесь про роботу музею зсередини, отримаєте унікальні інсайти та пам\'ятні подарунки.',
                'duration': 120,
                'price': 2000.00,
                'max_people': 4,
                'image_url': 'https://images.unsplash.com/photo-1577720643272-265f09367456?w=800',
                'category': 'special',
                'tags': ['vip', 'exclusive', 'behind-scenes'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Йога серед картин',
                'description': 'Незвичайний формат: ранкова йога в музейній залі серед шедеврів живопису. Поєднання фізичної практики та естетичного задоволення. Приходьте зі своїм килимком або візьміть наш.',
                'duration': 60,
                'price': 200.00,
                'max_people': 15,
                'image_url': 'https://images.unsplash.com/photo-1577301329511-a8a3cf9d9682?w=800',
                'category': 'special',
                'tags': ['yoga', 'wellness', 'morning'],
                'difficulty': 'beginner'
            },
        ]

        excursions = []
        for exc_data in excursions_data:
            exc = Excursion(
                title=exc_data['title'],
                description=exc_data['description'],
                duration=exc_data['duration'],
                price=exc_data['price'],
                max_people=exc_data['max_people'],
                image_url=exc_data['image_url'],
                category=exc_data['category'],
                tags=exc_data['tags'],
                difficulty=exc_data['difficulty']
            )
            db.session.add(exc)
            excursions.append(exc)

        db.session.commit()
        print(f"Створено екскурсій: {Excursion.query.count()}")

        # ============================================
        # ВІДГУКИ
        # ============================================
        print("Створення відгуків...")

        reviews_data = [
            {'content': 'Чудовий музей! Дуже цікава експозиція та професійні екскурсоводи. Особливо вразила колекція українського живопису. Обов\'язково прийду ще раз!', 'rating': 5, 'days_ago': 1},
            {'content': 'Брали екскурсію для дітей - діти в захваті! Квест був дуже цікавим, діти шукали підказки по всьому музею. Окреме спасибі екскурсоводу Марині!', 'rating': 5, 'days_ago': 2},
            {'content': 'Гарне місце для культурного відпочинку. Хотілося б більше місць для сидіння та трохи нижчі ціни на екскурсії, але загалом дуже задоволений.', 'rating': 4, 'days_ago': 3},
            {'content': 'Нічна екскурсія - це щось неймовірне! Атмосфера просто магічна. Шампанське, свічки, загадкові історії - романтичний вечір вдався на славу.', 'rating': 5, 'days_ago': 4},
            {'content': 'Відвідали музей вперше і залишились у захваті. Оновлена експозиція виглядає сучасно, QR-коди біля експонатів - дуже зручно!', 'rating': 5, 'days_ago': 5},
            {'content': 'Майстер-клас з реставрації - унікальний досвід! Дізнались багато нового про роботу реставраторів. Трохи дорого, але варте того.', 'rating': 5, 'days_ago': 6},
            {'content': 'Класний музей, але в суботу було дуже багато людей. Раджу приходити в будні дні для спокійного огляду.', 'rating': 4, 'days_ago': 7},
            {'content': 'Приїхали спеціально заради виставки скіфського золота. Експонати вражають! Екскурсовод розповідав дуже цікаво.', 'rating': 5, 'days_ago': 8},
            {'content': 'Взяли сімейну недільну екскурсію. І дітям, і нам було цікаво. Екскурсовод чудово знаходить підхід до різних вікових груп.', 'rating': 5, 'days_ago': 9},
            {'content': 'Аудіогід - чудова ідея для тих, хто любить все оглядати у власному темпі. Якість звуку відмінна, тексти цікаві.', 'rating': 4, 'days_ago': 10},
            {'content': 'Були на вечорі поезії - дуже незвичний формат! Поезія в оточенні картин створює особливу атмосферу. Чекаємо на наступні заходи.', 'rating': 5, 'days_ago': 11},
            {'content': 'Квест "Викрадач мистецтва" - найкраще, що ми робили за останній час! Адреналін, загадки, цікаві факти про картини. Рекомендую!', 'rating': 5, 'days_ago': 12},
            {'content': 'Екскурсія по сучасному мистецтву допомогла зрозуміти те, що раніше здавалось незрозумілим. Куратор пояснює дуже доступно.', 'rating': 5, 'days_ago': 13},
            {'content': 'Музей чудовий, але кав\'ярня могла б бути кращою. Вибір напоїв та десертів обмежений. Сподіваюсь, це виправлять.', 'rating': 4, 'days_ago': 14},
            {'content': 'Йога серед картин - це щось особливе! Ранковий спокій, красиві полотна навколо... Найкращий спосіб почати день.', 'rating': 5, 'days_ago': 15},
            {'content': 'Відвідали з групою іноземних колег. Є екскурсії англійською - дуже зручно! Колеги були вражені українським мистецтвом.', 'rating': 5, 'days_ago': 16},
            {'content': 'Майстер-клас з малювання - це просто фантастика! Ніколи не думав, що зможу намалювати щось гарне. Забрав картину додому!', 'rating': 5, 'days_ago': 17},
            {'content': 'Хороший музей, але варто було б оновити таблички біля деяких експонатів - текст дрібний і важко читати.', 'rating': 4, 'days_ago': 18},
            {'content': 'Дякую за безкоштовний вхід для студентів! Нарешті можу відвідувати музей частіше. Культура має бути доступною!', 'rating': 5, 'days_ago': 19},
            {'content': 'Екскурсія про українське бароко - справжнє відкриття! Стільки нового дізнались про нашу історію та культуру.', 'rating': 5, 'days_ago': 20},
            {'content': 'Приводили школярів на екскурсію. Все організовано чудово, діти були зацікавлені. Дякуємо за професіоналізм!', 'rating': 5, 'days_ago': 21},
            {'content': 'Музей невеликий, але дуже якісний. Кожен експонат підібраний з любов\'ю. Видно, що працюють справжні фахівці.', 'rating': 5, 'days_ago': 22},
        ]

        for i, review_data in enumerate(reviews_data):
            review = Review(
                content=review_data['content'],
                rating=review_data['rating'],
                user_id=clients[i % len(clients)].id,
                is_verified=random.choice([True, False]),
                created_at=datetime.utcnow() - timedelta(days=review_data['days_ago'])
            )
            db.session.add(review)

        db.session.commit()
        print(f"Створено відгуків: {Review.query.count()}")

        # ============================================
        # КВИТКИ
        # ============================================
        print("Створення квитків...")

        tickets_data = [
            {'exc_idx': 0, 'client_idx': 0, 'people': 2, 'days_future': 7, 'status': 'active'},
            {'exc_idx': 1, 'client_idx': 1, 'people': 4, 'days_future': 5, 'status': 'active'},
            {'exc_idx': 2, 'client_idx': 2, 'people': 1, 'days_future': 10, 'status': 'active'},
            {'exc_idx': 3, 'client_idx': 3, 'people': 2, 'days_future': 14, 'status': 'active'},
            {'exc_idx': 4, 'client_idx': 4, 'people': 3, 'days_future': 3, 'status': 'active'},
            {'exc_idx': 5, 'client_idx': 5, 'people': 2, 'days_future': 8, 'status': 'active'},
            {'exc_idx': 6, 'client_idx': 6, 'people': 1, 'days_future': 12, 'status': 'active'},
            {'exc_idx': 7, 'client_idx': 7, 'people': 5, 'days_future': 6, 'status': 'active'},
            {'exc_idx': 8, 'client_idx': 8, 'people': 2, 'days_future': 15, 'status': 'active'},
            {'exc_idx': 9, 'client_idx': 9, 'people': 6, 'days_future': 4, 'status': 'active'},
            # Минулі квитки
            {'exc_idx': 0, 'client_idx': 0, 'people': 3, 'days_future': -5, 'status': 'active'},
            {'exc_idx': 1, 'client_idx': 1, 'people': 2, 'days_future': -10, 'status': 'active'},
            {'exc_idx': 2, 'client_idx': 2, 'people': 1, 'days_future': -3, 'status': 'active'},
            {'exc_idx': 3, 'client_idx': 3, 'people': 2, 'days_future': -7, 'status': 'active'},
            {'exc_idx': 4, 'client_idx': 4, 'people': 4, 'days_future': -14, 'status': 'active'},
            # Скасовані
            {'exc_idx': 5, 'client_idx': 5, 'people': 2, 'days_future': 2, 'status': 'cancelled'},
            {'exc_idx': 6, 'client_idx': 6, 'people': 1, 'days_future': 5, 'status': 'cancelled'},
        ]

        for ticket_data in tickets_data:
            exc = excursions[ticket_data['exc_idx']]
            ticket = Ticket(
                excursion_id=exc.id,
                user_id=clients[ticket_data['client_idx']].id,
                people_count=ticket_data['people'],
                total_price=exc.price * ticket_data['people'],
                visit_date=datetime.utcnow() + timedelta(days=ticket_data['days_future']),
                status=ticket_data['status'],
                qr_code=f'QR-{random.randint(100000, 999999)}'
            )
            db.session.add(ticket)

        db.session.commit()
        print(f"Створено квитків: {Ticket.query.count()}")

        # ============================================
        # ПОВІДОМЛЕННЯ
        # ============================================
        print("Створення повідомлень...")

        messages_data = [
            # Діалог 1
            {'sender': clients[0], 'receiver': manager1, 'content': 'Доброго дня! Чи можна придбати квитки на групову екскурсію на 15 осіб?', 'hours_ago': 48},
            {'sender': manager1, 'receiver': clients[0], 'content': 'Доброго дня! Так, звичайно. Яку екскурсію ви розглядаєте і на яку дату?', 'hours_ago': 47},
            {'sender': clients[0], 'receiver': manager1, 'content': 'Нас цікавить "Основна оглядова екскурсія" на наступну суботу.', 'hours_ago': 46},
            {'sender': manager1, 'receiver': clients[0], 'content': 'Чудово! На суботу є вільний слот о 14:00. Для груп від 10 осіб діє знижка 15%. Бронюємо?', 'hours_ago': 45},
            {'sender': clients[0], 'receiver': manager1, 'content': 'Так, бронюйте! Як можна оплатити?', 'hours_ago': 44},
            {'sender': manager1, 'receiver': clients[0], 'content': 'Оплата можлива онлайн на сайті або в касі музею. Я вам надішлю посилання для оплати. Дякую за вибір нашого музею!', 'hours_ago': 43},

            # Діалог 2
            {'sender': clients[1], 'receiver': manager1, 'content': 'Привіт! Хочу записати дочку на майстер-клас з малювання. Їй 8 років, чи підійде?', 'hours_ago': 24},
            {'sender': manager1, 'receiver': clients[1], 'content': 'Вітаю! Майстер-клас з малювання розрахований на всі віки, 8 років - ідеальний вік для початку! Найближчий - в суботу о 11:00.', 'hours_ago': 23},
            {'sender': clients[1], 'receiver': manager1, 'content': 'Чудово! А що потрібно брати з собою?', 'hours_ago': 22},
            {'sender': manager1, 'receiver': clients[1], 'content': 'Ми надаємо всі матеріали: фарби, пензлі, полотна. Рекомендуємо одягнути щось, що не шкода забруднити, або візьміть фартух.', 'hours_ago': 21},

            # Діалог 3
            {'sender': clients[2], 'receiver': manager2, 'content': 'Доброго дня! Чи є у вас екскурсії англійською мовою?', 'hours_ago': 72},
            {'sender': manager2, 'receiver': clients[2], 'content': 'Доброго дня! Так, ми проводимо екскурсії англійською. Потрібно забронювати за 3 дні. Яка дата вас цікавить?', 'hours_ago': 71},
            {'sender': clients[2], 'receiver': manager2, 'content': 'Нас буде 8 осіб, колеги з Німеччини. Хотіли б 25 квітня.', 'hours_ago': 70},
            {'sender': manager2, 'receiver': clients[2], 'content': 'Чудово! 25 квітня є вільний слот о 15:00. Рекомендую "Основну оглядову екскурсію" - вона дає повне уявлення про музей.', 'hours_ago': 69},

            # Діалог 4
            {'sender': clients[3], 'receiver': manager1, 'content': 'Здрастуйте! Хочу скасувати квиток на завтра, захворіла. Чи можна повернути кошти?', 'hours_ago': 12},
            {'sender': manager1, 'receiver': clients[3], 'content': 'Добрий день! Так, при скасуванні за 24 години ми повертаємо 100% коштів. Вкажіть, будь ласка, номер квитка.', 'hours_ago': 11},
            {'sender': clients[3], 'receiver': manager1, 'content': 'Номер квитка QR-567890. Дякую за розуміння!', 'hours_ago': 10},
            {'sender': manager1, 'receiver': clients[3], 'content': 'Квиток скасовано, кошти повернуться протягом 3-5 робочих днів. Одужуйте та чекаємо вас знову!', 'hours_ago': 9},

            # Діалог 5
            {'sender': clients[4], 'receiver': manager2, 'content': 'Добрий день! Чи можна замовити VIP-тур на день народження? Нас буде 4 особи.', 'hours_ago': 96},
            {'sender': manager2, 'receiver': clients[4], 'content': 'Вітаю! Звичайно! VIP-тур - чудова ідея для свята. Ми можемо додати святкові елементи: шампанське, торт, квіти.', 'hours_ago': 95},
            {'sender': clients[4], 'receiver': manager2, 'content': 'Це було б чудово! Скільки коштуватиме повний пакет?', 'hours_ago': 94},
            {'sender': manager2, 'receiver': clients[4], 'content': 'VIP-тур 2000 грн + святковий пакет 1500 грн = 3500 грн за 4 особи. Тривалість 2 години + фото на згадку.', 'hours_ago': 93},
        ]

        for msg_data in messages_data:
            msg = Message(
                sender_id=msg_data['sender'].id,
                receiver_id=msg_data['receiver'].id,
                content=msg_data['content'],
                is_read=msg_data['hours_ago'] > 24,
                created_at=datetime.utcnow() - timedelta(hours=msg_data['hours_ago'])
            )
            db.session.add(msg)

        db.session.commit()
        print(f"Створено повідомлень: {Message.query.count()}")

        # ============================================
        # WISHLIST (ОБРАНЕ)
        # ============================================
        print("Створення списків обраного...")

        for i, client in enumerate(clients[:5]):
            # Кожен клієнт додає 2-4 екскурсії в обране
            random_excursions = random.sample(excursions, random.randint(2, 4))
            for exc in random_excursions:
                wishlist_item = Wishlist(
                    user_id=client.id,
                    excursion_id=exc.id,
                    created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30))
                )
                db.session.add(wishlist_item)

        db.session.commit()
        print(f"Створено елементів обраного: {Wishlist.query.count()}")

        # ============================================
        # СПОВІЩЕННЯ
        # ============================================
        print("Створення сповіщень...")

        notifications_data = [
            {'type': 'new_excursion', 'title': 'Нова екскурсія!', 'message': 'Тепер доступна нова екскурсія "Йога серед картин". Забронюйте першими!', 'link': '/excursions'},
            {'type': 'promo', 'title': 'Знижка 20%', 'message': 'Тільки цього тижня - знижка 20% на всі нічні екскурсії!', 'link': '/excursions'},
            {'type': 'reminder', 'title': 'Нагадування', 'message': 'Ваша екскурсія "Основна оглядова" відбудеться завтра о 14:00.', 'link': '/tickets'},
            {'type': 'new_excursion', 'title': 'Оновлення', 'message': 'Виставка "Золото Скіфії" - нові експонати! Встигніть побачити.', 'link': '/news'},
            {'type': 'chat_message', 'title': 'Нове повідомлення', 'message': 'Менеджер відповів на ваше запитання в чаті.', 'link': '/chat'},
        ]

        for client in clients:
            # Кожен клієнт отримує 2-3 сповіщення
            for notif_data in random.sample(notifications_data, random.randint(2, 3)):
                notification = Notification(
                    user_id=client.id,
                    type=notif_data['type'],
                    title=notif_data['title'],
                    message=notif_data['message'],
                    link=notif_data['link'],
                    is_read=random.choice([True, False]),
                    created_at=datetime.utcnow() - timedelta(days=random.randint(0, 7))
                )
                db.session.add(notification)

        db.session.commit()
        print(f"Створено сповіщень: {Notification.query.count()}")

        # ============================================
        # ПІДСУМОК
        # ============================================
        print("\n" + "=" * 60)
        print("  БАЗА ДАНИХ УСПІШНО ЗАПОВНЕНА!")
        print("=" * 60)
        print(f"\n  Користувачів:     {User.query.count()}")
        print(f"  Новин:            {News.query.count()}")
        print(f"  Екскурсій:        {Excursion.query.count()}")
        print(f"  Відгуків:         {Review.query.count()}")
        print(f"  Квитків:          {Ticket.query.count()}")
        print(f"  Повідомлень:      {Message.query.count()}")
        print(f"  Обраного:         {Wishlist.query.count()}")
        print(f"  Сповіщень:        {Notification.query.count()}")

        print("\n" + "-" * 60)
        print("  ТЕСТОВI ОБЛИКОВI ЗАПИСИ:")
        print("-" * 60)

        print("\n  АДМIНIСТРАТОР:")
        print("  -------------")
        print("  Username: admin")
        print("  Password: admin123")
        print("  Email: admin@museum.com")

        print("\n  МЕНЕДЖЕРИ:")
        print("  -------------")
        print("  1) Username: manager")
        print("     Password: manager123")
        print("     Email: manager@museum.com")
        print("\n  2) Username: anna_curator")
        print("     Password: manager123")
        print("     Email: anna@museum.com")

        print("\n  КЛIЄНТИ:")
        print("  -------------")
        print("  Username: Олександр, Марiя, Дмитро, Олена, Андрiй,")
        print("            Наталiя, Сергiй, Катерина, Вiктор, Юлiя")
        print("  Password: client123 (для всiх)")
        print("=" * 60 + "\n")

if __name__ == '__main__':
    seed_database()
