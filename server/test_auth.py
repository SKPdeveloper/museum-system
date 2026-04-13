# -*- coding: utf-8 -*-
"""Тестування аутентифікації та ролей"""

import requests

BASE_URL = 'http://localhost:5000/api'
session = requests.Session()

# Test 1: Login as client
print("=== TEST 1: Login as client ===")
response = session.post(f'{BASE_URL}/auth/login', json={
    'username': 'client1',
    'password': 'client123'
})
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
print(f"Cookies: {session.cookies.get_dict()}")

# Test 2: Check /me endpoint
print("\n=== TEST 2: Check /me endpoint ===")
response = session.get(f'{BASE_URL}/auth/me')
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test 3: Try to create review
print("\n=== TEST 3: Try to create review ===")
response = session.post(f'{BASE_URL}/reviews', json={
    'content': 'Test review',
    'rating': 5
})
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test 4: Login as manager
print("\n=== TEST 4: Login as manager ===")
session2 = requests.Session()
response = session2.post(f'{BASE_URL}/auth/login', json={
    'username': 'manager',
    'password': 'manager123'
})
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
print(f"Cookies: {session2.cookies.get_dict()}")

# Test 5: Check manager /me
print("\n=== TEST 5: Check manager /me ===")
response = session2.get(f'{BASE_URL}/auth/me')
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test 6: Manager tries to get reports
print("\n=== TEST 6: Manager tries to get reports ===")
response = session2.get(f'{BASE_URL}/reports/summary')
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
