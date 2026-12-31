import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

/* O formato de cada arquivo de conteúdo. Campo faltando ou errado derruba o build,
   com o nome do arquivo na mensagem. */

const markdown = (folder: string, pattern = '*.md') =>
  glob({ base: `./src/content/${folder}`, pattern });

/* Pares "rótulo: valor" mostrados junto do título. */
const ficha = z.record(z.string(), z.string()).default({});

const capitulos = defineCollection({
  loader: markdown('capitulos', '*.mdx'),
  schema: z.object({
    rotulo: z.string().optional(),
    titulo: z.string().optional(),
    aba: z.string().optional(),
  }),
});

const desenho = z.object({ arquivo: z.string(), descricao: z.string() });

const projetos = defineCollection({
  loader: markdown('projetos'),
  schema: z.object({
    missao: z.string(),
    titulo: z.string(),
    ficha,
    tecnologias: z.array(z.string()).default([]),
    links: z.array(z.object({ texto: z.string(), url: z.url() })).default([]),
    /* Com desenho, o projeto ganha a página ilustrada. */
    desenho: desenho.optional(),
    /* Com versaoRapida, ele aparece também no resumo da capa. */
    versaoRapida: z.object({ ordem: z.number(), nome: z.string(), resumo: z.string() }).optional(),
  }),
});

/* A história completa de um projeto, em /projetos/nome-do-arquivo. */
const relatos = defineCollection({
  loader: markdown('relatos'),
  schema: z.object({
    ordem: z.number(),
    resumo: z.string(),
    /* Só quando o projeto não tem desenho no livro. */
    desenho: desenho.optional(),
  }),
});

const registro = z.object({ titulo: z.string(), ficha });

export const collections = {
  capitulos,
  projetos,
  relatos,
  experiencias: defineCollection({ loader: markdown('experiencias'), schema: registro }),
  estudos: defineCollection({ loader: markdown('estudos'), schema: registro }),
};
