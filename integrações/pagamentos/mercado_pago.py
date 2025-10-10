import mercadopago
from config import Config

def criar_pagamento_mercado_pago(pedido_data):
    sdk = mercadopago.SDK(Config.MERCADO_PAGO_TOKEN)
    
    preference_data = {
        "items": pedido_data['itens'],
        "back_urls": {
            "success": f"{Config.BASE_URL}/pagamento/success",
            "failure": f"{Config.BASE_URL}/pagamento/failure", 
            "pending": f"{Config.BASE_URL}/pagamento/pending"
        },
        "auto_return": "approved",
        "notification_url": f"{Config.BASE_URL}/api/webhook/mercado-pago"
    }
    
    preference_response = sdk.preference().create(preference_data)
    return preference_response["response"]