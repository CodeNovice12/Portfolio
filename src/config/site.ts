export interface Link {
  texto: string;
  url: string;
}

export const SITE = {
  title: 'Lucas Medeiros | Desenvolvedor Full Stack',
  author: 'Lucas Medeiros',
  description: 'Portfólio de Lucas Medeiros, desenvolvedor Full Stack especializado em dados, web e IA.',
  shareDescription: 'Portfólio interativo — uma jornada contada em código.',
  /* A imagem é public/compartilhar.jpg, gerada por scripts/share-image.mjs. */
  shareImageAlt: 'Livro de couro sobre uma mesa de madeira, à luz de vela: Crônicas de um Desenvolvedor.',
};

/* Aparecem na Versão rápida e na última página do livro. */
export const CONTACTS: Link[] = [
  { texto: 'GitHub', url: 'https://github.com/CodeNovice12' },
  { texto: 'LinkedIn', url: 'https://www.linkedin.com/in/lucas-medeiros-b4777323b/' },
];

/* Link ou caminho do currículo. Vazio = o link não aparece. */
export const RESUME_URL: string = '';
