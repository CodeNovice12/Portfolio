/* A virada de página. O resto do código só conhece a interface Turner:
   para trocar a biblioteca, basta outra implementação de createTurner. */
import type { PageFlip } from 'page-flip/dist/js/page-flip.module.js';

export interface Turner {
  next(): void;
  previous(): void;
  /* Vai direto à página, sem animação. */
  show(page: number): void;
  destroy(): void;
}

export interface TurnerOptions {
  parent: HTMLElement;
  sheets: HTMLElement[];
  width: number;
  height: number;
  startPage: number;
  onTurn(page: number): void;
}

let Library: typeof PageFlip | undefined;

export const turnerReady = () => !!Library;

/* Só o computador baixa a biblioteca. Se falhar, o livro abre em texto corrido. */
export async function loadTurner(): Promise<void> {
  try {
    Library ??= (await import('page-flip/dist/js/page-flip.module.js')).PageFlip;
  } catch (error) {
    console.warn('A virada de página não carregou; seguindo em texto corrido.', error);
  }
}

export function createTurner({ parent, sheets, width, height, startPage, onTurn }: TurnerOptions): Turner {
  if (!Library) throw new Error('Chame loadTurner() antes de createTurner().');

  const host = document.createElement('div');
  host.style.cssText = `width:${width * 2}px;height:${height}px`;
  host.append(...sheets);
  parent.append(host);

  const flip = new Library(host, {
    width,
    height,
    size: 'fixed',
    usePortrait: false,
    showCover: false,
    autoSize: false,
    maxShadowOpacity: 0.35,
    flippingTime: 800,
    startPage,
  });
  flip.on('flip', e => onTurn(e.data));
  flip.loadFromHTML(sheets);

  return {
    next: () => flip.flipNext(),
    previous: () => flip.flipPrev(),
    show: page => flip.turnToPage(page),
    destroy: () => flip.destroy(), // remove também o elemento do DOM
  };
}
