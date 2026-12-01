/* ==========================================================================
   Biblioteca — front-end
   JavaScript puro, sem build. Todos os dados vêm da Library API: as regras de
   negócio (limite de empréstimos, bloqueio por atraso, estoque, prazo por tipo
   de usuário) são aplicadas lá; aqui só mostramos o resultado e as mensagens
   de erro que ela devolve.
   ========================================================================== */

const $ = (s) => document.querySelector(s);

// ---------------------------------------------------------------------------
// Ícones
// ---------------------------------------------------------------------------
const ICONS = {
  book: 'M4 5q5-1.5 8 1.5V20q-3-3-8-1.5z M12 6.5Q15 3.5 20 5v13.5q-5-1.5-8 1.5',
  users:
    'M16 20v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3A4.5 4.5 0 0 0 4 18.5V20 M14 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M17 4.5q4 1.5 1 6 M19 14q3 1 3 5.5',
  loan: 'M3 7h16m-4-4 4 4-4 4 M21 17H5m4-4-4 4 4 4',
  stack: 'm3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0 M15.5 15.5 21 21',
  plus: 'M12 5v14 M5 12h14',
  x: 'M6 6l12 12 M18 6 6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16z',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  check: 'M5 12.5l5 5 9-10',
  undo: 'M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5',
};
const icon = (name, cls = '') =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"' +
  (cls ? ' class="' + cls + '"' : '') +
  '><path d="' +
  ICONS[name] +
  '"/></svg>';

// ---------------------------------------------------------------------------
// API
// Servida pelo próprio Express => mesma origem. Abrindo o index.html direto do
// disco (file://), usa a porta padrão da API.
// ---------------------------------------------------------------------------
const API = location.protocol === 'file:' ? 'http://localhost:3000' : location.origin;

async function api(method, path, body) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Error('Não foi possível conectar à API. Ela está rodando em ' + API + '?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Error(
      data.detalhes?.length
        ? data.detalhes.map((d) => d.mensagem).join(' ')
        : data.erro || 'Erro inesperado.'
    );
  }
  return data;
}

// A API usa nomes em português e ids numéricos; a interface usa estes formatos.
const COLORS = [
  '#2f6b57',
  '#b9732f',
  '#41648a',
  '#8d4a3b',
  '#33455f',
  '#8a6a3a',
  '#3f6d6a',
  '#6e5266',
];
const TYPES = { ALUNO: 'Aluno', PROFESSOR: 'Professor' };
const STATES = { ATIVO: 'Ativo', ATRASADO: 'Atrasado', DEVOLVIDO: 'Devolvido' };

const localDay = (v) => {
  const d = new Date(v);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};
const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return localDay(d);
};
const fmt = (d) => d.split('-').reverse().join('/');

const toBook = (x) => ({
  id: String(x.id),
  title: x.titulo,
  author: x.autor,
  isbn: x.isbn,
  category: x.categoria,
  total: x.quantidadeTotal,
  available: x.quantidadeDisponivel,
  synopsis: x.sinopse || '',
  color: COLORS[x.id % COLORS.length],
});
const toUser = (x) => ({
  id: String(x.id),
  name: x.nome,
  reg: x.matricula,
  email: x.email,
  type: TYPES[x.tipo],
});
const toLoan = (x) => ({
  id: String(x.id),
  b: String(x.livroId),
  u: String(x.usuarioId),
  start: localDay(x.dataEmprestimo),
  due: localDay(x.dataDevolucaoPrevista),
  returned: x.dataDevolucaoReal ? localDay(x.dataDevolucaoReal) : '',
  state: STATES[x.status],
  days: x.diasDeAtraso,
});

// ---------------------------------------------------------------------------
// Estado
// ---------------------------------------------------------------------------
let db = { books: [], users: [], loans: [] };
let loading = true;
let loadError = '';
let view = 'livros';
let ui = { q: '', f: {} };
let action = '';
let record = '';

async function load() {
  try {
    const [books, users, loans] = await Promise.all([
      api('GET', '/livros'),
      api('GET', '/usuarios'),
      api('GET', '/emprestimos'),
    ]);
    db = { books: books.map(toBook), users: users.map(toUser), loans: loans.map(toLoan) };
    loadError = '';
  } catch (err) {
    loadError = err.message;
  }
  loading = false;
}

const book = (id) => db.books.find((x) => x.id === id);
const user = (id) => db.users.find((x) => x.id === id);
const openLoans = () => db.loans.filter((l) => !l.returned);

// ---------------------------------------------------------------------------
// Utilidades de HTML
// ---------------------------------------------------------------------------
const esc = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const clean = (t) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// Capa real do livro, buscada pelo ISBN no Open Library. Se não existir (ou se
// estiver sem internet), o handler de erro mais abaixo troca pela capa gerada.
const coverUrl = (isbn, size) =>
  'https://covers.openlibrary.org/b/isbn/' +
  encodeURIComponent(String(isbn).replace(/[^0-9Xx]/g, '')) +
  '-' +
  size +
  '.jpg?default=false';

