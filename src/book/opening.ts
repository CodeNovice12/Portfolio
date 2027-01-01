/* A capa gira, a folha de rosto vira e o livro cresce até o tamanho de leitura.
   Para fechar, o caminho de volta. As folhas são cópias das páginas: o texto já está nelas.
   O movimento está em styles/closed-book.css; aqui ficam o alvo e os tempos. */
import { byId } from './dom';
import { spread } from './measures';
import type { Leaves } from './reader';

const DURATION = 1550;
const FADE = 350;
const CLOSING = { handOver: 220, candle: 500, total: 1700 };

const landing = byId('landing');
const tome = byId('tome');

let timers: number[] = [];
const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

function stop() {
  timers.forEach(clearTimeout);
  timers = [];
  document.body.classList.remove('is-turning');
  landing.classList.remove('is-closing');
}

const clearPages = () => tome.querySelectorAll('.tome-page').forEach(page => page.remove());

export function cancelOpening() {
  stop();
  clearPages();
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

/* Põe no livro fechado as páginas do livro aberto, no mesmo lugar e tamanho. */
function lay({ right, turning }: Leaves) {
  const { width, height, fontSize } = spread();
  tome.style.setProperty('--folha', `${width}px`);
  tome.style.setProperty('--altura', `${height}px`);
  tome.style.setProperty('--letra', `${fontSize.toFixed(2)}px`);
  const page = (sheet: HTMLElement, kind = '', i = 0) => {
    const element = document.createElement('div');
    element.className = `tome-page is-flip ${kind}`;
    element.style.setProperty('--i', String(i));
    element.inert = true;
    element.append(sheet);
    return element;
  };
  tome.querySelector('.tome-block')!.after(
    page(right),
    ...turning.flatMap(({ front, back }, i) => [
      page(front, 'tome-face', i),
      page(back, 'tome-face tome-face--back', i),
    ]),
  );
}

export function playOpening(leaves: Leaves, onEnd: () => void) {
  cancelOpening();
  landing.classList.remove('is-opening');
  window.scrollTo(0, 0);
  still(() => { // mede o livro parado, mesmo que ele ainda esteja fechando
    aim();
    lay(leaves);
  });
  landing.classList.add('is-opening');
  document.body.classList.add('is-turning');
  later(onEnd, DURATION);
}

/* A capa só sai depois que o livro aberto aparece por cima dela. */
export function hideCover(animated: boolean) {
  stop();
  const hide = () => {
    landing.hidden = true;
    clearPages();
  };
  if (animated) later(hide, FADE);
  else hide();
}

export function showCover() {
  cancelOpening();
  landing.hidden = false;
  landing.classList.remove('is-opening');
}

interface Closing {
  leaves: Leaves;
  onHandOver(): void; // o livro de leitura já pode sair
  onCandle(): void; // a vela e os objetos voltam ao lugar
}

/* As folhas voltam, a capa cai por cima e o livro retorna ao centro da mesa. */
export function playClosing({ leaves, onHandOver, onCandle }: Closing) {
  cancelOpening();
  landing.hidden = false;
  still(() => {
    landing.classList.remove('is-opening');
    aim();
    lay(leaves);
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
