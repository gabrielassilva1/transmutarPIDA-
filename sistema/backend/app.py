from flask import Flask, jsonify, request
from flask_cors import CORS
from models import Produto, Pedido, Usuario
import mercadopago
from config import Config
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)
app.config.from_object(Config)

# Configurar Mercado Pago SDK
mp = None
try:
    # Usar token de acesso do Mercado Pago
    access_token = os.getenv('MERCADO_PAGO_ACCESS_TOKEN', Config.MERCADO_PAGO_TOKEN)
    if access_token and access_token != 'YOUR_ACCESS_TOKEN_HERE':
        mp = mercadopago.SDK(access_token)
        print("✅ Mercado Pago SDK inicializado com sucesso")
    else:
        print("⚠️  Mercado Pago: Token não configurado (usando modo de demonstração)")
except Exception as e:
    print(f"❌ Erro ao inicializar Mercado Pago: {e}")

# Rotas da API
@app.route('/')
def home():
    return jsonify({
        "message": "API Transmutar Velas - E-commerce Premium", 
        "status": "ativa",
        "version": "2.0",
        "features": [
            "Catálogo de Produtos",
            "Gestão de Usuários",
            "Processamento de Pedidos",
            "Integração Mercado Pago",
            "Sistema de Pagamento Online"
        ],
        "endpoints": {
            "produtos": "/api/produtos",
            "usuarios": "/api/usuarios",
            "pedidos": "/api/pedidos",
            "pagamento": "/api/pagamento",
            "health": "/api/health"
        }
    })

# ====================
# PRODUTOS
# ====================

