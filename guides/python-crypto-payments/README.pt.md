# Como receber pagamentos em ETH com Python e Flask

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guias](../README.pt.md) · [Referência da API](../../docs/pt/api.md) · [Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Tratamento de erros](../../docs/pt/errors.md)

Crie uma página para vender um ingresso para uma oficina por `0.01 ETH`. O Flask emite a fatura, salva o identificador no servidor e confere se o pagamento corresponde ao pedido. Você pode testar o fluxo inteiro sem uma carteira.

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.pt.md) · [Testes locais](test_app.py)

## Teste o pagamento sem chave

Use o Python 3.10 ou posterior. Execute os comandos na raiz do repositório em um terminal POSIX. A primeira instalação baixa o Flask 3.1.3 e suas dependências. Os testes e a demonstração funcionam sem chave e sem acesso à API externa.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

Abra `http://127.0.0.1:5051/`. Clique em **Create test invoice** e confira o estado `pending`. Em seguida, clique em **Simulate payment** e **Check status**. O estado continuará como `paid`. A simulação é local e não transfere fundos nem entrega o pedido.

## Como o servidor confere a fatura

O formulário envia uma ação e um token de proteção contra requisições forjadas. O Flask define o preço, o ativo e a rede. O processo mantém na memória um único pedido compartilhado entre abas e navegadores. Reinicie o servidor para repetir a demonstração.

No Sandbox, antes de usar a chave, o servidor procura `sandbox_v1` na resposta de `GET /v1/health`. O SDK cria a fatura com `POST /v1/invoices`. O botão **Check status** consulta `GET /v1/invoices/{id}` com o identificador salvo. O navegador não pode alterar o valor nem marcar o pedido como pago.

A função `wei()` completa a parte decimal até 18 casas e converte o texto em ETH em um número inteiro de wei. `verify()` compara `asked` com o preço do pedido e `amount_raw` com o valor da fatura. Ao atualizar, o valor precisa ser igual ao atribuído na criação.

O servidor confere o identificador da fatura, o projeto, a referência do pedido, a rede, o ativo e `sandbox: true`. Só aceita o estado `paid` se o valor recebido no campo `paid`, em unidades mínimas, for igual a `amount_raw`. Pagamentos parciais, atrasados ou em excesso exigem análise. A verificação também rejeita valores abaixo do preço e pagamentos marcados com `needs_decision`.

## Conecte o projeto ao Sandbox

Interrompa a demonstração com `Ctrl+C`. Escolha um projeto de pagamentos no Sandbox com endereço de teste na rede Ethereum para ETH. Defina estas variáveis de ambiente apenas no servidor. Mantenha as credenciais fora do código-fonte, das URLs e do histórico do terminal.

- `CRYPTANIO_API_KEY` — Uma chave `ck_test_…` com permissão para ler e criar faturas no projeto. O exemplo recusa chaves Live.
- `CRYPTANIO_PROJECT_ID` — O identificador do projeto do Sandbox como texto.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Uma chave de operação exclusiva para este pedido, com 16 a 80 letras ASCII, dígitos, hífens ou sublinhados. Salve a chave junto com a requisição antes da primeira tentativa. Use uma chave diferente para cada novo pedido.

Inicie o servidor novamente com o modo Sandbox ativado explicitamente.

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

Clique em **Create test invoice**. Na conta do Sandbox, localize a fatura pelo identificador e simule um pagamento confirmado no valor integral da fatura. Volte à página e clique em **Check status**. O aplicativo não exibe um endereço de pagamento. **Não envie fundos.** Os destinatários configurados no Sandbox podem receber notificações reais.

## Como resolver problemas

Se o formulário retornar `403` ou `409`, recarregue a página. Se aparecer `502` ou `unverified`, confira o projeto, as permissões, o endereço de teste e a fatura na conta. Se perder a resposta da criação, repita a requisição original com a mesma chave. Se o tempo de espera acabar, o resultado continua incerto.

Este servidor de desenvolvimento aceita apenas um pedido e deve rodar no seu computador. Uma loja precisa autenticar os usuários, manter os pedidos em armazenamento persistente e impedir entregas duplicadas por meio de uma transação atômica. O Sandbox não comprova pagamentos reais.

[Cryptanio Wiki · O que é uma fatura de pagamento](https://cryptanio.com/pt/wiki/o-que-e-uma-fatura/)