const fallbackCover = (b) =>
  '<div class="fallback" style="--c:' +
  esc(b.color) +
  '"><b>' +
  esc(b.title) +
  '</b><small>' +
  esc(b.author) +
  '</small></div>';

const coverHtml = (b, size = 'M') =>
  '<div class="cover"><img src="' +
  coverUrl(b.isbn, size) +
  '" alt="Capa de ' +
  esc(b.title) +
  '" loading="lazy" data-title="' +
  esc(b.title) +
  '" data-author="' +
  esc(b.author) +
  '" data-color="' +
  esc(b.color) +
  '"></div>';

document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    // Verso real: 1) foto local em assets/versos/<isbn>.jpg, 2) Google Books pelo ISBN,
    // 3) se nenhuma existir, a imagem some e a contracapa gerada aparece.
    if (img.classList?.contains('back-img')) {
      if (img.dataset.step === 'local') {
        img.dataset.step = 'google';
        img.src = googleBackUrl(img.dataset.isbn);
        return;
      }
      return img.remove();
    }
    if (img.tagName !== 'IMG' || !img.closest?.('.cover')) return;
    img.closest('.cover').innerHTML = fallbackCover({
      title: img.dataset.title,
      author: img.dataset.author,
      color: img.dataset.color,
    });
  },
  true
);

// O Google Books responde 200 mesmo sem contracapa, com um "image not available"
// que tem sempre 128x170 px. Quando é isso, descartamos e fica a contracapa gerada.
// (Não dá para inspecionar os bytes: o Google não libera CORS.)
document.addEventListener(
  'load',
  (e) => {
    const img = e.target;
    if (!img.classList?.contains('back-img') || img.dataset.step !== 'google') return;
    if (img.naturalWidth === 128 && img.naturalHeight === 170) img.remove();
  },
  true
);

// ---------------------------------------------------------------------------
// Livro em 3D
// Seis faces (capa, verso, lombada, páginas e topo/base) montadas com CSS 3D.
// Na grade ele inclina conforme o mouse; no detalhe dá para girar arrastando.
// ---------------------------------------------------------------------------
// ISBN-10 -> ISBN-13. O ISBN-13 é um EAN-13, então vira código de barras direto.
function toIsbn13(isbn) {
  const d = String(isbn)
    .replace(/[^0-9Xx]/g, '')
    .toUpperCase();
  if (d.length === 13 && /^\d+$/.test(d)) return d;
  const base = '978' + d.slice(0, 9);
  if (d.length !== 10 || !/^\d+$/.test(base)) return '';
  const soma = [...base].reduce((a, ch, i) => a + Number(ch) * (i % 2 ? 3 : 1), 0);
  return base + ((10 - (soma % 10)) % 10);
}

// Códigos do padrão EAN-13 (grupos L, G e R) e paridade conforme o 1º dígito.
const EAN_L = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
];
const EAN_G = [
  '0100111',
  '0110011',
  '0011011',
  '0100001',
  '0011101',
  '0111001',
  '0000101',
  '0010001',
  '0001001',
  '0010111',
];
const EAN_R = [
  '1110010',
  '1100110',
  '1101100',
  '1000010',
  '1011100',
  '1001110',
  '1010000',
  '1000100',
  '1001000',
  '1110100',
];
const EAN_PARIDADE = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
];

function barcode(isbn) {
  const d = toIsbn13(isbn);
  if (!d) return '';
  let bits = '101';
  for (let i = 1; i <= 6; i++) bits += (EAN_PARIDADE[d[0]][i - 1] === 'L' ? EAN_L : EAN_G)[d[i]];
  bits += '01010';
  for (let i = 7; i <= 12; i++) bits += EAN_R[d[i]];
  bits += '101';
  // As barras das extremidades e do meio descem um pouco mais, como no padrão.
  const guarda = (i) => i < 3 || (i >= 45 && i < 50) || i >= 92;
  let barras = '';
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] !== '1') continue;
    let n = 1;
    while (bits[i + n] === '1' && guarda(i + n) === guarda(i)) n++;
    barras +=
      '<rect x="' + (9 + i) + '" y="3" width="' + n + '" height="' + (guarda(i) ? 42 : 38) + '"/>';
    i += n - 1;
  }
  const txt = (x, t, len) =>
    '<text x="' +
    x +
    '" y="49" text-anchor="middle"' +
    (len ? ' textLength="' + len + '" lengthAdjust="spacing"' : '') +
    '>' +
    t +
    '</text>';
  return (
    '<div class="barcode" aria-label="Código de barras do ISBN ' +
    d +
    '"><svg viewBox="0 0 113 52" aria-hidden="true">' +
    '<rect width="113" height="52" fill="#fff"/><g fill="#111">' +
    barras +
    '</g>' +
    '<g fill="#111" font-family="Arial, sans-serif" font-size="8">' +
    txt(4, d[0]) +
    txt(33, d.slice(1, 7), 40) +
    txt(80, d.slice(7), 40) +
    '</g></svg></div>'
  );
}

