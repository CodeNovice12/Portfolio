/* =============================================
   ESTADO E ELEMENTOS
   ============================================= */
const $ = id => document.getElementById(id);

const els = {
  landing: $('landing'), reader: $('reader'), book: $('readerBook'),
  openBtn: $('openBtn'), closeBtn: $('closeBtn'), prevBtn: $('prevBtn'), nextBtn: $('nextBtn'),
  status: $('pageStatus'), quick: $('quickDialog'), tome: $('tome'), stage: $('stage'),
};

const state = { isOpen: false, page: 0, pageFlip: null, opener: null, size: '' };

/* Tempos da abertura (ms). O giro da capa e das folhas está em .is-opening, no style.css. */
const OPENING = 1900;
const FADE    = 350;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Abas: páginas que têm "tab" em pages-data.js */
const CHAPTERS = PAGES_DATA
  .map((page, index) => ({ label: page.tab, index }))
  .filter(c => c.label);

/* =============================================
   HTML
   ============================================= */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function linksHtml(links) {
  if (!links || !links.length) return '';
  const items = links.map(([label, url]) =>
    `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`);
  return `<div class="links">${items.join('')}</div>`;
}

/* Para adicionar um tipo de bloco: criar a função aqui. */
const BLOCK_RENDERERS = {
  p: b => `<p class="page-body">${escapeHtml(b.text)}</p>`,

  list: b => `
    <div class="block-list">
      <h3>${escapeHtml(b.title)}</h3>
      <ul>${b.items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
    </div>`,

  mission: b => `
    <div class="block-mission">
      <h3>${escapeHtml(b.title)}</h3>
      <dl>${(b.meta || []).map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      <p>${escapeHtml(b.text)}</p>
      ${linksHtml(b.links)}
    </div>`,

  project: b => `
    <div class="block-project">
      <p class="project-label">${escapeHtml(b.label)}</p>
      <h3>${escapeHtml(b.title)}</h3>
      <div class="project-top">
        <dl>${b.meta.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
        <img src="assets/ilustracoes/${escapeHtml(b.art)}.svg" alt="${escapeHtml(b.alt)}" width="300" height="210">
      </div>
      <p>${escapeHtml(b.text)}</p>
      ${b.links ? `<div class="project-foot">${linksHtml(b.links)}<span class="seal" aria-hidden="true">&lt;/&gt;</span></div>` : ''}
    </div>`,

  quote: b => `
    <blockquote class="block-quote">
      <p>&ldquo;${escapeHtml(b.text)}&rdquo;</p>
      ${b.author ? `<cite>${escapeHtml(b.author)}</cite>` : ''}
    </blockquote>`,

  center: b => `
    <div class="block-center">
      <h3>${escapeHtml(b.title)}</h3>
      ${b.sub ? `<p>${escapeHtml(b.sub)}</p>` : ''}
    </div>`,

  links: b => linksHtml(b.items),
};

function renderBlock(block) {
  const renderer = BLOCK_RENDERERS[block.type];
  if (!renderer) {
    console.warn(`Tipo de bloco desconhecido: ${block.type}`);
    return '';
  }
  return renderer(block);
}

function createSheet(page, index) {
  const el = document.createElement('article');
  el.className = `sheet sheet--${index % 2 === 0 ? 'left' : 'right'}`;
  if (page.tag || page.tab) el.classList.add('sheet--chapter');
  el.innerHTML = `
    <div class="sheet-inner">
      ${page.art ? `<img class="art" src="assets/ilustracoes/${escapeHtml(page.art)}.svg" alt="" width="420" height="150">` : ''}
      ${page.tag ? `<p class="chapter-tag">${escapeHtml(page.tag)}</p>` : ''}
      ${page.title ? `<h2 class="page-title">${escapeHtml(page.title)}</h2>` : ''}
      ${page.blocks.map(renderBlock).join('')}
    </div>
    <span class="folio" aria-hidden="true">${index + 1}</span>`;
  return el;
}

function projectHtml(p) {
  return `
    <div class="project">
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.text)}</p>
      ${p.tech ? `<p class="tech">${escapeHtml(p.tech)}</p>` : ''}
      ${linksHtml(p.links)}
    </div>`;
}

function buildTabs(nav, onPick) {
  CHAPTERS.forEach(({ label, index }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.dataset.page = index;
    btn.addEventListener('click', () => onPick(index, btn));
    nav.appendChild(btn);
  });
}

