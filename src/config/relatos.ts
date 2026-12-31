import { getEntry } from 'astro:content';
import type { Link } from './site';

/* Os links de um projeto, com o relato na frente quando ele existe. */
export async function linksDoProjeto(id: string, links: Link[]): Promise<Link[]> {
  const relato = await getEntry('relatos', id);
  return relato ? [{ texto: 'Ler o relato', url: `/projetos/${id}/` }, ...links] : links;
}
