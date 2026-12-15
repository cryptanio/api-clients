# Sandbox · v1

[English](../sandbox.md) · [简体中文](../zh-CN/sandbox.md) · [Español](../es/sandbox.md) · **Português** · [Deutsch](../de/sandbox.md) · [Français](../fr/sandbox.md) · [Русский](../ru/sandbox.md) · [한국어](../ko/sandbox.md) · [日本語](../ja/sandbox.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

Live e Sandbox compartilham a URL base da API e o contrato v1. Uma chave de teste seleciona dados de teste isolados. O cabeçalho X-Cryptanio-Mode informa o modo. Confira primeiro sandbox_v1 em health.capabilities; a versão da documentação não comprova a implantação.

O Sandbox permite testar endereços, faturas, eventos, entregas, notificações e chaves API sem contratar um serviço pago nem transferir criptomoedas. Pay e assinaturas não estão incluídos nesta versão.

- Abra [Sandbox no Account](https://account.cryptanio.com/payments?environment=sandbox) e escolha um projeto. No espaço de um serviço, um botão à direita da barra de projetos mostra o modo atual. Abra-o para escolher Live ou Sandbox. Em telas estreitas, projetos e controles ficam numa única linha; deslize os projetos ou abra a lista.
- Em Endereços, adicione um endereço de teste. Em Faturas, crie uma fatura de teste com a rede e o valor.
- Antes de simular um pagamento, abra Notificações e adicione um webhook separado ou ative explicitamente o email ou Telegram. Os destinatários Live não são herdados. As mensagens de teste são enviadas aos destinos reais que selecionar.
- Selecione Simular pagamento ao lado de um endereço ou fatura. Na mesma janela aberta, aplique Pagamento pendente e depois Confirmar pagamento para continuar a mesma transação. Escolha Novo pagamento para uma transferência adicional separada. Depois confira Eventos e Entregas.

As 200 faturas por dia são uma cota de criação, não um limite simultâneo. Para o mesmo valor solicitado em um endereço, há no máximo 20 faturas abertas. O valor retornado pode variar em unidades mínimas; use o valor exato da resposta. Encerrar a fatura libera sua vaga; outro endereço de teste usa um pool separado.

POST /v1/simulate exige chave de teste com escrita, permissão simulation e Idempotency-Key. Informe exatamente invoice_id ou watch_id. Omita transaction_id para um pagamento novo e guarde o ID retornado para confirmar ou reverter essa transação. Uma repetição mantém a chave e o corpo; a próxima transição usa uma chave nova.

## Exemplos

Use uma chave de teste com acesso a faturas e permissão de simulação. Escolha uma rede com endereço de teste no projeto. O exemplo usa o ativo nativo. Os avisos podem chegar aos destinatários reais configurados no Sandbox.

[Exemplos](../../examples/README.pt.md)

Use amount_raw para pagamento insuficiente, adicional ou excedente. Uma transação de teste mantém valor e ativo. expire e late afetam apenas a fatura selecionada. A expiração não cria evento ou webhook; pagamentos atrasados seguem as regras normais de aceitação, portanto consulte invoice_status.

Webhooks usam HTTPS e o formato normal de assinatura com um segredo Sandbox separado. Destinatários são configurados explicitamente e nunca herdados de Live. Email e Telegram de teste ficam desativados por padrão. Histórico e reenvio permanecem em Sandbox. Reenviar um webhook não cria outro pagamento.

Sandbox não consome saldos ou cotas Live e não solicita dados de blockchain ou câmbio. Limites da conta: 2 solicitações/s com pico 4, 100 endereços ativos, 200 faturas e 500 eventos por dia UTC, 200 tentativas físicas de envio por dia UTC. Cada envio tem no máximo 3 tentativas e expira após 1 hora ou na próxima meia-noite UTC, o que ocorrer primeiro.

Endereços de demonstração usam formatos normais. Não envie fundos reais para eles. Sandbox não fornece saldo de carteira, QR de pagamento ou link de pagamento mainnet.

O histórico de faturas, eventos, envios e cenários de teste é mantido por 30 dias e pode ser removido na próxima operação Sandbox. Endereços ativos permanecem até você removê-los.

Cada novo envio reserva todas as 3 tentativas da cota diária de 200. Isso permite no máximo 66 novos envios por conta e dia UTC, mesmo que a primeira tentativa seja bem-sucedida.

[Autenticação](authentication.md) · [Erros e repetições seguras](errors.md) · [Redes e limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
