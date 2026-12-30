/* =============================================
   ESTADO E ELEMENTOS
   ============================================= */
const $ = id => document.getElementById(id);

const els = {
  landing: $('landing'), reader: $('reader'), book: $('readerBook'),
  openBtn: $('openBtn'), closeBtn: $('closeBtn'), prevBtn: $('prevBtn'), nextBtn: $('nextBtn'),
  status: $('pageStatus'), quick: $('quickDialog'),
};

const state = { isOpen: false, page: 0, pageFlip: null, opener: null, size: '' };

const COVER_TURN = 850; // ms; igual à duração em .tome-cover no style.css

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
      ${page.tag ? `<p class="chapter-tag">${escapeHtml(page.tag)}</p>` : ''}
      ${page.title ? `<h2 class="page-title">${escapeHtml(page.title)}</h2>` : ''}
      ${page.blocks.map(renderBlock).join('')}
    </div>`;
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
  const stage = els.book.parentElement;
  const sheets = PAGES_DATA.map(createSheet);

  if (!flip) {
    stage.style.width = '';
    els.book.append(...sheets);
    goTo(page);
    return;
  }

  // 150px à esquerda para a vela, 60px à direita para as abas
  const width  = Math.min(580, Math.floor((window.innerWidth - 210) / 2));
  const height = Math.min(700, window.innerHeight - 96);
  stage.style.width = `${width * 2}px`;
  // Página menor, letra menor: o texto ocupa sempre a mesma fração da folha.
  const letra = 20 * Math.min(1, Math.sqrt((width * height) / (570 * 650)));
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

/* A capa gira antes de o livro aberto aparecer. */
function openBook(page, opener) {
  if (state.isOpen) return;
  state.isOpen = true;
  if (reduceMotion.matches || !canFlip()) {
    showReader(page, opener);
    return;
  }
  els.landing.classList.add('is-opening');
  setTimeout(() => showReader(page, opener), COVER_TURN);
}

function showReader(page, opener) {
  if (!state.isOpen) return;
  els.landing.classList.remove('is-opening');
  document.body.classList.add('is-reading');
  state.page = page;
  state.opener = opener;
  state.size = sizeKey();
  els.landing.hidden = true;
  els.reader.hidden = false;
  buildBook();
  els.closeBtn.focus({ preventScroll: true });
}

function closeBook() {
  if (!state.isOpen) return;
  state.isOpen = false;
  els.landing.classList.remove('is-opening');
  document.body.classList.remove('is-reading');
  destroyBook();
  els.reader.hidden = true;
  els.landing.hidden = false;
  window.scrollTo(0, 0);
  state.opener?.focus();
}

/* =============================================
   EVENTOS
   ============================================= */
els.openBtn.addEventListener('click', () => openBook(0, els.openBtn));
els.closeBtn.addEventListener('click', closeBook);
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