// Contracapa real (Google Books, pelo ISBN): só o tamanho padrão é confiável; os
// maiores devolvem faixas quebradas. A foto local tem prioridade.
const cleanIsbn = (isbn) => String(isbn).replace(/[^0-9Xx]/g, '');
const googleBackUrl = (isbn) =>
  'https://books.google.com/books/content?vid=ISBN' +
  cleanIsbn(isbn) +
  '&printsec=backcover&img=1&zoom=1';

// Contracapa: imagem real quando existe; senão, sinopse, editora/páginas (Open Library)
// e código de barras gerado do ISBN. A imagem cobre a versão gerada.
const backFace = (b) =>
  '<img class="back-img" data-step="local" data-isbn="' +
  esc(cleanIsbn(b.isbn)) +
  '" src="assets/versos/' +
  encodeURIComponent(cleanIsbn(b.isbn)) +
  '.jpg" alt="Verso de ' +
  esc(b.title) +
  '">' +
  '<div class="back-head"><b>' +
  esc(b.title) +
  '</b><small>' +
  esc(b.author) +
  '</small></div>' +
  (b.synopsis ? '<p class="back-syn">' + esc(b.synopsis) + '</p>' : '') +
  '<small class="back-meta"></small>' +
  barcode(b.isbn);

const book3d = (b, size = 'M', big = false) =>
  '<div class="book3d" data-isbn="' +
  esc(b.isbn) +
  '" style="--c:' +
  esc(b.color) +
  '">' +
  '<div class="face front">' +
  coverHtml(b, size) +
  '</div>' +
  '<div class="face back">' +
  (big ? backFace(b) : '') +
  '</div>' +
  '<div class="face spine"><span>' +
  esc(b.title) +
  '</span></div>' +
  '<div class="face fore"></div><div class="face top"></div><div class="face bottom"></div>' +
  '</div>';

// Cor da lombada e do verso = cor média da capa real (lida num canvas minúsculo).
// Se o navegador bloquear a leitura da imagem, fica a cor padrão.
const tints = new Map();
function tintOf(isbn) {
  if (!tints.has(isbn)) {
    tints.set(
      isbn,
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onerror = () => resolve(null);
        img.onload = () => {
          try {
            const cv = document.createElement('canvas');
            cv.width = cv.height = 12;
            const g = cv.getContext('2d');
            g.drawImage(img, 0, 0, 12, 12);
            const px = g.getImageData(0, 0, 12, 12).data;
            let r = 0,
              gr = 0,
              bl = 0,
              w = 0;
            for (let i = 0; i < px.length; i += 4) {
              const sat =
                Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]);
              const peso = 1 + sat / 32; // cores vivas pesam mais que cinza/branco
              r += px[i] * peso;
              gr += px[i + 1] * peso;
              bl += px[i + 2] * peso;
              w += peso;
            }
            r /= w;
            gr /= w;
            bl /= w;
            const lum = 0.299 * r + 0.587 * gr + 0.114 * bl;
            const k = lum > 105 ? 105 / lum : 1; // escurece: o texto do verso é claro
            resolve(
              'rgb(' + Math.round(r * k) + ',' + Math.round(gr * k) + ',' + Math.round(bl * k) + ')'
            );
          } catch {
            resolve(null);
          }
        };
        img.src = coverUrl(isbn, 'S');
      })
    );
  }
  return tints.get(isbn);
}
function tintBooks() {
  document.querySelectorAll('.book3d[data-isbn]').forEach((el) => {
    tintOf(el.dataset.isbn).then((cor) => cor && el.style.setProperty('--c', cor));
  });
}

// Editora e número de páginas, buscados no Open Library (opcional: falha em silêncio).
const metas = new Map();
function loadMeta(isbn) {
  const key = String(isbn).replace(/[^0-9Xx]/g, '');
  if (!metas.has(key)) {
    metas.set(
      key,
      fetch('https://openlibrary.org/isbn/' + key + '.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((x) =>
          x
            ? [x.publishers?.[0], x.number_of_pages ? x.number_of_pages + ' págs.' : '']
                .filter(Boolean)
                .join(' · ')
            : ''
        )
        .catch(() => '')
    );
  }
  return metas.get(key);
}

const TURNS = [
  ['Capa', 0],
  ['Lombada', 65],
  ['Verso', 180],
  ['Páginas', -65],
];
const viewer3d = (b) =>
  '<div class="viewer"><div class="scene big" tabindex="0" role="img" aria-label="Livro em 3D. Arraste ou use as setas para girar.">' +
  book3d(b, 'L', true) +
  '</div><p class="viewer-hint">Arraste para girar</p><div class="viewer-chips">' +
  TURNS.map(
    ([t, deg]) => '<button type="button" class="chip" data-turn="' + deg + '">' + t + '</button>'
  ).join('') +
  '</div></div>';

