# Como receber USDT na rede Ethereum com PHP

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guias](../README.pt.md) · [Referência da API](../../docs/pt/api.md) · [Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Tratamento de erros](../../docs/pt/errors.md)

Emita uma fatura de `12.50 USDT` pela impressão de uma foto. O exemplo usa o token ERC-20 na rede Ethereum e mostra por que o valor da fatura pode ser ligeiramente diferente do preço do pedido e como o PHP confere os dois valores.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.pt.md) · [Testes locais](test_checkout.py)

## Teste o pagamento sem chave

Use o PHP 8.1 ou posterior com cURL e sessões habilitadas. Os testes também usam a biblioteca padrão do Python 3.10 ou posterior. Execute os comandos na raiz do repositório. Com `-t`, apenas a pasta `public` fica acessível ao navegador. O SDK e o código do servidor ficam fora dela. Você não precisa de chave nem de acesso à API externa.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Abra `http://127.0.0.1:8052/`. Clique em **Create test invoice** e confira o estado `pending`. Em seguida, clique em **Simulate payment** e **Check status**. O estado continuará como `paid`. A simulação é local e não transfere fundos nem entrega o pedido.

## Como o servidor confere a fatura

O formulário envia uma ação e um token de proteção contra requisições forjadas. O PHP salva na sessão os dados verificados da fatura. Na demonstração, `asked` é `12.5` e `amount` é `12.500001`. A diferença de uma unidade mínima permite distinguir duas faturas. Exclua o cookie da sessão para repetir a demonstração.

No Sandbox, antes de usar a chave, o servidor procura `sandbox_v1` na resposta de `GET /v1/health`. O SDK cria a fatura com `POST /v1/invoices`. O botão **Check status** consulta `GET /v1/invoices/{id}` com o identificador salvo. O navegador não pode alterar o valor nem marcar o pedido como pago.

A função `units()` completa a parte decimal até seis casas sem usar ponto flutuante. A fatura de demonstração corresponde a `12500001` unidades mínimas. `verifyInvoice()` compara `asked` com o preço, confere `amount_raw` e, ao atualizar, compara o valor com a fatura original. Outras redes podem usar outra precisão.

O servidor confere o identificador da fatura, o projeto, a referência do pedido, a rede, o ativo e `sandbox: true`. Só aceita o estado `paid` se o valor recebido no campo `paid`, em unidades mínimas, for igual a `amount_raw`. Pagamentos parciais, atrasados ou em excesso exigem análise. A verificação também rejeita valores abaixo do preço e pagamentos marcados com `needs_decision`.

## Conecte o projeto ao Sandbox

Interrompa a demonstração com `Ctrl+C`. Escolha um projeto de pagamentos no Sandbox com endereço de teste na rede Ethereum para USDT. Defina estas variáveis de ambiente apenas no servidor. Mantenha as credenciais fora do código-fonte, das URLs e do histórico do terminal.

- `CRYPTANIO_API_KEY` — Uma chave `ck_test_…` com permissão para ler e criar faturas no projeto. O exemplo recusa chaves Live.
- `CRYPTANIO_PROJECT_ID` — O identificador do projeto do Sandbox como texto.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Uma chave de operação exclusiva para este pedido, com 16 a 80 letras ASCII, dígitos, hífens ou sublinhados. Salve a chave junto com a requisição antes da primeira tentativa. Use uma chave diferente para cada novo pedido.

Inicie o servidor novamente com o modo Sandbox ativado explicitamente.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Clique em **Create test invoice**. Na conta do Sandbox, localize a fatura pelo identificador e simule um pagamento confirmado no valor integral da fatura. Volte à página e clique em **Check status**. O aplicativo não exibe um endereço de pagamento. **Não envie fundos.** Os destinatários configurados no Sandbox podem receber notificações reais.

## Como resolver problemas

Se o formulário retornar `403` ou `409`, recarregue a página. Se aparecer `502` ou `unverified`, confira o projeto, as permissões, o endereço de teste e a fatura na conta. Se perder a resposta da criação, repita a requisição original com a mesma chave. Se o tempo de espera acabar, o resultado continua incerto.

Este servidor de desenvolvimento aceita apenas um pedido e deve rodar no seu computador. Uma loja precisa autenticar os usuários, manter os pedidos em armazenamento persistente e impedir entregas duplicadas por meio de uma transação atômica. O Sandbox não comprova pagamentos reais.

[Cryptanio Wiki · Como aceitar pagamentos em USDT no seu site](https://cryptanio.com/pt/wiki/aceitar-pagamentos-usdt-site/)
