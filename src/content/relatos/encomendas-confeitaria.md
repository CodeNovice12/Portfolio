---
ordem: 3
resumo: Um site de encomendas que só aceita o pedido se a cozinha der conta do dia.
desenho:
  arquivo: encomendas
  descricao: Desenho de um calendário com um dia marcado, ao lado de um bolo
---

## O problema

Uma confeitaria caseira vende por encomenda, com data marcada. O risco é aceitar mais do que dá para produzir em um dia. Aplicativos de entrega resolvem o pedido de agora, não o de sábado que vem.

O nome da confeitaria e o código ficam fora desta página.

## Como funciona

O cliente escolhe os doces e o dia. O sistema confere a antecedência, o pedido mínimo e quanto da produção daquele dia já está reservado. Se não couber, explica o motivo.

A confeiteira tem um painel para confirmar pedidos, fechar datas e mudar catálogo e regras, sem depender de programador.

## As decisões

### Dois pedidos não ocupam a mesma vaga

Se dois clientes pedem o último espaço juntos, os dois podem ler "ainda cabe". Por isso o sistema tranca aquele dia e aquele tipo de doce enquanto confere e grava.

### Uma reserva que vence sozinha

Pedido sem confirmação segura a vaga por um prazo. Depois disso, deixa de contar, sem precisar de uma tarefa agendada para limpar.

### A regra é dado, não código

Capacidade, antecedência e taxas ficam no banco. Se uma regra não foi configurada, o sistema recusa o pedido em vez de adivinhar.

### O endereço de quem cozinha é segredo

A taxa sai da distância até a casa da confeiteira. O site mostra a taxa e nunca a distância: testando alguns endereços, alguém descobriria onde ela mora.

## O que os testes provam

- Doze pedidos ao mesmo tempo, em um dia em que só cabem três: três entram, nove são recusados.
- Pedidos com doces diferentes, em ordens diferentes, não travam um ao outro.
- O preço de um pedido não muda se o catálogo mudar depois.