/* =============================================
   LEITURA
   Telas grandes viram página; as demais, e o caso
   de a biblioteca não carregar, usam texto corrido.
   ============================================= */
const canFlip = () =>
  window.innerWidth >= 1240 && window.innerHeight >= 620 &&
  typeof St !== 'undefined' && !!St.PageFlip;

function showPosition(page) {
  state.page = page;
  const last = PAGES_DATA.length;
  // No livro, a posição é a dupla aberta: vale o último capítulo que começa nela.
  const visible = state.pageFlip ? page + 1 : page;
  const current = CHAPTERS.filter(c => c.index <= visible).pop();
  document.querySelectorAll('#readerTabs button').forEach(btn => {
    const on = !!current && Number(btn.dataset.page) === current.index;
    if (on === btn.hasAttribute('aria-current')) return;
    btn.toggleAttribute('aria-current', on);
    if (on) {
      btn.setAttribute('aria-current', 'true');
      const nav = btn.parentElement;
      nav.scrollLeft = btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2;
    }
  });
  if (!state.pageFlip) return;
  els.status.textContent = `${page + 1} e ${page + 2} de ${last}`;
  els.prevBtn.disabled = page === 0;
  els.nextBtn.disabled = page + 2 >= last;
}

/* Medidas do livro aberto. A abertura usa as mesmas, para a capa parar no lugar certo. */
const GAP = { left: 158, right: 78, top: 30 }; // vela · abas · encadernação

function spreadSize() {
  const width  = Math.min(580, Math.floor((window.innerWidth - GAP.left - GAP.right) / 2));
  const height = Math.min(700, window.innerHeight - 108);
  const spine  = GAP.left + (window.innerWidth - GAP.left - GAP.right) / 2;
  return { width, height, spine };
}

function destroyBook() {
  if (state.pageFlip) {
    state.pageFlip.destroy(); // remove o próprio elemento do DOM
    state.pageFlip = null;
  }
  els.book.innerHTML = '';
}

function buildBook() {
  const page = state.page;
  destroyBook();

  const flip = canFlip();
  els.reader.classList.toggle('is-flip', flip);
  els.reader.classList.toggle('is-scroll', !flip);
  const stage = els.stage;
  const sheets = PAGES_DATA.map(createSheet);

  if (!flip) {
    stage.style.width = '';
    els.book.append(...sheets);
    goTo(page);
    return;
  }

  const { width, height } = spreadSize();
  stage.style.width = `${width * 2}px`;
  // Página menor, letra menor: o texto ocupa sempre a mesma fração da folha.
  const letra = 20 * Math.min(1, Math.sqrt((width * height) / (570 * 700)));
  stage.style.setProperty('--letra', `${letra.toFixed(2)}px`);

  const host = document.createElement('div');
  host.style.cssText = `width:${width * 2}px;height:${height}px`;
  host.append(...sheets);
  els.book.appendChild(host);

  state.pageFlip = new St.PageFlip(host, {
    width, height,
    size: 'fixed',
    usePortrait: false,
    showCover: false,
    autoSize: false,
    maxShadowOpacity: 0.35,
    flippingTime: 800,
    startPage: page - (page % 2),
  });
  state.pageFlip.on('flip', e => showPosition(e.data));
  state.pageFlip.loadFromHTML(sheets);
  showPosition(page - (page % 2));
}

function goTo(page) {
  if (state.pageFlip) {
    state.pageFlip.turnToPage(page - (page % 2));
    showPosition(page - (page % 2));
    return;
  }
  const sheet = els.book.children[page];
  if (page === 0) window.scrollTo(0, 0);
  else sheet.scrollIntoView();
  showPosition(page);
}

function turn(step) {
  if (!state.pageFlip) return;
  if (reduceMotion.matches) {
    const next = state.page + step * 2;
    if (next >= 0 && next < PAGES_DATA.length) goTo(next);
  } else if (step > 0) {
    state.pageFlip.flipNext();
  } else {
    state.pageFlip.flipPrev();
  }
}

const sizeKey = () => canFlip() ? `${window.innerWidth}x${window.innerHeight}` : 'texto';

/* Leva o livro fechado até a posição e o tamanho do livro aberto. */
function aimTome() {
  const { width, height, spine } = spreadSize();
  const r = els.tome.getBoundingClientRect();
  const set = (name, value) => els.tome.style.setProperty(name, value);
  set('--dx', `${spine - r.left}px`);
  set('--dy', `${GAP.top + height / 2 - (r.top + r.height / 2)}px`);
  set('--sx', width / r.width);
  set('--sy', height / r.height);
}

