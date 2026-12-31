---
ordem: 1
resumo: Como vender ingressos sem vender o mesmo assento duas vezes, mesmo com dez pessoas clicando juntas.
---

## O problema

Quando um evento abre a venda, várias pessoas querem o mesmo lugar no mesmo instante. Se o sistema só pergunta "está livre?" e depois grava, duas pessoas podem ouvir "sim" e as duas compram.

O desafio Elite Dev 2026, da Verzel, pedia uma plataforma completa em sete dias: o organizador publica eventos, o cliente compra e a portaria confere o ingresso.

## As decisões

### Um assento, um dono

São duas barreiras. A primeira tranca a linha do assento no banco: quem chega depois espera e já encontra o lugar ocupado. A segunda é uma regra do próprio banco, que só aceita uma reserva ativa por assento:

```sql
CREATE UNIQUE INDEX uq_reservation_seat_active
ON reservations (seat_id)
WHERE seat_id IS NOT NULL AND status <> 'CANCELLED';
```

As canceladas ficam de fora de propósito. Se o pagamento é recusado, o assento volta para a venda.

### Um ingresso que não se falsifica nem se repete

O QR leva os dados do ingresso assinados pelo servidor. Mudar uma letra invalida o código. Na portaria o ingresso também é trancado durante a leitura, então duas pessoas com o mesmo QR não entram juntas.

### Testes no banco de verdade

Trancar linhas e criar índices parciais são recursos do PostgreSQL. Testar em um banco mais simples passaria sem provar nada. Por isso a suíte roda em um PostgreSQL real, inclusive no CI.

## O que os testes provam

- Dez compradores disputam o mesmo assento: exatamente um consegue.
- Cinco leituras simultâneas do mesmo QR: exatamente uma entrada.
- Pagamento recusado não gera ingresso e devolve o assento.

## Como a IA participou

Usei o Claude como mentor técnico, e boa parte dos arquivos base foi gerada com apoio dele. Li, testei e ajustei cada parte. O registro do projeto conta também os erros que apareceram e como foram resolvidos.

## O que ainda falta

- Uma reserva sem pagamento não expira. Em produção, precisaria de um prazo.
- O pagamento é simulado.
- A portaria digita ou cola o código; a leitura pela câmera não foi feita.
