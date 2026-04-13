# -*- coding: utf-8 -*-
"""Генерація HTML звіту по тестуванню"""

import requests
import json
from datetime import datetime
import sys

BASE_URL = "http://localhost:5000/api"

def test_server():
    """Тестування сервера"""
    results = {
        'total': 0,
        'passed': 0,
        'failed': 0,
        'tests': []
    }

    tests = [
        ('GET /api/news', lambda: requests.get(f"{BASE_URL}/news")),
        ('GET /api/excursions', lambda: requests.get(f"{BASE_URL}/excursions")),
        ('GET /api/reviews', lambda: requests.get(f"{BASE_URL}/reviews")),
        ('GET /api/about', lambda: requests.get(f"{BASE_URL}/about")),
    ]

    for test_name, test_func in tests:
        results['total'] += 1
        try:
            response = test_func()
            if response.status_code == 200:
                results['passed'] += 1
                results['tests'].append({
                    'name': test_name,
                    'status': 'passed',
                    'message': f'OK - Status {response.status_code}'
                })
            else:
                results['failed'] += 1
                results['tests'].append({
                    'name': test_name,
                    'status': 'failed',
                    'message': f'Failed - Status {response.status_code}'
                })
        except Exception as e:
            results['failed'] += 1
            results['tests'].append({
                'name': test_name,
                'status': 'failed',
                'message': f'Error: {str(e)}'
            })

    return results

def generate_html_report(results):
    """Генерація HTML звіту"""

    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    html = f"""<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Звіт тестування - Музей</title>
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}

        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }}

        .container {{
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }}

        .header {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }}

        .header h1 {{
            font-size: 36px;
            margin-bottom: 10px;
        }}

        .header p {{
            font-size: 16px;
            opacity: 0.9;
        }}

        .content {{
            padding: 40px;
        }}

        .summary {{
            background: #f8f9fa;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 30px;
        }}

        .summary h2 {{
            color: #333;
            margin-bottom: 20px;
            font-size: 28px;
        }}

        .stats {{
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-top: 20px;
        }}

        .stat-card {{
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            text-align: center;
        }}

        .stat-card .number {{
            font-size: 48px;
            font-weight: bold;
            margin-bottom: 10px;
        }}

        .stat-card .label {{
            font-size: 16px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 1px;
        }}

        .stat-card.total .number {{
            color: #667eea;
        }}

        .stat-card.passed .number {{
            color: #28a745;
        }}

        .stat-card.failed .number {{
            color: #dc3545;
        }}

        .tests-section {{
            margin-top: 30px;
        }}

        .tests-section h3 {{
            color: #333;
            margin-bottom: 20px;
            font-size: 24px;
        }}

        .test-item {{
            display: flex;
            align-items: center;
            padding: 15px;
            margin: 10px 0;
            background: white;
            border-radius: 8px;
            border-left: 4px solid #ccc;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}

        .test-item.passed {{
            border-left-color: #28a745;
            background: #d4edda;
        }}

        .test-item.failed {{
            border-left-color: #dc3545;
            background: #f8d7da;
        }}

        .test-item .icon {{
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: bold;
            margin-right: 15px;
        }}

        .test-item.passed .icon {{
            background: #28a745;
            color: white;
        }}

        .test-item.failed .icon {{
            background: #dc3545;
            color: white;
        }}

        .test-item .info {{
            flex: 1;
        }}

        .test-item .name {{
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 5px;
        }}

        .test-item .message {{
            font-size: 14px;
            color: #666;
        }}

        .footer {{
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            border-top: 1px solid #dee2e6;
        }}

        .timestamp {{
            font-size: 14px;
            color: #999;
            margin-top: 10px;
        }}

        .badge {{
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: bold;
            margin-top: 20px;
        }}

        .badge.success {{
            background: #28a745;
            color: white;
        }}

        .badge.danger {{
            background: #dc3545;
            color: white;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Звіт тестування</h1>
            <p>Інформаційна система підтримки діяльності музею</p>
            <p class="timestamp">Згенеровано: {timestamp}</p>
        </div>

        <div class="content">
            <div class="summary">
                <h2>Загальна статистика</h2>

                <div class="stats">
                    <div class="stat-card total">
                        <div class="number">{results['total']}</div>
                        <div class="label">Всього тестів</div>
                    </div>
                    <div class="stat-card passed">
                        <div class="number">{results['passed']}</div>
                        <div class="label">Пройдено</div>
                    </div>
                    <div class="stat-card failed">
                        <div class="number">{results['failed']}</div>
                        <div class="label">Провалено</div>
                    </div>
                </div>

                <div style="text-align: center;">
"""

    if results['failed'] == 0:
        html += '                    <div class="badge success">✓ ВСІ ТЕСТИ ПРОЙДЕНО</div>\n'
    else:
        html += '                    <div class="badge danger">✗ ДЕЯКІ ТЕСТИ ПРОВАЛИЛИСЬ</div>\n'

    html += """                </div>
            </div>

            <div class="tests-section">
                <h3>Детальні результати</h3>
"""

    for test in results['tests']:
        status_class = test['status']
        icon = '✓' if test['status'] == 'passed' else '✗'

        html += f"""                <div class="test-item {status_class}">
                    <div class="icon">{icon}</div>
                    <div class="info">
                        <div class="name">{test['name']}</div>
                        <div class="message">{test['message']}</div>
                    </div>
                </div>
"""

    html += """            </div>
        </div>

        <div class="footer">
            <p>Автоматична система тестування</p>
            <p class="timestamp">Інформаційна система музею © 2025</p>
        </div>
    </div>
</body>
</html>"""

    return html

def main():
    print("Генерація звіту тестування...")

    try:
        results = test_server()
        html = generate_html_report(results)

        with open('test_report.html', 'w', encoding='utf-8') as f:
            f.write(html)

        print(f"✓ Звіт успішно згенеровано: test_report.html")
        print(f"  Всього тестів: {results['total']}")
        print(f"  Пройдено: {results['passed']}")
        print(f"  Провалено: {results['failed']}")

        return 0 if results['failed'] == 0 else 1

    except Exception as e:
        print(f"✗ Помилка генерації звіту: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
