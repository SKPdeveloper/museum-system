# -*- coding: utf-8 -*-
import sys
from app import create_app

if __name__ == '__main__':
    print("Zapusk serveru...", flush=True)
    try:
        app, socketio = create_app()
        print("\n" + "="*50, flush=True)
        print("   Museum Server Started!", flush=True)
        print("="*50, flush=True)
        print(f"   URL: http://localhost:5001", flush=True)
        print(f"   API: http://localhost:5001/api", flush=True)
        print("="*50 + "\n", flush=True)

        # Waitress - стабільний production WSGI сервер для Windows
        from waitress import serve
        serve(app, host='0.0.0.0', port=5001, threads=4)
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr, flush=True)
        import traceback
        traceback.print_exc()
        sys.exit(1)
