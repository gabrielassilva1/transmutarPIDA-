class TransmutarVelas {
    constructor() {
        this.produtos = [];
        this.produtosFiltrados = [];
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        this.categoriaAtual = 'todos';
        this.init();
    }

    async init() {
        await this.carregarProdutos();
        this.atualizarContadorCarrinho();
        this.renderizarProdutos();
        this.configurarEventListeners();
    }

    async carregarProdutos() {
        try {
            const response = await fetch('http://localhost:5000/api/produtos');
            this.produtos = await response.json();
            this.produtosFiltrados = this.produtos;
            console.log('Produtos carregados:', this.produtos);
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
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
                descricao: "Vela aromática com essência pura de lavanda para relaxamento profundo",
                preco: 45.90,
                estoque: 30,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 2,
                nome: "Vela Citronela Energizante",
                descricao: "Aroma revitalizante de citronela para ambientes que precisam de energia positiva",
                preco: 39.90,
                estoque: 25,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1578948856697-db91d246b7b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 3,
                nome: "Vela Cristal Decorativa",
                descricao: "Vela artesanal em formato de cristal para decoração sofisticada",
                preco: 89.90,
                estoque: 15,
                categoria: "decorativa",
                imagem: "https://images.unsplash.com/photo-1545235612-85c8b18258d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 4,
                nome: "Vela Terapêutica Ansiolítica",
                descricao: "Blend especial de essências para redução de ansiedade e stress",
                preco: 55.90,
                estoque: 18,
                categoria: "terapêutica",
                imagem: "https://images.unsplash.com/photo-1606704589775-b5e6aee1b5b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 5,
                nome: "Kit Presente Romance",
                descricao: "Kit especial com 3 velas aromáticas para casais",
                preco: 129.90,
                estoque: 12,
                categoria: "presentes",
                imagem: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            },
            {
                id: 6,
                nome: "Vela Baunilha Conforto",
                descricao: "Doce aroma de baunilha que traz aconchego e conforto",
                preco: 42.90,
                estoque: 35,
                categoria: "aromática",
                imagem: "https://images.unsplash.com/photo-1585327966292-6635cd8ff2d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
            }
        ];
    }

    configurarEventListeners() {
        // Smooth scroll para links de navegação
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    filtrarProdutos(categoria) {
        this.categoriaAtual = categoria;
        
        if (categoria === 'todos') {
            this.produtosFiltrados = this.produtos;
        } else {
            this.produtosFiltrados = this.produtos.filter(produto => 
                produto.categoria === categoria
            );
        }
        
        this.renderizarProdutos();
    }

    renderizarProdutos() {
        const container = document.getElementById('lista-produtos');
        
        if (this.produtosFiltrados.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <h4 class="text-muted">Nenhum produto encontrado</h4>
                    <p class="text-muted">Tente alterar os filtros de busca.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.produtosFiltrados.map(produto => `
            <div class="col-md-4 col-lg-3">
                <div class="card product-card">
                    <img src="${produto.imagem}" class="card-img-top" alt="${produto.nome}">
                    <div class="card-body">
                        <span class="badge bg-lilas mb-2">${produto.categoria}</span>
                        <h5 class="card-title">${produto.nome}</h5>
                        <p class="card-text">${produto.descricao}</p>
                        <div class="mt-auto">
                            <p class="price">R$ ${produto.preco}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="text-muted small">Estoque: ${produto.estoque}</span>
                                <button class="btn btn-indigo btn-sm" onclick="app.adicionarAoCarrinho(${produto.id})">
                                    <i class="fas fa-cart-plus me-1"></i> Add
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

        const itemExistente = this.carrinho.find(item => item.id === produtoId);

        if (itemExistente) {
            if (itemExistente.quantidade >= produto.estoque) {
                this.mostrarNotificacao('Estoque insuficiente!', 'error');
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
        this.mostrarNotificacao('Produto adicionado ao carrinho!', 'success');
    }

    removerDoCarrinho(produtoId) {
        this.carrinho = this.carrinho.filter(item => item.id !== produtoId);
        this.salvarCarrinho();
        this.atualizarContadorCarrinho();
        this.renderizarCarrinho();
        this.mostrarNotificacao('Produto removido do carrinho!', 'info');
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
                this.mostrarNotificacao('Quantidade maior que o estoque disponível!', 'error');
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
        document.getElementById('carrinho-count').textContent = total;
    }

    renderizarCarrinho() {
        const container = document.getElementById('carrinho-itens');
        
        if (this.carrinho.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">Seu carrinho está vazio</h5>
                    <p class="text-muted">Adicione alguns produtos incríveis!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.carrinho.map(item => `
            <div class="carrinho-item">
                <div class="d-flex align-items-center">
                    <img src="${item.imagem}" alt="${item.nome}" class="rounded me-3" style="width: 60px; height: 60px; object-fit: cover;">
                    <div>
                        <h6 class="mb-1">${item.nome}</h6>
                        <p class="mb-0 text-muted">R$ ${item.preco}</p>
                    </div>
                </div>
                <div class="d-flex align-items-center">
                    <div class="btn-group btn-group-sm me-3">
                        <button class="btn btn-outline-indigo" onclick="app.atualizarQuantidadeCarrinho(${item.id}, ${item.quantidade - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="btn btn-outline-indigo disabled">${item.quantidade}</span>
                        <button class="btn btn-outline-indigo" onclick="app.atualizarQuantidadeCarrinho(${item.id}, ${item.quantidade + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <span class="me-3 fw-bold">R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
                    <button class="btn btn-sm btn-outline-danger" onclick="app.removerDoCarrinho(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        const total = this.carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
        document.getElementById('carrinho-total').textContent = total.toFixed(2);
    }

    async finalizarCompra() {
        if (this.carrinho.length === 0) {
            this.mostrarNotificacao('Seu carrinho está vazio!', 'error');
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

        try {
            const response = await fetch('http://localhost:5000/api/pagamento/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    itens: this.carrinho
                })
            });

            const data = await response.json();
            
            if (data.init_point) {
                // Redirecionar para o pagamento
                window.location.href = data.init_point;
            } else {
                throw new Error('Erro ao criar pagamento');
            }
        } catch (error) {
            console.error('Erro ao processar pagamento:', error);
            this.mostrarNotificacao('Erro ao processar pagamento. Tente novamente.', 'error');
        }
    }

    mostrarNotificacao(mensagem, tipo = 'info') {
        // Criar notificação toast
        const toastContainer = document.getElementById('toast-container') || this.criarToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${this.getToastColor(tipo)} border-0`;
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-${this.getToastIcon(tipo)} me-2"></i>
                    ${mensagem}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        // Remover toast após ser escondido
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    criarToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
        return container;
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
    app.renderizarCarrinho();
    const carrinhoModal = new bootstrap.Modal(document.getElementById('carrinhoModal'));
    carrinhoModal.show();
}

function finalizarCompra() {
    app.finalizarCompra();
}

function filtrarProdutos(categoria) {
    // Atualizar botões ativos
    const botoes = document.querySelectorAll('.btn-group .btn');
    botoes.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Aplicar filtro
    app.filtrarProdutos(categoria);
}

// Inicializar app quando DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    window.app = new TransmutarVelas();
});

// Adicionar CSS para as notificações toast
const toastStyles = `
.toast-container .toast {
    margin-bottom: 0.5rem;
}
`;
const styleSheet = document.createElement('style');
styleSheet.textContent = toastStyles;
document.head.appendChild(styleSheet);