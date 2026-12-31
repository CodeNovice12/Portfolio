/* Medidas do livro aberto e a escolha entre livro e texto corrido. */
import { turnerReady } from './turner';

const MIN_SCREEN = { width: 1240, height: 620 };
const MAX_PAGE = { width: 580, height: 700 };
/* Espaço em volta do livro: vela à esquerda, abas à direita, encadernação e barra. */
const GAP = { left: 158, right: 78, top: 30, vertical: 108 };
/* Página em que o texto tem 20px. Página menor, letra menor: a proporção se mantém. */
const BASE = { width: 570, height: 700, font: 20 };

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export const fitsBook = () =>
  window.innerWidth >= MIN_SCREEN.width && window.innerHeight >= MIN_SCREEN.height;

export const canFlip = () => fitsBook() && turnerReady();

export const isAnimated = () => canFlip() && !reduceMotion.matches;

export function spread() {
  const room = window.innerWidth - GAP.left - GAP.right;
  const width = Math.min(MAX_PAGE.width, Math.floor(room / 2));
  const height = Math.min(MAX_PAGE.height, window.innerHeight - GAP.vertical);
  const scale = Math.sqrt((width * height) / (BASE.width * BASE.height));
  return {
    width,
    height,
    top: GAP.top,
    spine: GAP.left + room / 2,
    fontSize: BASE.font * Math.min(1, scale),
  };
}

/* Muda só quando o livro precisa ser refeito. No celular a barra de endereço
   altera a altura o tempo todo, e o texto corrido não se importa. */
export const layoutKey = () => (canFlip() ? `${window.innerWidth}x${window.innerHeight}` : 'texto');