let viewer = null;
function stopViewer() {
  if (viewer && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(viewer.raf);
  viewer = null;
}
function startViewer() {
  stopViewer();
  if (typeof requestAnimationFrame !== 'function') return;
  const scene = document.querySelector('.scene.big');
  const el = scene?.querySelector('.book3d');
  if (!el) return;
  tintBooks();
  loadMeta(el.dataset.isbn).then((t) => {
    const m = el.querySelector('.back-meta');
    if (m) m.textContent = t;
  });
  const v = (viewer = {
    el,
    rx: -6,
    ry: 28,
    auto: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    dragging: false,
    x: 0,
    y: 0,
    raf: 0,
  });
  const paint = () => {
    el.style.setProperty('--rx', v.rx + 'deg');
    el.style.setProperty('--ry', v.ry + 'deg');
  };
  const stopAuto = () => {
    v.auto = false;
    el.classList.remove('smooth');
  };
  const tick = () => {
    if (viewer !== v) return;
    if (v.auto && !v.dragging) {
      v.ry += 0.35;
      paint();
    }
    v.raf = requestAnimationFrame(tick);
  };
  scene.addEventListener('dragstart', (e) => e.preventDefault());
  scene.addEventListener('pointerdown', (e) => {
    v.dragging = true;
    v.x = e.clientX;
    v.y = e.clientY;
    stopAuto();
    scene.setPointerCapture(e.pointerId);
    scene.classList.add('grabbing');
  });
  scene.addEventListener('pointermove', (e) => {
    if (!v.dragging) return;
    v.ry += (e.clientX - v.x) * 0.6;
    v.rx = Math.max(-40, Math.min(40, v.rx - (e.clientY - v.y) * 0.4));
    v.x = e.clientX;
    v.y = e.clientY;
    paint();
  });
  const release = () => {
    v.dragging = false;
    scene.classList.remove('grabbing');
  };
  scene.addEventListener('pointerup', release);
  scene.addEventListener('pointercancel', release);
  scene.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -15, ArrowRight: 15 }[e.key];
    if (!step) return;
    e.preventDefault();
    stopAuto();
    v.ry += step;
    paint();
  });
  paint();
  v.raf = requestAnimationFrame(tick);
}
// Gira até a face escolhida pelo caminho mais curto.
function turnTo(deg) {
  if (!viewer) return;
  viewer.auto = false;
  viewer.ry = deg + 360 * Math.round((viewer.ry - deg) / 360);
  viewer.rx = -6;
  viewer.el.classList.add('smooth');
  viewer.el.style.setProperty('--rx', viewer.rx + 'deg');
  viewer.el.style.setProperty('--ry', viewer.ry + 'deg');
}

const badge = (text, kind = '') => '<span class="badge ' + kind + '">' + esc(text) + '</span>';
const button = (act, id, label, cls = 'btn small') =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  act +
  '" data-id="' +
  esc(id) +
  '">' +
  label +
  '</button>';
const availBadge = (b) =>
  b.available > 0
    ? badge(b.available + '/' + b.total + ' disponíveis', 'good')
    : badge('Indisponível', 'bad');
const loanBadge = (l) =>
  l.state === 'Atrasado'
    ? badge('Atrasado · ' + l.days + 'd', 'bad')
    : l.returned
      ? badge('Devolvido', 'plain')
      : badge('Ativo', 'good');

// ---------------------------------------------------------------------------
// Páginas
// ---------------------------------------------------------------------------
const VIEWS = {
  livros: {
    label: 'Livros',
    icon: 'book',
    title: 'Acervo de livros',
    sub: 'Consulte os títulos e acompanhe a disponibilidade dos exemplares.',
    add: 'Novo livro',
    createAct: 'editBook',
    placeholder: 'Buscar por título, autor ou ISBN',
  },
  usuarios: {
    label: 'Usuários',
    icon: 'users',
    title: 'Usuários',
    sub: 'Alunos e professores cadastrados na biblioteca.',
    add: 'Novo usuário',
    createAct: 'editUser',
    placeholder: 'Buscar por nome, matrícula ou e-mail',
  },
  emprestimos: {
    label: 'Empréstimos',
    icon: 'loan',
    title: 'Empréstimos',
    sub: 'Acompanhe os prazos de leitura e registre as devoluções.',
    add: 'Novo empréstimo',
    createAct: 'lend',
    placeholder: 'Buscar por livro ou usuário',
  },
};

function route() {
  const h = location.hash.slice(1);
  view = VIEWS[h] ? h : 'livros';
  ui = { q: '', f: {} };
  renderAll();
}

