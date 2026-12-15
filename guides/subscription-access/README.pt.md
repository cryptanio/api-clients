# Conceder 30 dias de acesso após o pagamento de uma fatura

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.pt.md) · [Sandbox](../../docs/pt/sandbox.md)

Um leitor paga 0,01 ETH por 30 dias de acesso. A aplicação calcula a data de validade a partir das faturas pagas. Não há débitos automáticos na carteira. O Pay e as subscrições integradas da Cryptanio não estão disponíveis no Sandbox.

## Execução local

Execute os comandos na raiz do repositório. O Node.js 24 LTS dispensa pacotes adicionais. As demonstrações usam dados locais e funcionam sem chave de API.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

A primeira verificação devolve `granted` e a seguinte devolve `duplicate`. No exemplo, o pagamento de 1 de janeiro dá acesso até às 12:00 UTC de 31 de janeiro. O SQLite regista cada fatura uma vez. Uma renovação antecipada acrescenta 30 dias ao prazo atual. Se o acesso já tiver expirado, o novo período começa na data do pagamento.

## Teste no Sandbox

Crie no Sandbox uma fatura de 0,01 ETH na rede Ethereum com uma `reference` única para este período. Simule um pagamento confirmado. Defina `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` e `CRYPTANIO_REFERENCE` com os dados da encomenda guardada. Em `CRYPTANIO_API_KEY` use uma chave `ck_test_` com acesso de leitura a `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

O comando consulta a fatura duas vezes. O estado tem de ser `paid`, sem decisões pendentes, e o montante recebido `paid` tem de coincidir com `amount_raw`. Com `hold` o acesso não é prolongado. Em caso de erro, verifique a encomenda, o montante e a hora UTC do servidor. A demonstração guarda os dados em memória. Na sua aplicação, use uma base de dados persistente e associe a encomenda à conta no servidor.

**Mantenha as credenciais no servidor. Nunca envie fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**

[Cryptanio Wiki · Como receber pagamentos em criptomoedas por uma assinatura](https://cryptanio.com/pt/wiki/receber-pagamentos-criptomoedas-assinaturas/)
