---
ordem: 2
resumo: Um planejador de entregas que diz o que não coube e quanto custa cada escolha.
---

## O problema

Muita operação de entrega é planejada em planilha. Isso costuma trazer três dores: entregas somem sem aviso quando não cabem em nenhuma rota, mudar a frota exige mexer no programa, e ninguém sabe quanto custa perder um caminhão.

## O que ele faz

Lê locais, demandas e frota em CSV ou Excel e devolve as rotas do dia. Também compara cenários. Este é o resultado com a distribuidora fictícia que acompanha o código:

| Cenário | Rotas | Custo | Não atendido |
|---|---|---|---|
| Base | 6 | 2.454,97 | 0 |
| Frota reduzida | 7 | 2.344,13 | 90 |
| Regiões separadas | 7 | 2.518,57 | 0 |

A frota reduzida parece a mais barata, mas deixa 90 de volume sem entregar. Por isso o programa indica o cenário mais barato entre os que mais atendem.

## As decisões

### Nenhum local some

Ou a entrega entra em uma rota, ou aparece como não atendida, com o motivo.

### Quem confere não é quem calcula

Cada plano passa por um código separado do que criou as rotas. Ele refaz as contas de volume, capacidade, frota, quilômetros e custo. Se algo não fecha, o plano não sai.

### Um método próprio, e medido

O programa monta 30 planos e fica com o melhor. Em 60 casos pequenos, comparados com a solução ótima, acertou 56. No pior deles, ficou 6,45% acima.

### Regras longe dos arquivos

O núcleo não sabe se os dados vieram de CSV ou Excel. Um teste falha se alguém misturar as duas coisas.

## O que os testes provam

São 254 testes. Entre eles, 150 operações sorteadas passam por todas as regras a cada execução.

## O que ainda falta

- Não garante a melhor rota possível.
- Sem distâncias informadas, estima pela linha reta. Serve para comparar cenários, não para fechar frete.
- Ainda não considera janela de horário nem jornada do motorista.
- Só tem linha de comando.
