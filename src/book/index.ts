/* Liga as partes: da capa fechada à leitura, e de volta. */
import { byId } from './dom';
import { raiseDust } from './dust';
import { isAnimated, layoutKey } from './measures';
import { cancelOpening, hideCover, playOpening, showCover } from './opening';
import './quick-version';
import * as reader from './reader';

const landing = byId('landing');
const section = byId('reader');
const openBtn = byId('openBtn');
const closeBtn = byId('closeBtn');

type Phase = 'closed' | 'opening' | 'reading';
let phase: Phase = 'closed';
let layout = '';

function open() {
  if (phase !== 'closed') return;
  if (!isAnimated()) {
    read(false);
    return;
  }
  phase = 'opening';
  playOpening(() => read(true));
  document.body.classList.add('is-reading');
}

function read(animated: boolean, page = 0) {
  phase = 'reading';
  document.body.classList.add('is-reading');
  layout = layoutKey();
  section.hidden = false;
  reader.build(page);
  closeBtn.focus({ preventScroll: true });
  hideCover(animated);
}

function close() {
  if (phase === 'closed') return;
  const wasReading = phase === 'reading';
  phase = 'closed';
  cancelOpening();
  if (location.hash) history.replaceState(null, '', location.pathname);
  reader.clear();
  section.hidden = true;
  document.body.classList.remove('is-reading');
  window.scrollTo(0, 0);
  showCover(wasReading && isAnimated());
  openBtn.focus();
}

openBtn.addEventListener('click', open);
closeBtn.addEventListener('click', close);

/* Clicar durante a abertura pula a animação. */
landing.addEventListener('click', e => {
  if (phase === 'opening' && !(e.target as Element).closest('button')) read(true);
});

document.addEventListener('keydown', e => {
  if (phase === 'closed') return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') reader.turn(1);
  if (e.key === 'ArrowLeft') reader.turn(-1);
});

let resizeTimer: number | undefined;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (phase !== 'reading' || layoutKey() === layout) return;
    layout = layoutKey();
    reader.build();
  }, 150);
});

/* Ida e volta aos relatos: o endereço guarda o projeto, e "/#projeto" abre o livro nele. */
section.addEventListener('click', e => {
  const link = (e.target as Element).closest('a[href^="/projetos/"]');
  const project = link?.closest<HTMLElement>('[data-projeto]')?.dataset.projeto;
  if (project) history.replaceState(null, '', `#${project}`);
});

const linked = reader.pageOf(location.hash.slice(1));
if (linked >= 0) read(false, linked);

if (isAnimated()) raiseDust();
