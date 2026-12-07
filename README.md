# seu-uso

Painel "Seu uso" na barra lateral direita do Claude: mostra o uso da sessão atual (janela de 5h) e da semana, cada um com percentual, barra de progresso e horário de reinício. A barra fica azul, amarela a partir de 65% e vermelha a partir de 85%. Também mostra uma mensagem de status e o custo estimado da sessão. Abre sozinho ao iniciar a sessão, ou com `/uso`. Os limites só existem em contas com assinatura.

## Instalar

No prompt de uma sessão de terminal:

```
/plugin install seu-uso --marketplace mauriciokataoka/claude-usage-mod
```

Num shell:

```
claude plugin install seu-uso --marketplace mauriciokataoka/claude-usage-mod
```

No app desktop, onde `/plugin` não roda: clique em + ao lado da caixa de prompt, depois Plugins, Add marketplace com `mauriciokataoka/claude-usage-mod`, depois Add plugin.
