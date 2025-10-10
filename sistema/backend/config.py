import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.getenv('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
    MYSQL_DB = os.getenv('MYSQL_DB', 'transmutar_velas')
    MYSQL_PORT = os.getenv('MYSQL_PORT', '3306')
    MERCADO_PAGO_TOKEN = os.getenv('MERCADO_PAGO_TOKEN', 'TEST-12345678901234567890123456789012')
    SECRET_KEY = os.getenv('SECRET_KEY', 'chave-secreta-transmutar-velas-2024')