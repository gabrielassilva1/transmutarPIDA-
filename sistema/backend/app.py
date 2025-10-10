from flask import Flask, jsonify, request
from flask_cors import CORS
from models import Produto, Pedido, Usuario
import mercadopago
from config import Config

app = Flask(__name__)
CORS(app)
app.config.from_object(Config)

# Rotas da API
@app.route('/')
def home():
    return jsonify({
        "message": "API Transmutar Velas Online", 
        "status": "ativa",
        "version": "1.0"
    })

# Produtos
@app.route('/api/produtos', methods=['GET'])
def get_produtos():
    try:
        produtos = Produto.get_all()
        return jsonify(produtos)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/produtos/<int:id>', methods=['GET'])
def get_produto(id):
    try:
        produto = Produto.get_by_id(id)
        if produto:
            return jsonify(produto)
        return jsonify({"error": "Produto não encontrado"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/produtos/categoria/<string:categoria>', methods=['GET'])
def get_produtos_por_categoria(categoria):
    try:
        produtos = Produto.get_by_categoria(categoria)
        return jsonify(produtos)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Usuários
@app.route('/api/usuarios/cadastro', methods=['POST'])
def cadastrar_usuario():
    try:
        data = request.json
        
        # Validar campos obrigatórios
        if not data.get('nome') or not data.get('email') or not data.get('senha'):
            return jsonify({"error": "Nome, email e senha são obrigatórios"}), 400
        
        # Verificar se email já existe
        if Usuario.get_by_email(data['email']):
            return jsonify({"error": "Email já cadastrado"}), 400
        
        # Criar usuário
        usuario_id = Usuario.create(
            data['nome'],
            data['email'],
            data['senha'],
            data.get('telefone'),
            data.get('endereco')
        )
        
        if usuario_id:
            return jsonify({
                "usuario_id": usuario_id, 
                "message": "Usuário criado com sucesso"
            })
        else:
            return jsonify({"error": "Erro ao criar usuário"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/usuarios/login', methods=['POST'])
def login_usuario():
    try:
        data = request.json
        
        if not data.get('email') or not data.get('senha'):
            return jsonify({"error": "Email e senha são obrigatórios"}), 400
            
        usuario = Usuario.login(data['email'], data['senha'])
        
        if usuario:
            return jsonify({
                "usuario_id": usuario['id'],
                "nome": usuario['nome'],
                "email": usuario['email'],
                "tipo": usuario['tipo']
            })
        
        return jsonify({"error": "Credenciais inválidas"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Pedidos
@app.route('/api/pedidos', methods=['POST'])
def criar_pedido():
    try:
        data = request.json
        
        if not data.get('usuario_id') or not data.get('itens') or not data.get('endereco'):
            return jsonify({"error": "Dados incompletos para criar pedido"}), 400
        
        pedido_id = Pedido.create(
            data['usuario_id'],
            data['itens'],
            data['endereco']
        )
        
        if pedido_id:
            return jsonify({"pedido_id": pedido_id, "message": "Pedido criado com sucesso"})
        else:
            return jsonify({"error": "Erro ao criar pedido"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Pagamento
@app.route('/api/pagamento/create', methods=['POST'])
def criar_pagamento():
    try:
        data = request.json
        
        if not data.get('itens'):
            return jsonify({"error": "Itens são obrigatórios"}), 400
        
        # Configurar Mercado Pago (modo teste)
        sdk = mercadopago.SDK(Config.MERCADO_PAGO_TOKEN)
        
        preference_data = {
            "items": [
                {
                    "title": item['nome'],
                    "quantity": item['quantidade'],
                    "currency_id": "BRL",
                    "unit_price": float(item['preco'])
                } for item in data['itens']
            ],
            "back_urls": {
                "success": "http://localhost:8000/success.html",
                "failure": "http://localhost:8000/error.html",
                "pending": "http://localhost:8000/pending.html"
            },
            "auto_return": "approved",
        }
        
        preference_response = sdk.preference().create(preference_data)
        preference = preference_response["response"]
        
        return jsonify({"init_point": preference["init_point"]})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Health Check
@app.route('/api/health', methods=['GET'])
def health_check():
    try:
        conn = get_db_connection()
        if conn and conn.is_connected():
            db_status = "connected"
            conn.close()
        else:
            db_status = "disconnected"
            
        return jsonify({
            "status": "healthy",
            "database": db_status,
            "timestamp": "2024-12-15T10:00:00Z"
        })
    except Exception as e:
        return jsonify({"status": "unhealthy", "error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Iniciando servidor Transmutar Velas...")
    print("📊 API disponível em: http://localhost:5000")
    print("🔍 Health Check: http://localhost:5000/api/health")
    app.run(debug=True, host='0.0.0.0', port=5000)