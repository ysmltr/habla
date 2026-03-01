let currentIndex = 0;
let isFlipped = false;
let activeKategori = 'Tümü';
let activeBaslik = 'Tümü';

// ── Flashcard ──────────────────────────────────────────────
function renderDaily() {
  const item = ESPANOL_REAL.daily[currentIndex];
  document.getElementById('word-main').textContent = item.word;
  document.getElementById('word-real').textContent = item.real;
  document.getElementById('word-example').textContent = item.example;
  document.getElementById('counter').textContent = (currentIndex + 1) + ' / ' + ESPANOL_REAL.daily.length;
}

function flipCard() {
  isFlipped = !isFlipped;
  document.getElementById('flashcard').classList.toggle('flipped', isFlipped);
}

function navigate(dir) {
  isFlipped = false;
  document.getElementById('flashcard').classList.remove('flipped');
  currentIndex = (currentIndex + dir + ESPANOL_REAL.daily.length) % ESPANOL_REAL.daily.length;
  renderDaily();
}

// ── Ana sekme geçişi ───────────────────────────────────────
function showView(view) {
  document.getElementById('daily-view').style.display    = view === 'daily'    ? 'block' : 'none';
  document.getElementById('defterim-view').style.display = view === 'defterim' ? 'block' : 'none';
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('active', (i === 0 && view === 'daily') || (i === 1 && view === 'defterim'));
  });
  if (view === 'defterim') renderKelimelerim();
}

// ── Alt sekme geçişi ───────────────────────────────────────
function showSubTab(tab) {
  ['kelimelerim', 'cumleler', 'liste'].forEach(t => {
    document.getElementById('sub-' + t).style.display = t === tab ? 'block' : 'none';
    document.getElementById('subtab-' + t).classList.toggle('active', t === tab);
  });
  if (tab === 'kelimelerim') renderKelimelerim();
  if (tab === 'cumleler')    renderCumleler();
  if (tab === 'liste')       renderListe();
}

// ── Kelimelerim ────────────────────────────────────────────
function getWords() {
  try { return JSON.parse(localStorage.getItem('defterim') || '[]'); } catch { return []; }
}
function saveWords(w) { localStorage.setItem('defterim', JSON.stringify(w)); }

function addWord() {
  const word    = document.getElementById('mine-word').value.trim();
  const real    = document.getElementById('mine-real').value.trim();
  const example = document.getElementById('mine-example').value.trim();
  if (!word || !real) {
    const el = document.getElementById('mine-word');
    el.style.borderColor = '#C4622D';
    setTimeout(() => el.style.borderColor = '', 1000);
    return;
  }
  const words = getWords();
  words.unshift({ word, real, example, id: Date.now() });
  saveWords(words);
  KELIME_LISTESI.unshift({ es: word, tr: real, kategori: '⭐ Eklediklerim' });
  document.getElementById('mine-word').value    = '';
  document.getElementById('mine-real').value    = '';
  document.getElementById('mine-example').value = '';
  renderKelimelerim();
}

function deleteWord(id) {
  saveWords(getWords().filter(w => w.id !== id));
  renderKelimelerim();
}

function renderKelimelerim() {
  const words = getWords();
  const empty = document.getElementById('kelimelerim-empty');
  const list  = document.getElementById('kelimelerim-list');

  empty.style.display = words.length === 0 ? 'block' : 'none';

  const userHtml = words.map(w => `
    <div class="mine-item">
      <button class="mine-delete" onclick="deleteWord(${w.id})">×</button>
      <div class="mine-word">${w.word}</div>
      <div class="mine-real">${w.real}</div>
      ${w.example ? `<div class="mine-example">${w.example}</div>` : ''}
    </div>`).join('');

  const builtinHtml = DEFTERIM_BASLANGIC.map(w => `
    <div class="mine-item builtin">
      <div class="mine-word">${w.word}</div>
      <div class="mine-real">${w.real}</div>
      ${w.example ? `<div class="mine-example">${w.example}</div>` : ''}
      <div class="builtin-badge">📚 hazır</div>
    </div>`).join('');

  list.innerHTML = userHtml + builtinHtml;
}

// ── Cümleler ───────────────────────────────────────────────
function getUserCumleler() {
  try { return JSON.parse(localStorage.getItem('cumlelerim') || '[]'); } catch { return []; }
}
function saveUserCumleler(list) { localStorage.setItem('cumlelerim', JSON.stringify(list)); }

function addCumle() {
  const tr = document.getElementById('cumle-tr').value.trim();
  const es = document.getElementById('cumle-es').value.trim();
  if (!tr || !es) {
    const el = document.getElementById('cumle-tr');
    el.style.borderColor = '#C4622D';
    setTimeout(() => el.style.borderColor = '', 1000);
    return;
  }
  const list = getUserCumleler();
  list.unshift({ tr, es, baslik: '⭐ Eklediklerim', id: Date.now() });
  saveUserCumleler(list);
  document.getElementById('cumle-tr').value = '';
  document.getElementById('cumle-es').value = '';
  renderCumleler();
}

function deleteCumle(id) {
  saveUserCumleler(getUserCumleler().filter(c => c.id !== id));
  renderCumleler();
}

function renderCumleler(baslik) {
  if (baslik) activeBaslik = baslik;

  const userCumleler = getUserCumleler();
  const allCumleler = [...userCumleler, ...CUMLELER];

  const basliklar = ['Tümü', ...new Set(allCumleler.map(c => c.baslik))];
  document.getElementById('baslik-btns').innerHTML = basliklar.map(b =>
    `<button class="chip ${b === activeBaslik ? 'active' : ''}" onclick="renderCumleler('${b}')">${b}</button>`
  ).join('');

  const filtered = allCumleler.filter(c => activeBaslik === 'Tümü' || c.baslik === baslik);
  document.getElementById('cumle-items').innerHTML = filtered.map(c => `
    <div class="cumle-item">
      <span class="cumle-tr">${c.tr}</span>
      <span class="cumle-es">${c.es}</span>
      ${c.id ? `<button class="cumle-delete" onclick="deleteCumle(${c.id})">×</button>` : ''}
    </div>`).join('')
    || '<div class="empty-msg">Sonuç yok</div>';
}

// ── 1000 Kelime ────────────────────────────────────────────
function renderListe(filter) {
  if (filter === undefined) filter = document.getElementById('liste-search')?.value || '';
  const kategoriler = ['Tümü', ...new Set(KELIME_LISTESI.map(k => k.kategori))];
  document.getElementById('kategori-btns').innerHTML = kategoriler.map(k =>
    `<button class="chip ${k === activeKategori ? 'active' : ''}" onclick="setKategori('${k}')">${k}</button>`
  ).join('');
  const filtered = KELIME_LISTESI.filter(k => {
    const matchKat = activeKategori === 'Tümü' || k.kategori === activeKategori;
    const matchF   = !filter || k.es.toLowerCase().includes(filter.toLowerCase()) || k.tr.toLowerCase().includes(filter.toLowerCase());
    return matchKat && matchF;
  });
  document.getElementById('liste-items').innerHTML = filtered.length
    ? filtered.map(k => `<div class="liste-item"><span class="es">${k.es}</span><span class="tr">${k.tr}</span></div>`).join('')
    : '<div class="empty-msg">Sonuç bulunamadı</div>';
}

function setKategori(k) { activeKategori = k; renderListe(); }
function filterListe(v) { renderListe(v); }

renderDaily();