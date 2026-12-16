# Guias de integração

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Início](../README.pt.md) · [Início rápido](../docs/pt/quick-start.md) · [Exemplos](../examples/README.pt.md) · [Sandbox](../docs/pt/sandbox.md)

Comece pela demonstração local de cada guia. Execute os comandos na raiz do repositório. O Node.js 24 LTS dispensa pacotes adicionais. As demonstrações usam dados locais e funcionam sem chave de API.

| Guia | Ferramentas |
| --- | --- |
| [Como receber pagamentos em ETH com Python e Flask](python-crypto-payments/README.pt.md) | Python 3.10+ · Flask 3.1.3 |
| [Como receber USDT na rede Ethereum com PHP](php-usdt-payments/README.pt.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Testar o pagamento de uma fatura com um bot do Telegram](telegram-payment-bot/README.pt.md) | Node.js 24 |
| [Confirmar uma encomenda uma única vez com um webhook assinado](webhook-order-confirmation/README.pt.md) | Node.js 24 · SQLite |
| [Monitorar vários endereços de carteira no mesmo projeto](wallet-monitoring/README.pt.md) | Node.js 18+ |
| [Do carrinho à fatura em USDT](shopping-cart/README.pt.md) | Node.js 24 |
| [Criar uma página de doações com o Cryptanio Pay](crypto-donations/README.pt.md) | Node.js 24 |
| [Conceder 30 dias de acesso após o pagamento de uma fatura](subscription-access/README.pt.md) | Node.js 24 · SQLite |
| [Exibir eventos de pagamento em tempo real](realtime-events/README.pt.md) | Node.js 18+ |
| [Testar pagamentos antes e depois do vencimento da fatura](sandbox-payments/README.pt.md) | Node.js 18+ |

## Executar os dez exemplos e seus testes

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Mantenha as credenciais no servidor. Nunca envie fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**