function renderAll() {
  const v = VIEWS[view];
  document.title = v.label + ' · Biblioteca';
  $('#nav').innerHTML = Object.entries(VIEWS)
    .map(
      ([k, x]) =>
        '<a href="#' +
        k +
        '"' +
        (k === view ? ' aria-current="page"' : '') +
        '>' +
        icon(x.icon) +
        x.label +
        '</a>'
    )
    .join('');
  $('#title').textContent = v.title;
  $('#subtitle').textContent = v.sub;
  $('#create').innerHTML = icon('plus') + v.add;
  $('#theme').innerHTML = icon('moon', 'moon') + icon('sun', 'sun');
  renderStats();
  renderToolbar();
  renderResults();
}

function renderStats() {
  const late = openLoans().filter((l) => l.state === 'Atrasado').length;
  const cards = [
    [db.books.length, 'Títulos no acervo', 'book', ''],
    [db.books.reduce((a, b) => a + b.available, 0), 'Exemplares disponíveis', 'stack', ''],
    [openLoans().length, 'Empréstimos em aberto', 'loan', 'warn'],
    [late, 'Em atraso', 'clock', late ? 'bad' : 'warn'],
  ];
  $('#stats').innerHTML = cards
    .map(
      ([n, label, ic, tone]) =>
        '<div class="stat"><div class="stat-icon ' +
        tone +
        '">' +
        icon(ic) +
        '</div><div><strong>' +
        n +
        '</strong><span>' +
        label +
        '</span></div></div>'
    )
    .join('');
}

const options = (list, current) =>
  '<option value="">Todos</option>' +
  list
    .map(
      ([v, t]) =>
        '<option value="' +
        esc(v) +
        '"' +
        (v === current ? ' selected' : '') +
        '>' +
        esc(t) +
        '</option>'
    )
    .join('');

function renderToolbar() {
  const f = ui.f;
  const same = (list) => list.map((x) => [x, x]);
  const sets =
    view === 'livros'
      ? [
          ['category', 'Categoria', same([...new Set(db.books.map((b) => b.category))].sort())],
          ['state', 'Disponibilidade', same(['Disponível', 'Indisponível'])],
        ]
      : view === 'usuarios'
        ? [['type', 'Tipo', same(['Aluno', 'Professor'])]]
        : [
            ['state', 'Status', same(['Ativo', 'Atrasado', 'Devolvido'])],
            ['u', 'Usuário', db.users.map((u) => [u.id, u.name])],
            ['b', 'Livro', db.books.map((b) => [b.id, b.title])],
          ];
  $('#toolbar').innerHTML =
    '<label class="search">' +
    icon('search') +
    '<input id="q" type="search" value="' +
    esc(ui.q) +
    '" placeholder="' +
    esc(VIEWS[view].placeholder) +
    '" aria-label="' +
    esc(VIEWS[view].placeholder) +
    '"></label>' +
    sets
      .map(
        ([k, label, list]) =>
          '<select data-filter="' +
          k +
          '" aria-label="' +
          label +
          '">' +
          options(list, f[k]).replace('Todos', label) +
          '</select>'
      )
      .join('') +
    '<span class="count" id="count"></span>';
}

function emptyState(title, text) {
  return (
    '<div class="empty"><img src="assets/ratinho-leitor.svg" alt=""><strong>' +
    esc(title) +
    '</strong><p>' +
    esc(text) +
    '</p></div>'
  );
}