const animated = () => !reduceMotion.matches && canFlip();
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

function openBook(page, opener) {
  if (state.isOpen) return;
  clearTimers();
  state.isOpen = true;
  state.page = page;
  state.opener = opener;
  if (!animated()) {
    showReader();
    els.landing.hidden = true;
    return;
  }
  els.landing.classList.remove('is-opening', 'is-still');
  window.scrollTo(0, 0);
  // mede o livro parado, mesmo que ele ainda esteja fechando
  els.landing.classList.add('is-still');
  aimTome();
  els.tome.getBoundingClientRect();
  els.landing.classList.remove('is-still');
  els.landing.classList.add('is-opening');
  document.body.classList.add('is-reading', 'is-turning');
  later(finishOpening, OPENING);
}

function finishOpening() {
  clearTimers();
  document.body.classList.remove('is-turning');
  showReader();
  later(() => { els.landing.hidden = true; }, FADE);
}

function showReader() {
  document.body.classList.add('is-reading');
  state.size = sizeKey();
  els.reader.hidden = false;
  buildBook();
  els.closeBtn.focus({ preventScroll: true });
}

function closeBook() {
  if (!state.isOpen) return;
  clearTimers();
  const wasReading = !els.reader.hidden;
  state.isOpen = false;
  destroyBook();
  els.reader.hidden = true;
  els.landing.hidden = false;
  document.body.classList.remove('is-reading', 'is-turning');
  window.scrollTo(0, 0);
  if (animated() && wasReading) {
    // começa aberto e fecha: o mesmo movimento, ao contrário
    els.landing.classList.remove('is-opening');
    els.landing.classList.add('is-still');
    aimTome();
    els.landing.classList.add('is-opening');
    els.tome.getBoundingClientRect();
    els.landing.classList.remove('is-still');
  }
  els.landing.classList.remove('is-opening');
  state.opener?.focus();
}

/* =============================================
   EVENTOS
   ============================================= */
els.openBtn.addEventListener('click', () => openBook(0, els.openBtn));
els.closeBtn.addEventListener('click', closeBook);
// clicar durante a abertura pula a animação
els.landing.addEventListener('click', e => {
  if (state.isOpen && els.reader.hidden && !e.target.closest('button')) finishOpening();
});
els.prevBtn.addEventListener('click', () => turn(-1));
els.nextBtn.addEventListener('click', () => turn(1));

$('quickBtn').addEventListener('click', () => els.quick.showModal());
$('quickClose').addEventListener('click', () => els.quick.close());
els.quick.addEventListener('click', e => {
  // clique fora do conteúdo
  const r = els.quick.getBoundingClientRect();
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  if (e.target === els.quick && !inside) els.quick.close();
});

document.addEventListener('keydown', e => {
  if (!state.isOpen) return;
  if (e.key === 'Escape') closeBook();
  if (e.key === 'ArrowRight') turn(1);
  if (e.key === 'ArrowLeft') turn(-1);
});

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // No celular a barra de endereço muda a altura: não refazer o texto corrido à toa.
    if (els.reader.hidden || sizeKey() === state.size) return;
    state.size = sizeKey();
    buildBook();
  }, 150);
});

window.addEventListener('scroll', () => {
  if (els.reader.hidden || state.pageFlip) return;
  const sheets = [...els.book.children];
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = sheets.filter(s => s.getBoundingClientRect().top <= 90).length - 1;
  showPosition(atEnd ? sheets.length - 1 : Math.max(0, passed));
}, { passive: true });

/* =============================================
   INICIALIZAÇÃO
   ============================================= */
$('quickProjects').innerHTML = QUICK_PROJECTS.map(projectHtml).join('');
$('quickContact').innerHTML = linksHtml([
  ...(RESUME_URL ? [['Ver o currículo', RESUME_URL]] : []),
  ...CONTACTS,
]);
buildTabs($('readerTabs'), goTo);

/* Poeira na luz da vela: só no computador e com animações ligadas. */
if (animated()) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 22; i++) {
    const mote = document.createElement('i');
    mote.style.cssText = `left:${rnd(-160, 420)}px;top:${rnd(-260, 160)}px;--x:${rnd(-70, 90)}px;--y:${rnd(-190, -60)}px;--s:${rnd(1.5, 3.5)}px;animation-duration:${rnd(9, 20)}s;animation-delay:${rnd(-20, 0)}s`;
    $('dust').appendChild(mote);
  }
}
