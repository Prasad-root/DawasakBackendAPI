from pathlib import Path
import dj_database_url
import os
import environ

env = __import__('environs').Env()
env.read_env()

def service_indicators(state:str,service:str):
    print(f"NOW USING {state} - {service}")

BASE_DIR = Path(__file__).resolve().parent.parent

# DEVELOPMENT MODES
PRODUCTION = env.bool('PRODUCTION', default=True)
DEBUG = env.bool('DEBUG', default=not PRODUCTION)


SECRET_KEY = env("SECRET_KEY")

ANYMAIL = {
    "BREVO_API_KEY": env('BREVO_API_KEY'),
}

LOGIN_URL = 'login'
LOGIN_REDIRECT_URL = 'dashboard_home'
LOGOUT_REDIRECT_URL = 'login'


EMAIL_BACKEND = 'anymail.backends.brevo.EmailBackend'
ANYMAIL = {
    "BREVO_API_KEY": env('BREVO_API_KEY'),
}
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL","info.centryxit@gmail.com")


if PRODUCTION:
    ALLOWED_HOSTS = [
        "dawasakbackendapi-production.up.railway.app",
        "dawasak.centryxit.com",
    ]
else:
    ALLOWED_HOSTS = ["localhost", "127.0.0.1"]

if PRODUCTION:
    CSRF_TRUSTED_ORIGINS = [
        "https://dawasakbackendapi-production.up.railway.app",
        "https://dawasak.centryxit.com",
    ]
    CORS_ALLOWED_ORIGINS = [
        "https://dawasak.centryxit.com",
        "http://localhost:5173",
    ]
else:
    CSRF_TRUSTED_ORIGINS = ["http://localhost:8000", "http://127.0.0.1:8000"]
    CORS_ALLOW_ALL_ORIGINS = True


INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'storages',
    'anymail',
    'tickets',
    'dashboard',
]

# Session timeout
SESSION_COOKIE_AGE = 1800  # 30 minutes, in seconds
SESSION_SAVE_EVERY_REQUEST = True
SESSION_EXPIRE_AT_BROWSER_CLOSE = True  

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / "templates"],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
if PRODUCTION:
    service_indicators('PRODUCTION',"DB")
    DATABASES = {
            'default': dj_database_url.parse(env('DATABASE_URL'),conn_max_age=600,ssl_require=True)
        }
else:
    service_indicators('DEVELOPMENT',"DB")
    DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'Asia/Colombo'

USE_I18N = True

USE_TZ = True


if PRODUCTION:
    service_indicators('PRODUCTION',"Media Storage")
    STORAGES = {
        "default": {
            "BACKEND": "storages.backends.s3.S3Storage",
        },
        "staticfiles": {
            "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
        },
    }

    AWS_ACCESS_KEY_ID = env('ACCESS_KEY_ID')
    AWS_SECRET_ACCESS_KEY = env('SECRET_ACCESS_KEY')
    AWS_STORAGE_BUCKET_NAME = env('AWS_S3_BUCKET_NAME')
    AWS_ENDPOINT_URL = env('AWS_ENDPOINT_URL')
    AWS_DEFAULT_REGION = env('AWS_DEFAULT_REGION')
    AWS_DEFAULT_REGION = env('AWS_DEFAULT_REGION')
    AWS_S3_ADDRESSING_STYLE = 'path'
    AWS_DEFAULT_ACL = None
    AWS_QUERYSTRING_AUTH = True
else:
    service_indicators('DEVELOPMENT',"Media Storage")
    MEDIA_URL = "media/"
    MEDIA_ROOT = BASE_DIR / "media"

STATIC_URL = '/static/'

STATIC_ROOT = BASE_DIR / 'staticfiles'

STATICFILES_DIRS = [
    BASE_DIR / 'static',
]

if PRODUCTION:
    service_indicators('PRODUCTION',"Static Storage")
    STATICFILES_STORAGE = (
        "whitenoise.storage.CompressedManifestStaticFilesStorage"
    )

