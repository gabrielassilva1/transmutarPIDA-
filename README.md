# 🕯️ Transmutar Velas - E-commerce Premium

E-commerce sofisticado de velas artesanais com design moderno, totalmente responsivo e integração completa com Mercado Pago.

![Version](https://img.shields.io/badge/version-2.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Mercado Pago](https://img.shields.io/badge/Mercado%20Pago-Integrado-00a8ff)

## ✨ Características

### 🎨 Design Premium
- **Glassmorphism**: Efeitos de vidro fosco modernos
- **Gradientes Sofisticados**: Paleta de cores vibrante e elegante
- **Animações Suaves**: Transições e micro-interações delicadas
- **Dark Mode Ready**: Preparado para modo escuro

### 📱 Mobile First
- **100% Responsivo**: Otimizado para todos os dispositivos
- **Touch Gestures**: Suporte a gestos de toque
- **Performance**: Carregamento rápido e otimizado
- **PWA Ready**: Pronto para Progressive Web App

### 💳 Pagamentos
- **Mercado Pago**: Integração completa e segura
- **Múltiplos Métodos**: Cartão, PIX, Boleto
- **Parcelamento**: Até 12x sem juros
- **Checkout Transparente**: Experiência integrada

### 🛒 E-commerce
- **Catálogo Completo**: Gestão de produtos por categoria
- **Carrinho Inteligente**: Atualização em tempo real
- **Busca e Filtros**: Encontre produtos facilmente
- **Sistema de Pedidos**: Acompanhamento completo

## 🚀 Tecnologias

### Frontend
- **HTML5**: Semântico e acessível
- **CSS3**: Variáveis, Grid, Flexbox
- **JavaScript ES6+**: Classes e async/await
- **Bootstrap 5**: Framework responsivo
- **Font Awesome**: Ícones vetoriais

### Backend
- **Python 3.8+**: Linguagem principal
- **Flask 2.3**: Framework web
- **MySQL**: Banco de dados relacional
- **Mercado Pago SDK**: Processamento de pagamentos
- **Flask-CORS**: Suporte a CORS

## 📦 Estrutura do Projeto

```
transmutar-velas/
├── sistema/
│   ├── frontend/
│   │   ├── css/
│   │   │   └── style.css          # Estilos premium
│   │   ├── js/
│   │   │   └── app.js             # Lógica da aplicação
│   │   ├── images/                # Imagens e logos
│   │   └── index.html             # Página principal
│   │
│   ├── backend/
│   │   ├── app.py                 # API Flask
│   │   ├── models.py              # Modelos de dados
│   │   ├── database.py            # Conexão com DB
│   │   ├── config.py              # Configurações
│   │   ├── .env                   # Variáveis de ambiente
│   │   └── requirementes.txt      # Dependências Python
│   │
│   └── README_MERCADOPAGO.md      # Guia Mercado Pago
│
├── BD/                            # Scripts do banco de dados
├── integrações/                   # Integrações externas
└── README.md                      # Este arquivo
```

## 🔧 Instalação

### Pré-requisitos

- Python 3.8 ou superior
- MySQL 8.0 ou superior
- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Conta no Mercado Pago (para pagamentos)

### 1. Clonar o Repositório

```bash
git clone https://github.com/seu-usuario/transmutar-velas.git
cd transmutar-velas
```

### 2. Configurar Banco de Dados

```bash
# Criar banco de dados
mysql -u root -p < BD/schema.sql

# Inserir dados de exemplo (opcional)
mysql -u root -p < BD/dados_exemplo.sql
```

### 3. Configurar Backend

```bash
cd sistema/backend

# Criar ambiente virtual
python -m venv venv

# Ativar ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependências
pip install -r requirementes.txt

# Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais
```

### 4. Configurar Mercado Pago

Consulte o guia completo em: [README_MERCADOPAGO.md](sistema/README_MERCADOPAGO.md)

**Resumo:**
1. Acesse https://www.mercadopago.com.br/developers/panel
2. Copie suas credenciais de teste
3. Configure no `.env`:
   ```env
   MERCADO_PAGO_ACCESS_TOKEN=TEST-seu-token-aqui
   MERCADO_PAGO_PUBLIC_KEY=TEST-sua-chave-aqui
   ```
4. Configure no `frontend/js/app.js` (linha ~24)

### 5. Iniciar Aplicação

**Backend:**
```bash
cd sistema/backend
python app.py
```
Servidor API: http://localhost:5000

**Frontend:**
```bash
cd sistema/frontend
python -m http.server 8000
```
Website: http://localhost:8000

## 🎯 Uso

### Acessar o Site

1. Abra http://localhost:8000 no navegador
2. Navegue pelas categorias de produtos
3. Adicione produtos ao carrinho
4. Finalize a compra com Mercado Pago

### API Endpoints

#### Produtos
- `GET /api/produtos` - Listar todos produtos
- `GET /api/produtos/:id` - Buscar produto específico
- `GET /api/produtos/categoria/:categoria` - Produtos por categoria

#### Usuários
- `POST /api/usuarios/cadastro` - Cadastrar usuário
- `POST /api/usuarios/login` - Login
- `GET /api/usuarios/:id` - Dados do usuário

#### Pedidos
- `POST /api/pedidos` - Criar pedido
- `GET /api/pedidos/usuario/:id` - Pedidos do usuário
- `GET /api/pedidos/:id` - Detalhes do pedido

#### Pagamentos
- `POST /api/pagamento/create-preference` - Criar pagamento
- `POST /api/pagamento/webhook` - Webhook Mercado Pago
- `GET /api/pagamento/status/:id` - Status do pagamento

## 🧪 Testes

### Cartões de Teste

Use estes dados para testar pagamentos:

**Aprovado:**
- Número: 5031 4332 1540 6351
- CVV: 123
- Validade: 11/25
- Nome: APRO

**Mais cartões em:** [README_MERCADOPAGO.md](sistema/README_MERCADOPAGO.md)

## 📱 Responsividade

O site é totalmente responsivo e otimizado para:

- 📱 **Mobile**: 320px - 767px
- 💻 **Tablet**: 768px - 1024px
- 🖥️ **Desktop**: 1025px+
- 📺 **Large Desktop**: 1440px+

## 🎨 Paleta de Cores

```css
--primary-color: #667eea      /* Roxo vibrante */
--secondary-color: #764ba2    /* Roxo escuro */
--accent-color: #4facfe       /* Azul claro */
--gold-color: #f6d365         /* Dourado */
```

## 🔐 Segurança

- ✅ CORS configurado
- ✅ Validação de dados
- ✅ Sanitização de inputs
- ✅ Senhas hasheadas
- ✅ HTTPS em produção
- ✅ Tokens seguros

## 🚀 Deploy

### Heroku

```bash
heroku create transmutar-velas
git push heroku main
heroku config:set MERCADO_PAGO_ACCESS_TOKEN=seu-token
```

### Vercel/Netlify (Frontend)

1. Conecte seu repositório
2. Configure build: `npm run build` ou deixe vazio
3. Diretório: `sistema/frontend`
4. Deploy!

### Railway/Render (Backend)

1. Conecte repositório
2. Root: `sistema/backend`
3. Build: `pip install -r requirementes.txt`
4. Start: `python app.py`
5. Configure variáveis de ambiente

## 📊 Analytics

Para adicionar analytics:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
```

## 🐛 Troubleshooting

### Backend não inicia
- Verifique se o MySQL está rodando
- Confirme credenciais no `.env`
- Instale dependências: `pip install -r requirementes.txt`

### Frontend não conecta à API
- Confirme se backend está em http://localhost:5000
- Verifique CORS no backend
- Veja console do navegador para erros

### Pagamento não funciona
- Verifique credenciais do Mercado Pago
- Consulte [README_MERCADOPAGO.md](sistema/README_MERCADOPAGO.md)
- Use cartões de teste corretos

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- **Transmutar Velas** - *Desenvolvimento Inicial*

## 🙏 Agradecimentos

- Mercado Pago pelo SDK
- Bootstrap pela framework
- Font Awesome pelos ícones
- Unsplash pelas imagens

## 📞 Contato

- **Website**: https://transmutarvelas.com
- **Email**: contato@transmutarvelas.com
- **WhatsApp**: (61) 99552-1134
- **Instagram**: @transmutarvelas

---

**Feito com ❤️ e 🕯️ por Transmutar Velas**

**Última atualização**: 2025-01-12 | **Versão**: 2.0
