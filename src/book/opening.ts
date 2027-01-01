/* A capa que gira, as folhas que correm e o livro que cresce até o tamanho de leitura.
   Para fechar, o caminho de volta, com a dupla que estava aberta virando junto.
   O movimento está em styles/closed-book.css; aqui ficam o alvo e os tempos. */
import { byId } from './dom';
import { spread } from './measures';

const DURATION = 1900;
const FADE = 350;
const CLOSING = { handOver: 220, candle: 500, total: 1700 };

const landing = byId('landing');
const tome = byId('tome');

let timers: number[] = [];
const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

export function cancelOpening() {
  timers.forEach(clearTimeout);
  timers = [];
  document.body.classList.remove('is-turning');
  landing.classList.remove('is-closing');
  tome.querySelectorAll('.tome-page').forEach(page => page.remove());
}

/* Leva o livro fechado até a posição e o tamanho do livro aberto. */
function aim() {
  const { width, height, top, spine } = spread();
  const now = tome.getBoundingClientRect();
  tome.style.setProperty('--dx', `${spine - now.left}px`);
  tome.style.setProperty('--dy', `${top + height / 2 - (now.top + now.height / 2)}px`);
  tome.style.setProperty('--sx', `${width / now.width}`);
  tome.style.setProperty('--sy', `${height / now.height}`);
}

/* Aplica uma mudança de imediato, sem transição. */
function still(change: () => void) {
  landing.classList.add('is-still');
  change();
  tome.getBoundingClientRect(); // obriga o navegador a desenhar antes de religar as transições
  landing.classList.remove('is-still');
}

export function playOpening(onEnd: () => void) {
  cancelOpening();
  landing.classList.remove('is-opening');
  window.scrollTo(0, 0);
  still(aim); // mede o livro parado, mesmo que ele ainda esteja fechando
  landing.classList.add('is-opening');
  document.body.classList.add('is-turning');
  later(onEnd, DURATION);
}

/* A capa só sai depois que o livro aberto aparece por cima dela. */
export function hideCover(animated: boolean) {
  cancelOpening();
  if (animated) later(() => { landing.hidden = true; }, FADE);
  else landing.hidden = true;
}

export function showCover() {
  cancelOpening();
  landing.hidden = false;
  landing.classList.remove('is-opening');
}

/* Põe uma página do livro aberto no livro que vai fechar, no mesmo lugar e tamanho. */
function lay(sheet: HTMLElement, side: 'left' | 'right') {
  const page = document.createElement('div');
  page.className = `tome-page tome-page--${side} is-flip`;
  page.inert = true;
  page.append(sheet);
  tome.querySelector('.tome-block')!.after(page);
}

interface Closing {
  pages: { left: HTMLElement; right: HTMLElement };
  onHandOver(): void; // o livro de leitura já pode sair
  onCandle(): void; // a vela e os objetos voltam ao lugar
}

/* As folhas voltam, a capa cai por cima e o livro retorna ao centro da mesa. */
export function playClosing({ pages, onHandOver, onCandle }: Closing) {
  cancelOpening();
  landing.hidden = false;
  still(() => {
    landing.classList.remove('is-opening');
    aim();
    const { width, height, fontSize } = spread();
    tome.style.setProperty('--folha', `${width}px`);
    tome.style.setProperty('--altura', `${height}px`);
    tome.style.setProperty('--letra', `${fontSize.toFixed(2)}px`);
    lay(pages.left, 'left');
    lay(pages.right, 'right');
    landing.classList.add('is-opening', 'is-closing');
  });
  document.body.classList.add('is-turning');
  later(() => {
    onHandOver();
    landing.classList.remove('is-opening');
  }, CLOSING.handOver);
  later(onCandle, CLOSING.handOver + CLOSING.candle);
  later(cancelOpening, CLOSING.handOver + CLOSING.total);
}
