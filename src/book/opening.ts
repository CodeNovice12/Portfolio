/* A capa que gira, as folhas que correm e o livro que cresce até o tamanho de leitura.
   O movimento está em styles/closed-book.css; aqui ficam o alvo e os tempos. */
import { byId } from './dom';
import { spread } from './measures';

const DURATION = 1900;
const FADE = 350;

const landing = byId('landing');
const tome = byId('tome');

let timers: number[] = [];
const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

export function cancelOpening() {
  timers.forEach(clearTimeout);
  timers = [];
  document.body.classList.remove('is-turning');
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

/* O mesmo movimento, ao contrário: começa aberto e fecha. */
export function showCover(animated: boolean) {
  cancelOpening();
  landing.hidden = false;
  if (animated) {
    still(() => {
      landing.classList.remove('is-opening');
      aim();
      landing.classList.add('is-opening');
    });
  }
  landing.classList.remove('is-opening');
}
