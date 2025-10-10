from database import get_db_connection
import hashlib

class Produto:
    @staticmethod
    def get_all():
        conn = get_db_connection()
        if not conn:
            return []
        
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM produtos WHERE ativo = TRUE")
        produtos = cursor.fetchall()
        conn.close()
        return produtos

    @staticmethod
    def get_by_id(id):
        conn = get_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM produtos WHERE id = %s", (id,))
        produto = cursor.fetchone()
        conn.close()
        return produto

    @staticmethod
    def get_by_categoria(categoria):
        conn = get_db_connection()
        if not conn:
            return []
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM produtos WHERE categoria = %s AND ativo = TRUE", (categoria,))
        produtos = cursor.fetchall()
        conn.close()
        return produtos

class Usuario:
    @staticmethod
    def create(nome, email, senha, telefone=None, endereco=None):
        conn = get_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor()
        
        # Hash da senha
        senha_hash = hashlib.sha256(senha.encode()).hexdigest()
        
        try:
            cursor.execute(
                "INSERT INTO usuarios (nome, email, senha, telefone, endereco) VALUES (%s, %s, %s, %s, %s)",
                (nome, email, senha_hash, telefone, endereco)
            )
            usuario_id = cursor.lastrowid
            conn.commit()
            conn.close()
            return usuario_id
        except mysql.connector.IntegrityError:
            conn.close()
            return None

    @staticmethod
    def get_by_email(email):
        conn = get_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM usuarios WHERE email = %s", (email,))
        usuario = cursor.fetchone()
        conn.close()
        return usuario

    @staticmethod
    def login(email, senha):
        conn = get_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor(dictionary=True)
        senha_hash = hashlib.sha256(senha.encode()).hexdigest()
        cursor.execute("SELECT * FROM usuarios WHERE email = %s AND senha = %s", (email, senha_hash))
        usuario = cursor.fetchone()
        conn.close()
        return usuario

class Pedido:
    @staticmethod
    def create(usuario_id, itens, endereco):
        conn = get_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor()
        
        try:
            # Calcular total
            total = sum(item['preco'] * item['quantidade'] for item in itens)
            
            # Criar pedido
            cursor.execute(
                "INSERT INTO pedidos (usuario_id, total, endereco_entrega) VALUES (%s, %s, %s)",
                (usuario_id, total, endereco)
            )
            pedido_id = cursor.lastrowid
            
            # Adicionar itens
            for item in itens:
                cursor.execute(
                    "INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (%s, %s, %s, %s)",
                    (pedido_id, item['id'], item['quantidade'], item['preco'])
                )
            
            conn.commit()
            conn.close()
            return pedido_id
        except Exception as e:
            conn.rollback()
            conn.close()
            print(f"Erro ao criar pedido: {e}")
            return None