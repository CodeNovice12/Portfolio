# Crônicas de um Desenvolvedor

Meu portfólio em forma de livro medieval: a capa abre sobre a mesa, à luz de vela, e cada projeto é uma missão.

**[Abrir o site](https://portfolio-six-coral-yk866rtign.vercel.app/)**

![Capa do livro sobre a mesa](tests/referencias/computador-capa.png)

## Como funciona

- **No computador**, o livro abre e as páginas viram, por botão, aba, teclado ou puxando a folha pela borda.
- **No celular**, o mesmo conteúdo vira texto corrido, fácil de ler com o polegar.
- **Relatos** contam a história completa dos projetos principais, cada um com endereço próprio.
- **Versão rápida** resume três projetos e o contato para quem tem pouco tempo.
- **Sem JavaScript**, o livro inteiro continua legível.

## Tecnologias

[Astro](https://astro.build) gera o HTML pronto; TypeScript cuida só do que se mexe. Conteúdo em Markdown, testes com Playwright e axe, CI no GitHub Actions e deploy na Vercel.

## Estrutura

```
src/
  content/       os textos: capítulos, projetos, relatos, experiências e estudos
  components/
    scene/       a mesa, a vela e os objetos
    book/        capa, livro aberto e versão rápida
    content/     as peças usadas dentro das páginas
  book/          o comportamento: abertura, fechamento, virada, navegação e medidas
  styles/        um arquivo por parte da página
  config/        nome, contatos e currículo
  assets/        texturas e desenhos
scripts/         geradores das texturas, dos desenhos e da imagem de compartilhamento
tests/           navegação, layout, acessibilidade, peso e visual
```

## A virada de página

Sem biblioteca: a folha é uma fila de 20 tiras do próprio texto, dobradas em 3D com CSS.

- `curl.ts` calcula a curva, a luz da vela e a sombra. Só contas, testadas sem abrir o livro.
- `leaf.ts` monta as tiras e aplica as contas.
- `turner.ts` decide qual folha vira e cuida do mouse.
- `deckle.ts` recorta a borda irregular do papel.

## Decisões

- **Astro, e não React.** O site é quase todo texto. O HTML sai pronto, os buscadores leem tudo e o navegador recebe só 11 KB de JavaScript.
- **Um arquivo por projeto.** O livro e a Versão rápida leem o mesmo Markdown, então não há texto repetido para esquecer de atualizar.
- **Virada de página própria.** A biblioteca usada antes estava parada desde 2021 e girava a folha reta. O código novo curva o papel, e a conta da curva tem teste.
- **Texto corrido no celular.** Página dupla em tela pequena vira letra miúda. O conteúdo é o mesmo; muda a forma de ler.
- **Limite de peso no CI.** O teste falha se a primeira visita passar de 400 KB no computador ou 350 KB no celular.
- **Comparação de imagens.** Num site em que o visual é o produto, um CSS quebrado precisa aparecer antes do deploy.

## Rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

## Mudar o conteúdo

- **Projeto:** crie um arquivo em `src/content/projetos/` e chame `<Projeto id="nome-do-arquivo" />` no capítulo. O build avisa se faltar um campo.
- **Relato:** crie em `src/content/relatos/` um arquivo com o mesmo nome do projeto. A página e os links aparecem sozinhos.
- **Capítulo:** os arquivos de `src/content/capitulos/` seguem o número do nome. Cada `<Pagina>` é uma face do livro, e o total precisa ser par.
- **Contato e currículo:** `src/config/site.ts`.
- **Imagem de compartilhamento:** mudou a capa? Rode `node scripts/share-image.mjs` com o `npm run preview` aberto.

## Testar

```bash
npx playwright install chromium   # só na primeira vez
npm run build
npm test
```

Mudou o visual de propósito? Rode `npm run test:update` e confira as imagens novas de `tests/referencias/` no PR.
