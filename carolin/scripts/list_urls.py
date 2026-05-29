import os
import sys
# pyrefly: ignore [missing-import]
import django

# Resolve the root path dynamically (one directory level up from 'scripts/')
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carolin.settings')
sys.path.insert(0, ROOT_DIR)
django.setup()

# pyrefly: ignore [missing-import]
from django.urls import get_resolver

def show_urls(patterns, prefix=''):
    for pattern in patterns:
        if hasattr(pattern, 'url_patterns'):
            show_urls(pattern.url_patterns, prefix + str(pattern.pattern))
        else:
            print(f'{prefix}{pattern.pattern}')

urlpatterns = get_resolver().url_patterns
show_urls(urlpatterns)
