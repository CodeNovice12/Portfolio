/* O livro aberto: monta as páginas, navega e mostra a posição. */
import { deckle } from './deckle';
import { byId } from './dom';
import { canFlip, isAnimated, spread } from './measures';
import { createTurner, type Turner } from './turner';

const reader = byId('reader');
const stage = byId('stage');
const book = byId('readerBook');
const nav = byId('readerTabs');
const status = byId('pageStatus');
const previousBtn = byId<HTMLButtonElement>('prevBtn');
const nextBtn = byId<HTMLButtonElement>('nextBtn');

const TAB_BAR = 90; // altura das abas fixas no texto corrido

/* As páginas como vieram do HTML. Cada montagem usa cópias, com a borda e o
   tamanho daquela tela. */
const originals = [...book.querySelectorAll<HTMLElement>('.sheet')];
originals.forEach((sheet, i) => {
  sheet.classList.add(i % 2 === 0 ? 'sheet--left' : 'sheet--right');
  sheet.querySelector('.folio')!.textContent = String(i + 1);
});

const tabs = [...nav.querySelectorAll('button')].map(button => ({
  button,
  page: originals.findIndex(sheet => sheet.dataset.tab === button.textContent),
}));

let page = 0;
let turner: Turner | null = null;

const leftOf = (n: number) => n - (n % 2);

function showPosition(current: number) {
  page = current;
  // No livro, a posição é a dupla aberta: vale o último capítulo que começa nela.
  const visible = turner ? page + 1 : page;
  const active = tabs.findLast(tab => tab.page <= visible);
  for (const tab of tabs) {
    const on = tab === active;
    if (on === tab.button.hasAttribute('aria-current')) continue;
    if (on) {
      tab.button.setAttribute('aria-current', 'true');
      nav.scrollLeft = tab.button.offsetLeft - (nav.clientWidth - tab.button.offsetWidth) / 2;
    } else {
      tab.button.removeAttribute('aria-current');
    }
  }
  if (!turner) return;
  // o maço de folhas passa de um lado para o outro (styles/open-book.css)
  stage.style.setProperty('--lido', (page / (originals.length - 2)).toFixed(3));
  status.textContent = `${page + 1} e ${page + 2} de ${originals.length}`;
  previousBtn.disabled = page === 0;
  nextBtn.disabled = page + 2 >= originals.length;
}

/* A página de um projeto, pelo nome do arquivo dele. -1 se não existe. */
export const pageOf = (project: string) =>
  originals.findIndex(sheet =>
    [...sheet.querySelectorAll<HTMLElement>('[data-projeto]')].some(el => el.dataset.projeto === project));

export function goTo(target: number) {
  if (turner) {
    turner.turnTo(leftOf(target), isAnimated());
    return;
  }
  if (target === 0) window.scrollTo(0, 0);
  else book.children[target]?.scrollIntoView();
  showPosition(target);
}

export function turn(step: 1 | -1) {
  const target = page + step * 2;
  if (turner && target >= 0 && target < originals.length) goTo(target);
}

/* Cópias da dupla aberta, para o livro fechar com ela. null no texto corrido. */
export function openPages() {
  if (!turner) return null;
  const { width, height } = spread();
  const copy = (n: number) => {
    const sheet = originals[n]!.cloneNode(true) as HTMLElement;
    sheet.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    sheet.style.clipPath = deckle(n, width, height);
    return sheet;
  };
  return { left: copy(page), right: copy(page + 1) };
}

export function clear() {
  turner?.destroy();
  turner = null;
  book.replaceChildren();
}

/* Monta o livro no modo que cabe na tela, na posição em que estava. */
export function build(startAt = page) {
  clear();
  const flip = canFlip();
  reader.classList.toggle('is-flip', flip);
  reader.classList.toggle('is-scroll', !flip);
  const sheets = originals.map(sheet => sheet.cloneNode(true) as HTMLElement);

  if (!flip) {
    stage.style.width = '';
    book.append(...sheets);
    goTo(startAt);
    return;
  }

  const { width, height, fontSize } = spread();
  stage.style.width = `${width * 2}px`;
  stage.style.setProperty('--folha', `${width}px`);
  stage.style.setProperty('--letra', `${fontSize.toFixed(2)}px`);
  sheets.forEach((sheet, i) => { sheet.style.clipPath = deckle(i, width, height); });
  turner = createTurner({
    parent: book,
    sheets,
    width,
    height,
    startPage: leftOf(startAt),
    playful: isAnimated(),
    onTurn: showPosition,
  });
  showPosition(leftOf(startAt));
}

/* No texto corrido, as abas acompanham a rolagem. */
function followScroll() {
  if (reader.hidden || turner) return;
  const sheets = [...book.children];
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = sheets.findLastIndex(sheet => sheet.getBoundingClientRect().top <= TAB_BAR);
  showPosition(atEnd ? sheets.length - 1 : Math.max(0, passed));
}

tabs.forEach(tab => tab.button.addEventListener('click', () => goTo(tab.page)));
previousBtn.addEventListener('click', () => turn(-1));
nextBtn.addEventListener('click', () => turn(1));
window.addEventListener('scroll', followScroll, { passive: true });