function renderResults() {
  const box = $('#results');
  if (loading) {
    box.innerHTML = emptyState('Carregando…', 'Buscando os dados na API.');
    return;
  }
  if (loadError) {
    box.innerHTML = emptyState('Sem conexão com a API', loadError);
    $('#count').textContent = '';
    return;
  }
  const q = clean(ui.q.trim());
  const match = (...parts) => clean(parts.join(' ')).includes(q);
  const f = ui.f;
  let html = '';
  let total = 0;

  if (view === 'livros') {
    const list = db.books.filter(
      (b) =>
        match(b.title, b.author, b.isbn) &&
        (!f.category || b.category === f.category) &&
        (!f.state || (b.available > 0 ? 'Disponível' : 'Indisponível') === f.state)
    );
    total = list.length;
    html =
      '<div class="book-grid">' +
      list
        .map(
          (b) =>
            '<button type="button" class="book-card' +
            (b.available > 0 ? '' : ' out') +
            '" data-act="book" data-id="' +
            esc(b.id) +
            '">' +
            '<div class="scene">' +
            book3d(b) +
            '</div>' +
            '<div><span class="book-title">' +
            esc(b.title) +
            '</span><span class="book-author">' +
            esc(b.author) +
            '</span></div>' +
            availBadge(b) +
            '</button>'
        )
        .join('') +
      '</div>';
  } else if (view === 'usuarios') {
    const list = db.users.filter(
      (u) => match(u.name, u.reg, u.email) && (!f.type || u.type === f.type)
    );
    total = list.length;
    html = table(
      ['Usuário', ['Matrícula', 'hide-sm'], 'Tipo', ['Em aberto', 'hide-sm'], ''],
      list.map((u) => [
        '<div class="cell"><span class="avatar">' +
          esc(initials(u.name)) +
          '</span><div>' +
          button('user', u.id, esc(u.name), 'link') +
          '<small>' +
          esc(u.email) +
          '</small></div></div>',
        ['hide-sm', esc(u.reg)],
        badge(u.type, 'plain'),
        ['hide-sm', openLoans().filter((l) => l.u === u.id).length],
        button('user', u.id, 'Ver'),
      ])
    );
  } else {
    const list = [...db.loans]
      .sort((a, b) => b.start.localeCompare(a.start) || Number(b.id) - Number(a.id))
      .filter(
        (l) =>
          match(book(l.b)?.title, user(l.u)?.name) &&
          (!f.u || l.u === f.u) &&
          (!f.b || l.b === f.b) &&
          (!f.state || l.state === f.state)
      );
    total = list.length;
    html = table(
      ['Livro e leitor', 'Prazo', 'Status', ''],
      list.map((l) => {
        const b = book(l.b);
        return [
          '<div class="cell"><div class="mini-cover">' +
            (b ? coverHtml(b, 'S') : '') +
            '</div><div>' +
            button('loan', l.id, esc(b?.title), 'link') +
            '<small>' +
            esc(user(l.u)?.name) +
            '</small></div></div>',
          fmt(l.due),
          loanBadge(l),
          l.returned
            ? button('loan', l.id, 'Detalhes')
            : button('return', l.id, icon('undo') + 'Devolver'),
        ];
      })
    );
  }

  box.innerHTML = total
    ? html
    : emptyState(
        'Nada por aqui',
        'Nenhum resultado para essa busca. Tente outros termos ou limpe os filtros.'
      );
  const noun =
    view === 'livros' ? 'livro(s)' : view === 'usuarios' ? 'usuário(s)' : 'empréstimo(s)';
  $('#count').textContent = total + ' ' + noun;
  tintBooks();
}

// Monta a tabela. Cabeçalho/célula pode ser texto ou [texto, classe].
function table(heads, rows) {
  const cell = (c, tag) => {
    const [content, cls] = Array.isArray(c) ? (tag === 'th' ? c : [c[1], c[0]]) : [c, ''];
    return '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + content + '</' + tag + '>';
  };
  return (
    '<div class="table-card"><table><thead><tr>' +
    heads.map((h) => cell(h, 'th')).join('') +
    '</tr></thead><tbody>' +
    rows.map((r) => '<tr>' + r.map((c) => cell(c, 'td')).join('') + '</tr>').join('') +
    '</tbody></table></div>'
  );
}

// ---------------------------------------------------------------------------
// Janela (modal)
// ---------------------------------------------------------------------------
const field = (name, label, value = '', type = 'text', extra = '') =>
  '<label class="field">' +
  label +
  '<input name="' +
  name +
  '" type="' +
  type +
  '" value="' +
  esc(value) +
  '" ' +
  extra +
  ' autocomplete="off"></label>';
const area = (name, label, value = '', max = 600) =>
  '<label class="field">' +
  label +
  '<textarea name="' +
  name +
  '" rows="3" maxlength="' +
  max +
  '">' +
  esc(value) +
  '</textarea></label>';
const pick = (name, label, list, chosen) =>
  '<label class="field">' +
  label +
  '<select name="' +
  name +
  '">' +
  list
    .map(
      ([v, t]) =>
        '<option value="' +
        esc(v) +
        '"' +
        (v === chosen ? ' selected' : '') +
        '>' +
        esc(t) +
        '</option>'
    )
    .join('') +
  '</select></label>';
const info = (k, v) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>';
const cancelBtn = (label = 'Cancelar') =>
  '<button type="button" class="btn" data-close>' + label + '</button>';
const submitBtn = (label, cls = 'btn primary') =>
  '<button type="submit" id="save" class="' + cls + '">' + label + '</button>';

function openModal({ title, body, foot, wide = false }) {
  $('#error').textContent = '';
  $('#modal').classList.toggle('wide', wide);
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = body;
  $('#modalFoot').innerHTML = foot;
  if (!$('#modal').open) $('#modal').showModal();
  startViewer();
}

