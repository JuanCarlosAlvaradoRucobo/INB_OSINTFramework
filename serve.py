#!/usr/bin/env python3
"""Servidor de desarrollo para el framework OSINT.

Este script evita que se exponga tu carpeta personal cambiando al
_directorio del proyecto_ antes de iniciar el servidor HTTP.
"""

import argparse
import http.server
import os
import socketserver
import sys
import threading
import webbrowser
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description='Servidor local para OSINT Framework')
    parser.add_argument('--port', type=int, default=8000, help='Puerto para exponer la aplicación (default: 8000)')
    parser.add_argument('--no-browser', action='store_true', help='No intentes abrir el navegador automáticamente')
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent
    os.chdir(project_root)

    handler = http.server.SimpleHTTPRequestHandler

    with socketserver.TCPServer(('', args.port), handler) as httpd:
        url = f'http://localhost:{args.port}/'
        print(f'📡 Sirviendo {project_root} en {url}')
        print('Presiona Ctrl+C para detener el servidor.')

        if not args.no_browser:
            try:
                threading.Timer(1.0, lambda: webbrowser.open(url)).start()
            except Exception as exc:  # pragma: no cover
                print(f'ℹ️ No se pudo abrir el navegador automáticamente: {exc}')

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\n👋 Servidor detenido.')
            sys.exit(0)


if __name__ == '__main__':
    main()