@app.route('/api/produtos', methods=['GET'])
def get_produtos():
    """Listar todos os produtos ou filtrar por categoria"""
    try:
        categoria = request.args.get('categoria')
        
        if categoria and categoria != 'todos':
            produtos = Produto.get_by_categoria(categoria)
        else:
            produtos = Produto.get_all()
        
        return jsonify(produtos)
    except Exception as e:
        print(f"Erro ao buscar produtos: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/produtos/<int:id>', methods=['GET'])
def get_produto(id):
    """Buscar produto específico por ID"""
    try:
        produto = Produto.get_by_id(id)
        if produto:
            return jsonify(produto)
        return jsonify({"error": "Produto não encontrado"}), 404
    except Exception as e:
        print(f"Erro ao buscar produto {id}: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/produtos/categoria/<string:categoria>', methods=['GET'])
def get_produtos_por_categoria(categoria):
    """Listar produtos por categoria"""
    try:
        produtos = Produto.get_by_categoria(categoria)
        return jsonify(produtos)
    except Exception as e:
        print(f"Erro ao buscar produtos da categoria {categoria}: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/produtos/destaque', methods=['GET'])
def get_produtos_destaque():
    """Listar produtos em destaque"""
    try:
        produtos = Produto.get_all()
        # Retornar primeiros 8 produtos como destaque
        return jsonify(produtos[:8] if len(produtos) > 8 else produtos)
    except Exception as e:
        print(f"Erro ao buscar produtos em destaque: {e}")
        return jsonify({"error": str(e)}), 500

# ====================
# USUÁRIOS
# ====================

@app.route('/api/usuarios/cadastro', methods=['POST'])
def cadastrar_usuario():
    """Cadastrar novo usuário"""
    try:
        data = request.json
        
        # Validar campos obrigatórios
        campos_obrigatorios = ['nome', 'email', 'senha']
        for campo in campos_obrigatorios:
            if not data.get(campo):
                return jsonify({"error": f"Campo '{campo}' é obrigatório"}), 400
        
        # Validar formato de email
        if '@' not in data['email']:
            return jsonify({"error": "Email inválido"}), 400
        
        # Verificar se email já existe
        if Usuario.get_by_email(data['email']):
            return jsonify({"error": "Email já cadastrado"}), 400
        
        # Validar tamanho mínimo da senha
        if len(data['senha']) < 6:
            return jsonify({"error": "Senha deve ter no mínimo 6 caracteres"}), 400
        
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
                "message": "Usuário cadastrado com sucesso",
                "email": data['email']
            }), 201
        else:
            return jsonify({"error": "Erro ao criar usuário"}), 500
            
    except Exception as e:
        print(f"Erro ao cadastrar usuário: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/usuarios/login', methods=['POST'])
def login_usuario():
    """Autenticar usuário"""
    try:
        data = request.json
        
        if not data.get('email') or not data.get('senha'):
            return jsonify({"error": "Email e senha são obrigatórios"}), 400
            
        usuario = Usuario.login(data['email'], data['senha'])
        
        if usuario:
            return jsonify({
                "success": True,
                "usuario": {
                    "id": usuario['id'],
                    "nome": usuario['nome'],
                    "email": usuario['email'],
                    "tipo": usuario['tipo']
                },
                "message": "Login realizado com sucesso"
            })
        
        return jsonify({
            "success": False,
            "error": "Email ou senha incorretos"
        }), 401
        
    except Exception as e:
        print(f"Erro ao fazer login: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/usuarios/<int:id>', methods=['GET'])
def get_usuario(id):
    """Buscar dados do usuário"""
    try:
        usuario = Usuario.get_by_id(id)
        if usuario:
            # Remover senha dos dados retornados
            usuario.pop('senha', None)
            return jsonify(usuario)
        return jsonify({"error": "Usuário não encontrado"}), 404
    except Exception as e:
        print(f"Erro ao buscar usuário: {e}")
        return jsonify({"error": str(e)}), 500

# ====================
# PEDIDOS
# ====================

@app.route('/api/pedidos', methods=['POST'])
def criar_pedido():
    """Criar novo pedido"""
    try:
        data = request.json
        
        # Validar dados obrigatórios
        if not data.get('usuario_id'):
            return jsonify({"error": "ID do usuário é obrigatório"}), 400
        
        if not data.get('itens') or len(data['itens']) == 0:
            return jsonify({"error": "Pedido deve conter pelo menos 1 item"}), 400
        
        if not data.get('endereco'):
            return jsonify({"error": "Endereço de entrega é obrigatório"}), 400
        
        # Criar pedido
        pedido_id = Pedido.create(
            data['usuario_id'],
            data['itens'],
            data['endereco']
        )
        
        if pedido_id:
            return jsonify({
                "pedido_id": pedido_id, 
                "message": "Pedido criado com sucesso",
                "status": "pendente"
            }), 201
        else:
            return jsonify({"error": "Erro ao criar pedido"}), 500
            
    except Exception as e:
        print(f"Erro ao criar pedido: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/pedidos/usuario/<int:usuario_id>', methods=['GET'])
def get_pedidos_usuario(usuario_id):
    """Listar pedidos de um usuário"""
    try:
        pedidos = Pedido.get_by_usuario(usuario_id)
        return jsonify(pedidos)
    except Exception as e:
        print(f"Erro ao buscar pedidos do usuário {usuario_id}: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/pedidos/<int:pedido_id>', methods=['GET'])
def get_pedido(pedido_id):
    """Buscar pedido específico"""
    try:
        pedido = Pedido.get_by_id(pedido_id)
        if pedido:
            return jsonify(pedido)
        return jsonify({"error": "Pedido não encontrado"}), 404
    except Exception as e:
        print(f"Erro ao buscar pedido {pedido_id}: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/pedidos/<int:pedido_id>/status', methods=['PUT'])
def atualizar_status_pedido(pedido_id):
    """Atualizar status do pedido"""
    try:
        data = request.json
        novo_status = data.get('status')
        
        if not novo_status:
            return jsonify({"error": "Novo status é obrigatório"}), 400
        
        success = Pedido.update_status(pedido_id, novo_status)
        
        if success:
            return jsonify({
                "message": "Status atualizado com sucesso",
                "pedido_id": pedido_id,
                "novo_status": novo_status
            })
        else:
            return jsonify({"error": "Erro ao atualizar status"}), 500
            
    except Exception as e:
        print(f"Erro ao atualizar status do pedido {pedido_id}: {e}")
        return jsonify({"error": str(e)}), 500

# ====================
# PAGAMENTO MERCADO PAGO
# ====================

@app.route('/api/pagamento/create-preference', methods=['POST'])
def criar_preferencia_pagamento():
    """Criar preferência de pagamento no Mercado Pago"""
    try:
        data = request.json
        
        if not data.get('items'):
            return jsonify({"error": "Itens são obrigatórios"}), 400
        
        # Verificar se SDK do Mercado Pago está configurado
        if not mp:
            return jsonify({
                "error": "Mercado Pago não configurado",
                "message": "Configure o token de acesso do Mercado Pago"
            }), 500
        
        # Preparar dados da preferência
        items = []
        for item in data['items']:
            items.append({
                "id": str(item.get('id', '')),
                "title": item.get('title', item.get('nome', 'Produto')),
                "description": item.get('description', item.get('descricao', '')),
                "picture_url": item.get('picture_url', item.get('imagem', '')),
                "category_id": item.get('category_id', item.get('categoria', 'outros')),
                "quantity": int(item.get('quantity', item.get('quantidade', 1))),
                "currency_id": "BRL",
                "unit_price": float(item.get('unit_price', item.get('preco', 0)))
            })
        
        # Calcular total
        total = sum(item['unit_price'] * item['quantity'] for item in items)
        
        # URLs de retorno
        base_url = request.host_url.rstrip('/')
        
        preference_data = {
            "items": items,
            "payer": {
                "name": data.get('payer', {}).get('name', 'Cliente'),
                "email": data.get('payer', {}).get('email', 'cliente@email.com'),
                "phone": {
                    "area_code": "11",
                    "number": "999999999"
                },
                "address": {
                    "zip_code": "01234567",
                    "street_name": "Rua Exemplo",
                    "street_number": 123
                }
            },
            "back_urls": {
                "success": f"{base_url}?status=approved",
                "failure": f"{base_url}?status=rejected",
                "pending": f"{base_url}?status=pending"
            },
            "auto_return": "approved",
            "payment_methods": {
                "excluded_payment_types": [],
                "installments": 12,
                "default_installments": 1
            },
            "statement_descriptor": "TRANSMUTAR VELAS",
            "external_reference": f"ORDER-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "notification_url": f"{base_url}api/pagamento/webhook"
        }
        
        # Criar preferência no Mercado Pago
        preference_response = mp.preference().create(preference_data)
        
        if preference_response["status"] == 200 or preference_response["status"] == 201:
            preference = preference_response["response"]
            
            return jsonify({
                "success": True,
                "preference_id": preference["id"],
                "init_point": preference["init_point"],
                "sandbox_init_point": preference.get("sandbox_init_point"),
                "total": total,
                "message": "Preferência criada com sucesso"
            })
        else:
            return jsonify({
                "error": "Erro ao criar preferência",
                "details": preference_response
            }), 400
        
    except Exception as e:
        print(f"❌ Erro ao criar preferência de pagamento: {e}")
        return jsonify({
            "error": "Erro ao processar pagamento",
            "message": str(e)
        }), 500

@app.route('/api/pagamento/webhook', methods=['POST'])
def webhook_pagamento():
    """Webhook para notificações do Mercado Pago"""
    try:
        data = request.json
        print(f"📨 Webhook recebido: {data}")
        
        # Processar notificação
        if data.get('type') == 'payment':
            payment_id = data['data']['id']
            
            if mp:
                # Buscar informações do pagamento
                payment_info = mp.payment().get(payment_id)
                
                if payment_info["status"] == 200:
                    payment = payment_info["response"]
                    status = payment.get('status')
                    external_reference = payment.get('external_reference')
                    
                    print(f"💳 Pagamento {payment_id}: {status}")
                    print(f"📦 Pedido: {external_reference}")
                    
                    # Aqui você pode atualizar o status do pedido no banco de dados
                    # Pedido.update_status_by_reference(external_reference, status)
                    
        return jsonify({"success": True}), 200
        
    except Exception as e:
        print(f"❌ Erro no webhook: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/pagamento/status/<payment_id>', methods=['GET'])
def verificar_status_pagamento(payment_id):
    """Verificar status de um pagamento específico"""
    try:
        if not mp:
            return jsonify({"error": "Mercado Pago não configurado"}), 500
        
        payment_info = mp.payment().get(payment_id)
        
        if payment_info["status"] == 200:
            payment = payment_info["response"]
            return jsonify({
                "payment_id": payment_id,
                "status": payment.get('status'),
                "status_detail": payment.get('status_detail'),
                "transaction_amount": payment.get('transaction_amount'),
                "date_approved": payment.get('date_approved'),
                "external_reference": payment.get('external_reference')
            })
        else:
            return jsonify({"error": "Pagamento não encontrado"}), 404
            
    except Exception as e:
        print(f"Erro ao verificar status do pagamento: {e}")
        return jsonify({"error": str(e)}), 500

# ====================
# CONTATO
# ====================

@app.route('/api/contato', methods=['POST'])
def enviar_contato():
    """Receber mensagem de contato"""
    try:
        data = request.json
        
        # Validar campos
        if not data.get('nome') or not data.get('email') or not data.get('mensagem'):
            return jsonify({"error": "Nome, email e mensagem são obrigatórios"}), 400
        
        # Aqui você pode salvar no banco ou enviar email
        print(f"📧 Nova mensagem de contato:")
        print(f"   Nome: {data['nome']}")
        print(f"   Email: {data['email']}")
        print(f"   Assunto: {data.get('assunto', 'N/A')}")
        print(f"   Mensagem: {data['mensagem']}")
        
        return jsonify({
            "success": True,
            "message": "Mensagem recebida com sucesso. Entraremos em contato em breve."
        })
        
    except Exception as e:
        print(f"Erro ao processar contato: {e}")
        return jsonify({"error": str(e)}), 500

# ====================
# HEALTH CHECK
# ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Verificar saúde da API e serviços"""
    try:
        from database import get_db_connection
        
        # Verificar conexão com banco de dados
        db_status = "disconnected"
        try:
            conn = get_db_connection()
            if conn and conn.is_connected():
                db_status = "connected"
                conn.close()
        except:
            pass
        
        # Verificar Mercado Pago
        mp_status = "configured" if mp else "not_configured"
        
        return jsonify({
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "services": {
                "database": db_status,
                "mercado_pago": mp_status
            },
            "version": "2.0",
            "uptime": "OK"
        })
        
    except Exception as e:
        return jsonify({
            "status": "unhealthy", 
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

# ====================
# ERROR HANDLERS
# ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "error": "Endpoint não encontrado",
        "message": "A rota solicitada não existe"
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Erro interno do servidor",
        "message": "Ocorreu um erro ao processar sua requisição"
    }), 500

# ====================
# INICIALIZAÇÃO
# ====================

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🕯️  TRANSMUTAR VELAS - E-COMMERCE API")
    print("="*60)
    print("🚀 Iniciando servidor...")
    print(f"📊 API disponível em: http://localhost:5000")
    print(f"🔍 Health Check: http://localhost:5000/api/health")
    print(f"📖 Documentação: http://localhost:5000/")
    print(f"💳 Mercado Pago: {'✅ Configurado' if mp else '⚠️  Não configurado'}")
    print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