function handleAct(act, id = '') {
  action = act;
  record = id;
  const b = book(id);
  const u = user(id);
  const l = db.loans.find((x) => x.id === id);

  if (act === 'book') {
    const mine = db.loans.filter((x) => x.b === b.id && !x.returned).length;
    openModal({
      title: b.title,
      wide: true,
      body:
        '<div class="detail">' +
        viewer3d(b) +
        '<dl>' +
        info('Autor', b.author) +
        info('Categoria', b.category) +
        info('ISBN', b.isbn) +
        info(
          'Exemplares',
          b.available + ' disponíveis de ' + b.total + ' · ' + mine + ' emprestado(s)'
        ) +
        '</dl></div>',
      foot:
        button('removeBook', b.id, icon('trash') + 'Remover', 'btn danger') +
        button('editBook', b.id, icon('edit') + 'Editar', 'btn') +
        '<button type="button" class="btn primary" data-act="lend" data-id="' +
        esc(b.id) +
        '"' +
        (b.available > 0 ? '' : ' disabled') +
        '>' +
        icon('loan') +
        'Emprestar</button>',
    });
  } else if (act === 'user') {
    openModal({
      title: u.name,
      body:
        '<div class="detail plain"><dl>' +
        info('Matrícula', u.reg) +
        info('E-mail', u.email) +
        info('Tipo', u.type + ' · prazo de ' + (u.type === 'Professor' ? 14 : 7) + ' dias') +
        info('Empréstimos em aberto', openLoans().filter((x) => x.u === u.id).length) +
        '</dl></div>',
      foot:
        button('removeUser', u.id, icon('trash') + 'Remover', 'btn danger') +
        button('editUser', u.id, icon('edit') + 'Editar', 'btn primary'),
    });
  } else if (act === 'loan') {
    const lb = book(l.b);
    openModal({
      title: 'Empréstimo',
      wide: true,
      body:
        '<div class="detail">' +
        (lb ? viewer3d(lb) : '') +
        '<dl>' +
        info('Livro', lb?.title) +
        info('Leitor', user(l.u)?.name) +
        info('Emprestado em', fmt(l.start)) +
        info('Prazo', fmt(l.due)) +
        info('Status', l.state + (l.state === 'Atrasado' ? ' · ' + l.days + ' dia(s)' : '')) +
        (l.returned ? info('Devolvido em', fmt(l.returned)) : '') +
        '</dl></div>',
      foot: l.returned
        ? cancelBtn('Fechar')
        : button('return', l.id, icon('undo') + 'Registrar devolução', 'btn primary'),
    });
  } else if (act === 'editBook') {
    openModal({
      title: b ? 'Editar livro' : 'Novo livro',
      body:
        field('title', 'Título', b?.title) +
        field('author', 'Autor', b?.author) +
        '<div class="field-row">' +
        field('isbn', 'ISBN', b?.isbn) +
        field('total', 'Exemplares', b?.total ?? 1, 'number', 'min="1" max="99999" step="1"') +
        '</div>' +
        field('category', 'Categoria', b?.category) +
        area('synopsis', 'Sinopse (opcional, aparece na contracapa)', b?.synopsis) +
        '<div class="cover-preview" id="coverPreview"></div>',
      foot: cancelBtn() + submitBtn('Salvar'),
    });
    previewCover();
  } else if (act === 'editUser') {
    openModal({
      title: u ? 'Editar usuário' : 'Novo usuário',
      body:
        field('name', 'Nome completo', u?.name) +
        field('reg', 'Matrícula', u?.reg) +
        field('email', 'E-mail', u?.email, 'email') +
        pick(
          'type',
          'Tipo',
          [
            ['Aluno', 'Aluno'],
            ['Professor', 'Professor'],
          ],
          u?.type
        ),
      foot: cancelBtn() + submitBtn('Salvar'),
    });
  } else if (act === 'lend') {
    openModal({
      title: 'Novo empréstimo',
      body:
        pick(
          'b',
          'Livro',
          [
            ['', 'Selecione um livro'],
            ...db.books.filter((x) => x.available > 0).map((x) => [x.id, x.title]),
          ],
          id
        ) +
        pick(
          'u',
          'Leitor',
          [['', 'Selecione um leitor'], ...db.users.map((x) => [x.id, x.name + ' · ' + x.type])],
          ''
        ) +
        '<p class="hint" id="deadline">Aluno: 7 dias · Professor: 14 dias.</p>',
      foot: cancelBtn() + submitBtn(icon('check') + 'Confirmar empréstimo'),
    });
  } else if (act === 'return') {
    openModal({
      title: 'Registrar devolução',
      body:
        '<div class="detail plain"><dl>' +
        info('Livro', book(l.b)?.title) +
        info('Leitor', user(l.u)?.name) +
        info('Devolução', fmt(day())) +
        '</dl></div>',
      foot: cancelBtn() + submitBtn(icon('check') + 'Confirmar devolução'),
    });
  } else if (act === 'removeBook' || act === 'removeUser') {
    openModal({
      title: 'Confirmar exclusão',
      body:
        '<p>Remover <strong>' +
        esc(b?.title || u?.name) +
        '</strong>? Essa ação não pode ser desfeita.</p>',
      foot: cancelBtn() + submitBtn(icon('trash') + 'Remover', 'btn danger'),
    });
  }
}

