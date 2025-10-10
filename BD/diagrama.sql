-- Criar database
CREATE DATABASE IF NOT EXISTS transmutar_velas;
USE transmutar_velas;

-- Tabela de usuários
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('cliente', 'funcionario', 'gerente') DEFAULT 'cliente',
    telefone VARCHAR(20),
    endereco TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de produtos
CREATE TABLE produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    estoque INT NOT NULL,
    imagem VARCHAR(255),
    categoria VARCHAR(50),
    ativo BOOLEAN DEFAULT TRUE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de pedidos
CREATE TABLE pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('pendente', 'pago', 'preparando', 'enviado', 'entregue', 'cancelado') DEFAULT 'pendente',
    endereco_entrega TEXT,
    data_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabela de itens do pedido
CREATE TABLE pedido_itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT,
    produto_id INT,
    quantidade INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- Tabela de pagamentos
CREATE TABLE pagamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT,
    metodo VARCHAR(50),
    status VARCHAR(50),
    transacao_id VARCHAR(100),
    valor DECIMAL(10,2),
    data_pagamento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
);

-- Tabela de categorias
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    descricao TEXT,
    imagem VARCHAR(255),
    ativa BOOLEAN DEFAULT TRUE
);

-- Inserir categorias
INSERT INTO categorias (nome, descricao) VALUES 
('aromática', 'Velas com aromas terapêuticos e relaxantes'),
('decorativa', 'Velas com designs exclusivos para decoração'),
('terapêutica', 'Velas com benefícios para saúde e bem-estar'),
('presentes', 'Kits especiais para presentear');

-- Inserir usuários de exemplo
INSERT INTO usuarios (nome, email, senha, tipo, telefone, endereco) VALUES 
('Administrador', 'admin@transmutar.com', SHA2('admin123', 256), 'gerente', '(11) 9999-8888', 'Rua Principal, 123 - São Paulo, SP'),
('João Cliente', 'cliente@email.com', SHA2('cliente123', 256), 'cliente', '(11) 97777-6666', 'Av. Secundária, 456 - São Paulo, SP');

-- Inserir produtos das 4 categorias
INSERT INTO produtos (nome, descricao, preco, estoque, categoria, imagem) VALUES 
('Vela Lavanda Relaxante', 'Vela aromática com essência pura de lavanda para relaxamento profundo. Ideal para momentos de meditação e descanso.', 45.90, 30, 'aromática', 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Citronela Energizante', 'Aroma revitalizante de citronela para ambientes que precisam de energia positiva e renovação.', 39.90, 25, 'aromática', 'https://images.unsplash.com/photo-1578948856697-db91d246b7b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Baunilha Conforto', 'Doce aroma de baunilha que traz aconchego e conforto para qualquer ambiente.', 42.90, 35, 'aromática', 'https://images.unsplash.com/photo-1585327966292-6635cd8ff2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Cristal Decorativa', 'Vela artesanal em formato de cristal para decoração sofisticada. Feita com cera 100% natural.', 89.90, 15, 'decorativa', 'https://images.unsplash.com/photo-1545235612-85c8b18258d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Geométrica Moderna', 'Design geométrico contemporâneo para interiores modernos. Disponível em várias cores.', 67.90, 20, 'decorativa', 'https://images.unsplash.com/photo-1580999408292-998ef14d8c64?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Floral Artesanal', 'Vela com impressões florais, perfeita para decoração rústica e aconchegante.', 55.90, 18, 'decorativa', 'https://images.unsplash.com/photo-1579546929662-711aa81148cf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Terapêutica Ansiolítica', 'Blend especial de essências para redução de ansiedade e stress. Com lavanda e camomila.', 55.90, 18, 'terapêutica', 'https://images.unsplash.com/photo-1606704589775-b5e6aee1b5b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Meditação Zen', 'Aromas especiais para práticas de meditação e yoga. Promove concentração e paz interior.', 49.90, 22, 'terapêutica', 'https://images.unsplash.com/photo-1579546929662-711aa81148cf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Vela Relaxamento Profundo', 'Combinação de ervas calmantes para noites de sono tranquilo e reparador.', 59.90, 16, 'terapêutica', 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Kit Presente Romance', 'Kit especial com 3 velas aromáticas para casais. Inclui: paixão, romance e intimidade.', 129.90, 12, 'presentes', 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Kit Presente Spa', 'Seleção premium para momentos de spa em casa. 4 velas com aromas relaxantes.', 149.90, 10, 'presentes', 'https://images.unsplash.com/photo-1545235612-85c8b18258d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('Kit Presente Natal', 'Edição especial de natal com aromas festivos e design temático.', 139.90, 8, 'presentes', 'https://images.unsplash.com/photo-1574359173080-6cac0e1c5cec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80');

-- Inserir alguns pedidos de exemplo
INSERT INTO pedidos (usuario_id, total, status, endereco_entrega) VALUES 
(2, 135.80, 'entregue', 'Av. Secundária, 456 - São Paulo, SP'),
(2, 89.90, 'enviado', 'Av. Secundária, 456 - São Paulo, SP');

-- Inserir itens dos pedidos
INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES 
(1, 1, 2, 45.90),
(1, 2, 1, 39.90),
(2, 4, 1, 89.90);