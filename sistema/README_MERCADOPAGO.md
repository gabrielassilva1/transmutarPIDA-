# 💳 Configuração do Mercado Pago

Este guia explica como configurar a integração com o Mercado Pago para processar pagamentos no site Transmutar Velas.

## 📋 Pré-requisitos

1. Conta no Mercado Pago (criar em https://www.mercadopago.com.br)
2. Python 3.8+
3. Dependências instaladas (`pip install -r requirements.txt`)

## 🔑 Obtendo Credenciais

### Passo 1: Acessar o Painel de Desenvolvedores

1. Acesse: https://www.mercadopago.com.br/developers/panel
2. Faça login com sua conta Mercado Pago
3. Crie uma aplicação (se ainda não tiver uma)

### Passo 2: Copiar Credenciais de Teste

Para ambiente de desenvolvimento/testes:

1. No painel, vá em **Credenciais de teste**
2. Copie:
   - **Access Token** (começa com `TEST-...`)
   - **Public Key** (começa com `TEST-...`)

### Passo 3: Configurar no Backend

Edite o arquivo `sistema/backend/.env`:

```env
MERCADO_PAGO_ACCESS_TOKEN=TEST-1234567890-123456-abcdef1234567890abcdef1234567890-123456789
MERCADO_PAGO_PUBLIC_KEY=TEST-abcdef12-3456-7890-abcd-ef1234567890
```

### Passo 4: Configurar no Frontend

Edite o arquivo `sistema/frontend/js/app.js`:

Na linha onde inicializa o Mercado Pago, substitua a chave pública:

```javascript
async inicializarMercadoPago() {
    try {
        const publicKey = 'TEST-abcdef12-3456-7890-abcd-ef1234567890'; // Sua Public Key aqui
        this.mercadoPago = new MercadoPago(publicKey, {
            locale: 'pt-BR'
        });
        console.log('Mercado Pago SDK inicializado');
    } catch (error) {
        console.error('Erro ao inicializar Mercado Pago:', error);
    }
}
```

## 🧪 Testando a Integração

### Usuários de Teste

O Mercado Pago fornece usuários de teste para simular compradores e vendedores.

1. Acesse: https://www.mercadopago.com.br/developers/panel/test-users
2. Crie dois usuários:
   - **Vendedor**: Para receber pagamentos
   - **Comprador**: Para fazer compras de teste

### Cartões de Teste

Use estes cartões para testar diferentes cenários:

#### ✅ Pagamento Aprovado
- **Número**: 5031 4332 1540 6351
- **CVV**: 123
- **Validade**: 11/25
- **Nome**: APRO (qualquer nome)

#### ⏳ Pagamento Pendente
- **Número**: 5031 4332 1540 6351
- **CVV**: 123
- **Validade**: 11/25
- **Nome**: PEND (deve ser exatamente assim)

#### ❌ Pagamento Recusado
- **Número**: 5031 4332 1540 6351
- **CVV**: 123
- **Validade**: 11/25
- **Nome**: OTHE (deve ser exatamente assim)

#### 🔄 Outros Cenários
- **Nome**: `CALL` - Requer autorização
- **Nome**: `FUND` - Fundos insuficientes
- **Nome**: `SECU` - Código de segurança inválido
- **Nome**: `EXPI` - Cartão vencido
- **Nome**: `FORM` - Erro no formulário

## 🚀 Iniciando o Sistema

### 1. Iniciar o Backend

```bash
cd sistema/backend
python app.py
```

O servidor estará em: http://localhost:5000

### 2. Iniciar o Frontend

Abra o arquivo `sistema/frontend/index.html` em um navegador ou use um servidor HTTP:

```bash
cd sistema/frontend
python -m http.server 8000
```

O site estará em: http://localhost:8000

## 🔄 Fluxo de Pagamento

1. **Cliente adiciona produtos ao carrinho**
2. **Cliente clica em "Finalizar Compra"**
3. **Sistema cria preferência de pagamento no Mercado Pago**
4. **Cliente é redirecionado para checkout do Mercado Pago**
5. **Cliente preenche dados de pagamento**
6. **Mercado Pago processa o pagamento**
7. **Cliente é redirecionado de volta ao site**
8. **Sistema recebe webhook com status do pagamento**
9. **Pedido é atualizado com status do pagamento**

## 📊 Status de Pagamento

- `approved` - Pagamento aprovado
- `pending` - Pagamento pendente
- `rejected` - Pagamento recusado
- `in_process` - Em processamento
- `cancelled` - Cancelado

## 🔐 Segurança

### ⚠️ IMPORTANTE - Produção

Quando for para produção:

1. **NUNCA** exponha suas credenciais de produção
2. Use variáveis de ambiente (`.env`)
3. Adicione `.env` ao `.gitignore`
4. Use HTTPS em produção
5. Valide webhooks com assinatura do Mercado Pago

### Configurar Webhook em Produção

1. Acesse: https://www.mercadopago.com.br/developers/panel/notifications/webhooks
2. Adicione a URL do webhook: `https://seu-dominio.com/api/pagamento/webhook`
3. Selecione eventos: `payment`

## 🎨 Personalização do Checkout

Você pode personalizar cores, logos e textos do checkout:

```python
preference_data = {
    "items": items,
    # ... outros campos
    "back_urls": {
        "success": "https://seu-site.com/success",
        "failure": "https://seu-site.com/failure",
        "pending": "https://seu-site.com/pending"
    },
    "payment_methods": {
        "installments": 12,  # Máximo de parcelas
        "default_installments": 1  # Parcelas padrão
    },
    "statement_descriptor": "TRANSMUTAR VELAS"  # Nome na fatura
}
```

## 📱 Métodos de Pagamento Suportados

- **Cartão de Crédito**: Visa, Mastercard, Amex, Elo, Hipercard
- **Cartão de Débito**: Disponível para alguns bancos
- **Boleto Bancário**: Prazo de vencimento configurável
- **PIX**: Pagamento instantâneo
- **Mercado Pago Wallet**: Saldo da conta Mercado Pago

## 🐛 Troubleshooting

### Erro: "Mercado Pago não configurado"

**Solução**: Verifique se o Access Token está correto no arquivo `.env`

### Erro: "Public Key inválida"

**Solução**: Confirme que a Public Key no `app.js` está correta e corresponde à mesma conta do Access Token

### Pagamento não retorna ao site

**Solução**: Verifique as URLs de retorno (`back_urls`) no backend

### Webhook não está sendo recebido

**Solução**: 
- Certifique-se de que a URL do webhook está acessível publicamente
- Use ngrok ou similar para testes locais
- Verifique os logs do backend

## 📚 Documentação Oficial

- [Documentação Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs)
- [SDK Python](https://github.com/mercadopago/sdk-python)
- [SDK JavaScript](https://github.com/mercadopago/sdk-js)
- [Exemplos de Integração](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/integration-configuration)

## 💡 Dicas

1. **Teste extensivamente** no ambiente de teste antes de usar em produção
2. **Monitore webhooks** para garantir que todos os pagamentos sejam processados
3. **Implemente logs** para rastrear transações
4. **Configure timeout** adequado para requisições
5. **Tenha um plano B** caso o Mercado Pago esteja fora do ar

## 🆘 Suporte

- Mercado Pago: https://www.mercadopago.com.br/developers/pt/support
- Documentação: https://www.mercadopago.com.br/developers/pt/docs

## 📄 Licença

Este projeto utiliza a integração oficial do Mercado Pago. Consulte os termos de uso em:
https://www.mercadopago.com.br/developers/pt/docs/resources/legal/terms-and-conditions

---

**Última atualização**: 2025-01-12
**Versão**: 2.0
