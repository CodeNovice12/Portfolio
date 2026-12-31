/* Liga as partes: da capa fechada à leitura, e de volta. */
import { byId } from './dom';
import { raiseDust } from './dust';
import { fitsBook, isAnimated, layoutKey } from './measures';
import { cancelOpening, hideCover, playOpening, showCover } from './opening';
import './quick-version';
import * as reader from './reader';
import { loadTurner } from './turner';

const landing = byId('landing');
const section = byId('reader');
const openBtn = byId('openBtn');
const closeBtn = byId('closeBtn');

type Phase = 'closed' | 'loading' | 'opening' | 'reading';
let phase: Phase = 'closed';
let layout = '';

async function open() {
  if (phase !== 'closed') return;
  phase = 'loading';
  if (fitsBook()) await loadTurner();
  if (phase !== 'loading') return; // fechou enquanto carregava
  if (!isAnimated()) {
    read(false);
    return;
  }
  phase = 'opening';
  playOpening(() => read(true));
  document.body.classList.add('is-reading');
}

function read(animated: boolean) {
  phase = 'reading';
  document.body.classList.add('is-reading');
  layout = layoutKey();
  section.hidden = false;
  reader.build(0);
  closeBtn.focus({ preventScroll: true });
  hideCover(animated);
}

function close() {
  if (phase === 'closed') return;
  const wasReading = phase === 'reading';
  phase = 'closed';
  cancelOpening();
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
  resizeTimer = window.setTimeout(async () => {
    if (fitsBook()) await loadTurner();
    if (phase !== 'reading' || layoutKey() === layout) return;
    layout = layoutKey();
    reader.build();
  }, 150);
});

/* Adianta o download no computador, para o clique abrir na hora. */
if (fitsBook()) loadTurner().then(() => isAnimated() && raiseDust());