// Mostra a capa real conforme o ISBN é digitado no formulário de livro.
let previewTimer;
function previewCover() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const box = $('#coverPreview');
    const isbn = $('#form').elements?.isbn?.value?.replace(/[^0-9Xx]/g, '') ?? '';
    if (!box) return;
    box.innerHTML =
      isbn.length >= 10
        ? coverHtml({
            isbn,
            title: $('#form').elements.title.value || 'Livro',
            author: $('#form').elements.author.value,
            color: COLORS[0],
          }) + '<p class="hint">A capa é buscada automaticamente pelo ISBN.</p>'
        : '<p class="hint">Informe o ISBN para ver a capa do livro.</p>';
  }, 350);
}

// ---------------------------------------------------------------------------
// Envio para a API
// ---------------------------------------------------------------------------
async function apply(f) {
  for (const k in f) {
    f[k] = f[k].trim();
    if (!f[k] && k !== 'synopsis') throw Error('Preencha todos os campos.');
  }
  if (action === 'editBook') {
    const body = {
      titulo: f.title,
      autor: f.author,
      isbn: f.isbn,
      categoria: f.category,
      quantidadeTotal: Number(f.total),
    };
    // Ao editar, texto vazio apaga a sinopse; ao criar, simplesmente não envia.
    if (record || f.synopsis) body.sinopse = f.synopsis;
    await (record ? api('PUT', '/livros/' + record, body) : api('POST', '/livros', body));
  }
  if (action === 'editUser') {
    const body = { nome: f.name, matricula: f.reg, email: f.email, tipo: f.type.toUpperCase() };
    await (record ? api('PUT', '/usuarios/' + record, body) : api('POST', '/usuarios', body));
  }
  if (action === 'lend')
    await api('POST', '/emprestimos', { livroId: Number(f.b), usuarioId: Number(f.u) });
  if (action === 'return') await api('PATCH', '/emprestimos/' + record + '/devolucao');
  if (action.startsWith('remove'))
    await api('DELETE', (action === 'removeBook' ? '/livros/' : '/usuarios/') + record);
}

const MESSAGES = {
  lend: 'Empréstimo registrado.',
  return: 'Devolução registrada.',
  removeBook: 'Livro removido.',
  removeUser: 'Usuário removido.',
  editBook: 'Livro salvo.',
  editUser: 'Usuário salvo.',
};

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

$('#form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const save = $('#save');
  if (!save) return; // janelas de detalhes não têm envio
  save.disabled = true;
  try {
    await apply(Object.fromEntries(new FormData(e.target)));
    await load();
    $('#modal').close();
    renderAll();
    toast(MESSAGES[action] || 'Pronto.');
  } catch (err) {
    $('#error').textContent = err.message;
  } finally {
    save.disabled = false;
  }
});

// ---------------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------------
document.addEventListener('click', (e) => {
  if (e.target === $('#modal')) return $('#modal').close(); // clique no fundo
  if (e.target.closest('[data-close]')) return $('#modal').close();
  const turn = e.target.closest('[data-turn]');
  if (turn) return turnTo(Number(turn.dataset.turn));
  const el = e.target.closest('[data-act]');
  if (el) {
    e.preventDefault();
    handleAct(el.dataset.act, el.dataset.id);
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    ui.q = e.target.value;
    renderResults();
  } else if (e.target.name === 'isbn' || e.target.name === 'title' || e.target.name === 'author') {
    previewCover();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.dataset?.filter) {
    ui.f[e.target.dataset.filter] = e.target.value;
    renderResults();
  } else if (action === 'lend' && e.target.name === 'u') {
    const u = user(e.target.value);
    $('#deadline').textContent = u
      ? 'Devolução prevista para ' + fmt(day(u.type === 'Professor' ? 14 : 7)) + '.'
      : 'Aluno: 7 dias · Professor: 14 dias.';
  }
});

// Fecha a janela => para a animação do livro.
$('#modal').addEventListener('close', stopViewer);

// Grade de livros: o livro inclina para onde o mouse está.
$('#results').addEventListener('pointermove', (e) => {
  const card = e.target.closest?.('.book-card');
  if (!card) return;
  const r = card.querySelector('.scene').getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  const el = card.querySelector('.book3d');
  el.style.setProperty('--ry', 20 - (x - 0.5) * 70 + 'deg');
  el.style.setProperty('--rx', (y - 0.5) * -22 + 'deg');
});
$('#results').addEventListener('pointerout', (e) => {
  const card = e.target.closest?.('.book-card');
  if (!card || card.contains(e.relatedTarget)) return;
  const el = card.querySelector('.book3d');
  el.style.removeProperty('--ry');
  el.style.removeProperty('--rx');
});

$('#create').addEventListener('click', () => handleAct(VIEWS[view].createAct));

$('#theme').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  root.dataset.tema = next;
  try {
    localStorage.setItem('biblioteca-tema', next);
  } catch {}
});

addEventListener('hashchange', route);

// Pinta a tela já com o estado "carregando" e atualiza quando a API responder.
document.querySelectorAll('.modal-head [data-close]').forEach((b) => (b.innerHTML = icon('x')));
route();
load().then(renderAll);
