# Crônicas de um Desenvolvedor

Meu portfólio em forma de livro medieval: a capa abre sobre a mesa, à luz de vela, e cada projeto é uma missão.

**[Abrir o site](https://portfolio-six-coral-yk866rtign.vercel.app/)**

![Capa do livro sobre a mesa](tests/referencias/computador-capa.png)

## Como funciona

- **No computador**, o livro abre e as páginas viram, por botão, aba, teclado ou puxando a folha pela borda.
- **No celular**, o mesmo conteúdo vira texto corrido, fácil de ler com o polegar.
- **Versão rápida** resume três projetos e o contato para quem tem pouco tempo.
- **Sem JavaScript**, o livro inteiro continua legível.

## Tecnologias

[Astro](https://astro.build) gera o HTML pronto; TypeScript cuida só do que se mexe. Conteúdo em Markdown, testes com Playwright e axe, CI no GitHub Actions e deploy na Vercel.

## Estrutura

```
src/
  content/       os textos: capítulos, projetos, experiências e estudos
  components/
    scene/       a mesa, a vela e os objetos
    book/        capa, livro aberto e versão rápida
    content/     as peças usadas dentro das páginas
  book/          o comportamento: abertura, virada, navegação e medidas
  styles/        um arquivo por parte da página
  config/        nome, contatos e currículo
  assets/        texturas e desenhos
scripts/         geradores das texturas e dos desenhos (Python)
tests/           navegação, layout, acessibilidade, peso e visual
```

## A virada de página

Sem biblioteca: a folha é uma fila de 20 tiras do próprio texto, dobradas em 3D com CSS.

- `curl.ts` calcula a curva, a luz da vela e a sombra. Só contas, testadas sem abrir o livro.
- `leaf.ts` monta as tiras e aplica as contas.
- `turner.ts` decide qual folha vira e cuida do mouse.
- `deckle.ts` recorta a borda irregular do papel.

## Rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

## Mudar o conteúdo

- **Projeto:** crie um arquivo em `src/content/projetos/` e chame `<Projeto id="nome-do-arquivo" />` no capítulo. O build avisa se faltar um campo.
- **Capítulo:** os arquivos de `src/content/capitulos/` seguem o número do nome. Cada `<Pagina>` é uma face do livro, e o total precisa ser par.
- **Contato e currículo:** `src/config/site.ts`.

## Testar

```bash
npx playwright install chromium   # só na primeira vez
npm run build
npm test
```

Mudou o visual de propósito? Rode `npm run test:update` e confira as imagens novas de `tests/referencias/` no PR.
