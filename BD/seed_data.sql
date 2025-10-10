-- Inserir dados de exemplo
INSERT INTO usuarios (nome, email, senha, tipo) VALUES 
('Admin', 'admin@transmutar.com', 'senha123', 'gerente'),
('João Cliente', 'cliente@email.com', 'senha123', 'cliente');

INSERT INTO produtos (nome, descricao, preco, estoque, categoria) VALUES 
('Vela Aromática Lavanda', 'Vela natural com aroma relaxante de lavanda', 29.90, 50, 'aromática'),
('Vela Decorativa Cristal', 'Vela decorativa em formato de cristal', 45.90, 30, 'decorativa'),
('Vela Terapêutica Citronela', 'Vela com essência de citronela para ambientação', 35.90, 40, 'terapêutica');