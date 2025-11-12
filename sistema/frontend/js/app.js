class TransmutarVelas {
    constructor() {
        this.produtos = [];
        this.produtosFiltrados = [];
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        this.categoriaAtual = 'todos';
        this.mercadoPago = null;
        this.init();
    }

    async init() {
        await this.carregarProdutos();
        this.atualizarContadorCarrinho();
        this.renderizarProdutos();
        this.configurarEventListeners();
        this.inicializarMercadoPago();
    }

    async inicializarMercadoPago() {
        try {
            // Inicializar SDK do Mercado Pago
            // Você deve substituir pela sua chave pública do Mercado Pago
            const publicKey = 'TEST-YOUR-PUBLIC-KEY'; // Substitua pela chave pública real
            this.mercadoPago = new MercadoPago(publicKey, {
                locale: 'pt-BR'
            });
            console.log('Mercado Pago SDK inicializado');
        } catch (error) {
            console.error('Erro ao inicializar Mercado Pago:', error);
        }
    }

    async carregarProdutos() {
        try {
            const response = await fetch('http://localhost:5000/api/produtos');
            if (response.ok) {
                this.produtos = await response.json();
                this.produtosFiltrados = this.produtos;
                console.log('Produtos carregados da API:', this.produtos.length);
            } else {
                throw new Error('API não disponível');
            }
        } catch (error) {
            console.warn('Usando produtos de fallback:', error.message);
            // Dados de fallback caso a API não esteja disponível
            this.produtos = this.getProdutosFallback();
            this.produtosFiltrados = this.produtos;
        }
    }

    getProdutosFallback() {
        return [
            {
                id: 1,
                nome: "Vela Lavanda Relaxante",
                descricao: "Vela aromática premium com essência pura de lavanda para relaxamento profundo e noites tranquilas",
                preco: 45.90,
                estoque: 30,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 2,
                nome: "Vela Citronela Energizante",
                descricao: "Aroma revitalizante de citronela para ambientes que precisam de energia positiva e vitalidade",
                preco: 39.90,
                estoque: 25,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1578948856697-db91d246b7b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 3,
                nome: "Vela Cristal Decorativa",
                descricao: "Vela artesanal em formato de cristal para decoração sofisticada e elegante",
                preco: 89.90,
                estoque: 15,
                categoria: "decorativa",
                imagem: "https://images.unsplash.com/photo-1545235612-85c8b18258d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 4,
                nome: "Vela Terapêutica Ansiolítica",
                descricao: "Blend especial de essências terapêuticas para redução de ansiedade e stress",
                preco: 55.90,
                estoque: 18,
                categoria: "terapêutica",
                imagem: "https://images.unsplash.com/photo-1606704589775-b5e6aee1b5b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 5,
                nome: "Kit Presente Romance",
                descricao: "Kit especial com 3 velas aromáticas premium para casais apaixonados",
                preco: 129.90,
                estoque: 12,
                categoria: "presentes",
                imagem: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 6,
                nome: "Vela Baunilha Conforto",
                descricao: "Doce aroma de baunilha natural que traz aconchego e conforto ao seu lar",
                preco: 42.90,
                estoque: 35,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1585327966292-6635cd8ff2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 7,
                nome: "Vela Flor de Lótus",
                descricao: "Design exclusivo em formato de flor de lótus com aroma zen e relaxante",
                preco: 69.90,
                estoque: 20,
                categoria: "decorativa",
                imagem: "https://images.unsplash.com/photo-1602874801006-90aaa0c1f526?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 8,
                nome: "Vela Eucalipto Mentolado",
                descricao: "Essência de eucalipto com mentol para purificação e renovação de energias",
                preco: 48.90,
                estoque: 28,
                categoria: "terapêutica",
                imagem: "https://images.unsplash.com/photo-1603006905003-be475563bc59?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 9,
                nome: "Kit Bem-Estar Deluxe",
                descricao: "Coleção premium com 5 velas terapêuticas em embalagem luxuosa",
                preco: 199.90,
                estoque: 8,
                categoria: "presentes",
                imagem: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            }
        ];
    }

    configurarEventListeners() {
        // Prevenir envio padrão de formulários
        document.getElementById('contatoForm')?.addEventListener('submit', (e) => this.handleContatoSubmit(e));
        document.getElementById('cadastroForm')?.addEventListener('submit', (e) => this.handleCadastroSubmit(e));
        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLoginSubmit(e));

        // Detectar mudanças no tamanho da tela
        window.addEventListener('resize', this.handleResize.bind(this));
        
        // Touch gestures para mobile
        this.configurarTouchGestures();
    }

    configurarTouchGestures() {
        // Implementar gestos de toque para melhor experiência mobile
        let touchStartX = 0;
        let touchEndX = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;
        
        // Implementar lógica de swipe se necessário
        if (Math.abs(diff) > swipeThreshold) {
            console.log(diff > 0 ? 'Swipe left' : 'Swipe right');
        }
    }

    handleResize() {
        // Ajustes responsivos personalizados
        const isMobile = window.innerWidth < 768;
        console.log('Modo:', isMobile ? 'Mobile' : 'Desktop');
    }

    filtrarProdutos(categoria) {
        this.categoriaAtual = categoria;
        
        // Atualizar botões ativos
        document.querySelectorAll('.btn-group .btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        event?.target?.classList?.add('active');
        
        if (categoria === 'todos') {
            this.produtosFiltrados = this.produtos;
        } else {
            this.produtosFiltrados = this.produtos.filter(produto => 
                produto.categoria === categoria
            );
        }
        
        this.renderizarProdutos();
        
        // Scroll suave para a seção de produtos
        const produtosSection = document.getElementById('produtos');
        if (produtosSection) {
            const offsetTop = produtosSection.offsetTop - 100;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    }

    renderizarProdutos() {
        const container = document.getElementById('lista-produtos');
        
        if (!container) return;
        
        if (this.produtosFiltrados.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5 fade-in">
                    <i class="fas fa-search fa-4x text-muted mb-4"></i>
                    <h4 class="text-muted">Nenhum produto encontrado</h4>
                    <p class="text-muted">Tente alterar os filtros de busca.</p>
                    <button class="btn btn-primary mt-3" onclick="app.filtrarProdutos('todos')">
                        <i class="fas fa-redo me-2"></i>Ver Todos os Produtos
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.produtosFiltrados.map((produto, index) => `
            <div class="col-sm-6 col-md-4 col-lg-3 fade-in" style="animation-delay: ${index * 0.1}s" role="listitem">
                <div class="card product-card">
                    <img src="${produto.imagem}" class="card-img-top" alt="${produto.nome}" loading="lazy">
                    <div class="card-body">
                        <span class="badge bg-lilas mb-2">${produto.categoria}</span>
                        <h5 class="card-title">${produto.nome}</h5>
                        <p class="card-text">${produto.descricao}</p>
                        <div class="mt-auto">
                            <p class="price mb-2">R$ ${produto.preco.toFixed(2)}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="text-muted small">
                                    <i class="fas fa-box me-1"></i>
                                    ${produto.estoque > 0 ? `${produto.estoque} disponíveis` : 'Esgotado'}
                                </span>
                                <button class="btn btn-indigo btn-sm" 
                                        onclick="app.adicionarAoCarrinho(${produto.id})"
                                        ${produto.estoque === 0 ? 'disabled' : ''}
                                        aria-label="Adicionar ${produto.nome} ao carrinho">
                                    <i class="fas fa-cart-plus me-1"></i> Adicionar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    adicionarAoCarrinho(produtoId) {
        const produto = this.produtos.find(p => p.id === produtoId);
        
        if (!produto) {
            this.mostrarNotificacao('Produto não encontrado!', 'error');
            return;
        }

        if (produto.estoque === 0) {
            this.mostrarNotificacao('Produto esgotado!', 'warning');
            return;
        }

        const itemExistente = this.carrinho.find(item => item.id === produtoId);

        if (itemExistente) {
            if (itemExistente.quantidade >= produto.estoque) {
                this.mostrarNotificacao('Estoque insuficiente!', 'warning');
                return;
            }
            itemExistente.quantidade++;
        } else {
            this.carrinho.push({
                ...produto,
                quantidade: 1
            });
        }

        this.salvarCarrinho();
        this.atualizarContadorCarrinho();
        this.mostrarNotificacao(`${produto.nome} adicionado ao carrinho!`, 'success');
        
        // Feedback visual
        this.animarIconeCarrinho();
    }

    animarIconeCarrinho() {
        const carrinhoIcon = document.querySelector('.cart-icon');
        if (carrinhoIcon) {
            carrinhoIcon.classList.add('animate__animated', 'animate__bounce');
            setTimeout(() => {
                carrinhoIcon.classList.remove('animate__animated', 'animate__bounce');
            }, 1000);
        }
    }

    removerDoCarrinho(produtoId) {
        const itemRemovido = this.carrinho.find(item => item.id === produtoId);
        this.carrinho = this.carrinho.filter(item => item.id !== produtoId);
        this.salvarCarrinho();
        this.atualizarContadorCarrinho();
        this.renderizarCarrinho();
        
        if (itemRemovido) {
            this.mostrarNotificacao(`${itemRemovido.nome} removido do carrinho!`, 'info');
        }
    }

    atualizarQuantidadeCarrinho(produtoId, novaQuantidade) {
        const item = this.carrinho.find(item => item.id === produtoId);
        const produto = this.produtos.find(p => p.id === produtoId);
        
        if (item && produto) {
            if (novaQuantidade <= 0) {
                this.removerDoCarrinho(produtoId);
                return;
            }
            
            if (novaQuantidade > produto.estoque) {
                this.mostrarNotificacao(`Quantidade máxima: ${produto.estoque} unidades`, 'warning');
                return;
            }
            
            item.quantidade = novaQuantidade;
            this.salvarCarrinho();
            this.renderizarCarrinho();
            this.atualizarContadorCarrinho();
        }
    }

    salvarCarrinho() {
        localStorage.setItem('carrinho', JSON.stringify(this.carrinho));
    }

    atualizarContadorCarrinho() {
        const total = this.carrinho.reduce((sum, item) => sum + item.quantidade, 0);
        const contador = document.getElementById('carrinho-count');
        if (contador) {
            contador.textContent = total;
            if (total > 0) {
                contador.style.display = 'inline-block';
            } else {
                contador.style.display = 'none';
            }
        }
    }

    renderizarCarrinho() {
        const container = document.getElementById('carrinho-itens');
        
        if (!container) return;
        
        if (this.carrinho.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-shopping-cart fa-4x text-muted mb-4"></i>
                    <h5 class="text-muted mb-2">Seu carrinho está vazio</h5>
                    <p class="text-muted">Adicione alguns produtos incríveis!</p>
                    <button class="btn btn-primary mt-3" data-bs-dismiss="modal">
                        <i class="fas fa-shopping-bag me-2"></i>Ver Produtos
                    </button>
                </div>
            `;
            
            const totalElement = document.getElementById('carrinho-total');
            if (totalElement) totalElement.textContent = '0.00';
            return;
        }

        container.innerHTML = this.carrinho.map(item => `
            <div class="carrinho-item">
                <div class="d-flex align-items-center gap-3 flex-grow-1">
                    <img src="${item.imagem}" alt="${item.nome}" 
                         class="rounded" style="width: 70px; height: 70px; object-fit: cover;">
                    <div>
                        <h6 class="mb-1 fw-bold">${item.nome}</h6>
                        <p class="mb-0 text-muted small">${item.categoria}</p>
                        <p class="mb-0 text-gradient fw-bold">R$ ${item.preco.toFixed(2)}</p>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-3">
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-indigo" 
                                onclick="app.atualizarQuantidadeCarrinho(${item.id}, ${item.quantidade - 1})"
                                aria-label="Diminuir quantidade">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="btn btn-outline-indigo disabled px-3">${item.quantidade}</span>
                        <button class="btn btn-outline-indigo" 
                                onclick="app.atualizarQuantidadeCarrinho(${item.id}, ${item.quantidade + 1})"
                                aria-label="Aumentar quantidade">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <span class="fw-bold text-gradient" style="min-width: 80px; text-align: right;">
                        R$ ${(item.preco * item.quantidade).toFixed(2)}
                    </span>
                    <button class="btn btn-sm btn-outline-danger" 
                            onclick="app.removerDoCarrinho(${item.id})"
                            aria-label="Remover item">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        const total = this.carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
        const totalElement = document.getElementById('carrinho-total');
        if (totalElement) {
            totalElement.textContent = total.toFixed(2);
        }
    }

    async finalizarCompra() {
        if (this.carrinho.length === 0) {
            this.mostrarNotificacao('Seu carrinho está vazio!', 'warning');
            return;
        }

        // Verificar se usuário está logado
        const usuarioLogado = localStorage.getItem('usuarioLogado');
        if (!usuarioLogado) {
            this.mostrarNotificacao('Faça login para finalizar a compra!', 'warning');
            const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
            loginModal.show();
            return;
        }

        // Fechar modal do carrinho
        const carrinhoModal = bootstrap.Modal.getInstance(document.getElementById('carrinhoModal'));
        if (carrinhoModal) {
            carrinhoModal.hide();
        }

        // Mostrar loading
        this.mostrarNotificacao('Processando pagamento...', 'info');

        try {
            // Preparar dados do pedido
            const itens = this.carrinho.map(item => ({
                id: item.id,
                title: item.nome,
                description: item.descricao,
                picture_url: item.imagem,
                category_id: item.categoria,
                quantity: item.quantidade,
                currency_id: 'BRL',
                unit_price: item.preco
            }));

            // Chamar API para criar preferência de pagamento
            const response = await fetch('http://localhost:5000/api/pagamento/create-preference', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    items: itens,
                    payer: {
                        email: JSON.parse(usuarioLogado).email,
                        name: JSON.parse(usuarioLogado).nome
                    }
                })
            });

            if (!response.ok) {
                throw new Error('Erro ao criar preferência de pagamento');
            }

            const data = await response.json();
            
            if (data.init_point) {
                // Redirecionar para checkout do Mercado Pago
                this.mostrarNotificacao('Redirecionando para pagamento...', 'success');
                
                // Salvar pedido pendente
                this.salvarPedidoPendente(data.preference_id);
                
                // Aguardar 1 segundo antes de redirecionar
                setTimeout(() => {
                    window.location.href = data.init_point;
                }, 1000);
            } else {
                throw new Error('Link de pagamento não disponível');
            }
        } catch (error) {
            console.error('Erro ao processar pagamento:', error);
            this.mostrarNotificacao('Erro ao processar pagamento. Tente novamente.', 'error');
        }
    }

    salvarPedidoPendente(preferenceId) {
        const pedidoPendente = {
            id: preferenceId,
            items: this.carrinho,
            total: this.carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0),
            data: new Date().toISOString(),
            status: 'pending'
        };
        
        localStorage.setItem('pedidoPendente', JSON.stringify(pedidoPendente));
    }

    // Handlers de formulários
    handleContatoSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        // Simular envio
        this.mostrarNotificacao('Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
        e.target.reset();
        
        // Aqui você implementaria a chamada real para a API
        console.log('Dados do contato:', Object.fromEntries(formData));
    }

    handleCadastroSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const senha = formData.get('senha');
        const confirmarSenha = formData.get('confirmar_senha');
        
        if (senha !== confirmarSenha) {
            this.mostrarNotificacao('As senhas não coincidem!', 'error');
            return;
        }
        
        // Simular cadastro
        this.mostrarNotificacao('Cadastro realizado com sucesso!', 'success');
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('cadastroModal'));
        if (modal) modal.hide();
        
        e.target.reset();
        
        // Aqui você implementaria a chamada real para a API
        console.log('Dados do cadastro:', Object.fromEntries(formData));
    }

    handleLoginSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        // Simular login
        const usuario = {
            email: formData.get('email'),
            nome: 'Usuário Teste',
            logado: true
        };
        
        localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        this.mostrarNotificacao('Login realizado com sucesso!', 'success');
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        if (modal) modal.hide();
        
        e.target.reset();
        
        // Aqui você implementaria a chamada real para a API
        console.log('Dados do login:', Object.fromEntries(formData));
    }

    mostrarNotificacao(mensagem, tipo = 'info') {
        const toastContainer = document.getElementById('toast-container');
        
        if (!toastContainer) {
            console.error('Toast container não encontrado');
            return;
        }
        
        const toastId = 'toast-' + Date.now();
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast align-items-center text-white bg-${this.getToastColor(tipo)} border-0`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');
        
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-${this.getToastIcon(tipo)} me-2"></i>
                    ${mensagem}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
        bsToast.show();
        
        // Remover toast após ser escondido
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    getToastColor(tipo) {
        const colors = {
            success: 'success',
            error: 'danger',
            warning: 'warning',
            info: 'info'
        };
        return colors[tipo] || 'info';
    }

    getToastIcon(tipo) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[tipo] || 'info-circle';
    }
}

// Funções globais
function abrirCarrinho() {
    if (window.app) {
        app.renderizarCarrinho();
        const carrinhoModal = new bootstrap.Modal(document.getElementById('carrinhoModal'));
        carrinhoModal.show();
    }
}

function finalizarCompra() {
    if (window.app) {
        app.finalizarCompra();
    }
}

function filtrarProdutos(categoria) {
    if (window.app) {
        app.filtrarProdutos(categoria);
    }
}

// Inicializar app quando DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    window.app = new TransmutarVelas();
    
    // Verificar parâmetros de URL para feedback de pagamento
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    const paymentId = urlParams.get('payment_id');
    
    if (status && paymentId) {
        handlePaymentCallback(status, paymentId);
    }
});

// Handler para callback de pagamento
function handlePaymentCallback(status, paymentId) {
    let mensagem = '';
    let tipo = 'info';
    
    switch (status) {
        case 'approved':
            mensagem = 'Pagamento aprovado com sucesso! Seu pedido está sendo processado.';
            tipo = 'success';
            // Limpar carrinho
            localStorage.removeItem('carrinho');
            localStorage.removeItem('pedidoPendente');
            if (window.app) {
                window.app.carrinho = [];
                window.app.atualizarContadorCarrinho();
            }
            break;
        case 'pending':
            mensagem = 'Pagamento pendente. Aguarde a confirmação.';
            tipo = 'warning';
            break;
        case 'rejected':
            mensagem = 'Pagamento rejeitado. Tente novamente.';
            tipo = 'error';
            break;
        default:
            mensagem = 'Status de pagamento desconhecido.';
            tipo = 'info';
    }
    
    if (window.app) {
        setTimeout(() => {
            window.app.mostrarNotificacao(mensagem, tipo);
        }, 500);
    }
    
    // Limpar parâmetros da URL
    window.history.replaceState({}, document.title, window.location.pathname);
}

// Service Worker para PWA (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // navigator.registerServiceWorker('/sw.js')
        //     .then(reg => console.log('Service Worker registrado'))
        //     .catch(err => console.log('Erro ao registrar Service Worker'));
    });
}
