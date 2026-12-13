const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
async function rpc(fn, args) {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data;
}
const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString('en-CA');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n * 10) / 10;
const amount = (qty, unit) => (!unit || unit === '1' ? `×${fmt(qty)}` : Number(qty) === 1 ? unit : `${fmt(qty)} × ${unit}`);

const ICONS = {
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c.5 3.5-1.6 5.2-3.3 7.1C7 11 6 12.7 6 15a6 6 0 0 0 12 0c0-2.4-1-4.4-2.3-6 .1 1.6-.5 2.8-1.7 3.4.4-3.8-.6-7.6-2-10.4Z" fill="currentColor"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4C11 4 5 8 5 14c0 3 2 6 6 6 6 0 9-6 9-16Z"/><path d="M4 21c3-5 6-8 10-10"/></svg>',
  chevron: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  sun: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>',
  egg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c3.6 0 7 5.6 7 10.2A7 7 0 0 1 5 13.2C5 8.6 8.4 3 12 3Z"/></svg>',
  thali: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="2"/><circle cx="15.5" cy="10" r="2"/><circle cx="12" cy="15.5" r="2"/></svg>',
  apple: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-1.5-1-5-1.5-6.5 1.5S5 16 7.5 19c1.5 1.8 3 1.5 4.5.8 1.5.7 3 1 4.5-.8 2.5-3 3.5-7.5 2-10.5S13.5 6 12 7Z"/><path d="M12 7c0-2 1-3.5 3-4"/></svg>',
  cup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3.5c0 1 1 1 1 2M12 3.5c0 1 1 1 1 2"/></svg>',
  bowl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M7 7c1-1.5 3-1.5 4 0s3 1.5 4 0"/></svg>',
  stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
  cookie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3.5-3A3 3 0 0 1 14 5.5 3 3 0 0 1 12 3Z"/><circle cx="8.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="10" cy="15.5" r=".8" fill="currentColor"/><circle cx="15" cy="14.5" r=".8" fill="currentColor"/></svg>',
};

const MEALS = [
  { id: 'breakfast', name: 'Breakfast', icon: 'sunrise', tone: 'amber' },
  { id: 'lunch', name: 'Lunch', icon: 'sun', tone: 'blue' },
  { id: 'snacks', name: 'Evening Snacks', icon: 'cookie', tone: 'red' },
  { id: 'dinner', name: 'Dinner', icon: 'moon', tone: 'violet' },
];

const state = {
  foods: [],
  sections: [],
  combos: [],
  entries: [],
  open: new Set(),
  meal: null,
};

/* ---------- Goals ---------- */
const goals = { kcal: 0, protein: 0 };

let errorTimer;
function showError(err) {
  $('error').textContent = err ? err.message || String(err) : '';
  clearTimeout(errorTimer);
  if (err) errorTimer = setTimeout(() => showError(null), 4000);
}

/* ---------- Rings ---------- */
function countTo(el, target) {
  const from = Number(el.textContent) || 0;
  if (from === target) return;
  const start = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - start) / 700);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(from + (target - from) * eased);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const CIRC = 2 * Math.PI * 52;
function setRing(el, numEl, value, goal, good) {
  const p = goal > 0 ? Math.min(1, value / goal) : 0;
  el.style.strokeDasharray = CIRC;
  el.style.strokeDashoffset = CIRC * (1 - p);
  el.style.opacity = p > 0 ? 1 : 0;
  el.setAttribute('stroke', `url(#${good ? 'gradGood' : 'gradBad'})`);
  numEl.classList.toggle('good', value > 0 && good);
  numEl.classList.toggle('bad', value > 0 && !good);
}

const kcalOf = (e) => e.calories * e.qty;
const proteinOf = (e) => e.protein * e.qty;
const unitOf = (name) => state.foods.find((f) => f.name === name)?.unit;

function renderRings() {
  const kcal = state.entries.reduce((s, e) => s + kcalOf(e), 0);
  const protein = state.entries.reduce((s, e) => s + proteinOf(e), 0);
  countTo($('kcal'), Math.round(kcal));
  countTo($('protein'), Math.round(protein));
  setRing($('kcalRing'), $('kcal'), kcal, goals.kcal, kcal <= goals.kcal);
  setRing($('proteinRing'), $('proteinBig'), protein, goals.protein, protein >= goals.protein);
}

/* ---------- Meals ---------- */
function entryLabel(e) {
  return Number(e.qty) === 1 ? e.name : `${e.name} ×${fmt(e.qty)}`;
}

function renderMeals() {
  $('meals').innerHTML = MEALS.map((m) => {
    const items = state.entries.filter((e) => e.meal === m.id);
    const kcal = items.reduce((s, e) => s + kcalOf(e), 0);
    const protein = items.reduce((s, e) => s + proteinOf(e), 0);
    const preview = items.length
      ? esc(items.map(entryLabel).join(' · '))
      : '<span class="empty">Tap to add food</span>';
    const detail = items.map((e) => `
          <div class="detail-row">
            <span class="n">${esc(e.name)}<em>${esc(amount(e.qty, unitOf(e.name)))}</em></span>
            <span class="v">${Math.round(kcalOf(e))} kcal · ${fmt(proteinOf(e))}g</span>
            <button data-del="${e.id}" title="Remove">${ICONS.x}</button>
          </div>`).join('');

    return `
      <article class="card meal ${state.open.has(m.id) ? 'open' : ''}" data-meal="${m.id}">
        <div class="meal-head">
          <div class="meal-icon tone-${m.tone}">${ICONS[m.icon]}</div>
          <div>
            <div class="meal-title">${m.name}</div>
            <div class="meal-items">${preview}</div>
          </div>
          <div class="meal-stat kcal">${ICONS.flame}<div><b>${Math.round(kcal)}</b><span>kcal</span></div></div>
          <div class="meal-stat protein">${ICONS.leaf}<div><b>${fmt(protein)}g</b><span>protein</span></div></div>
          <button class="expand" data-toggle="${m.id}" title="Show items" ${items.length ? '' : 'disabled'}>${ICONS.chevron}</button>
        </div>
        <div class="meal-detail">${detail}</div>
      </article>`;
  }).join('');
}

$('meals').addEventListener('click', (ev) => {
  const del = ev.target.closest('[data-del]');
  if (del) {
    const id = Number(del.dataset.del);
    return id > 0 && removeEntry(id); // negative ids are still saving
  }

  const toggle = ev.target.closest('[data-toggle]');
  if (toggle) {
    const id = toggle.dataset.toggle;
    state.open.has(id) ? state.open.delete(id) : state.open.add(id);
    return renderMeals();
  }

  if (ev.target.closest('.meal-detail')) return;
  const card = ev.target.closest('[data-meal]');
  if (card) openSheet(card.dataset.meal);
});

function render() {
  renderPastbar();
  renderRings();
  renderMeals();
}

/* ---------- Add-food popup ---------- */
const list = { items: [], hi: 0 };
const picked = new Map(); // food -> qty
const stepUp = (q) => (q < 1 ? 1 : Math.floor(q) + 1);
const stepDown = (q) => (q > 1 ? Math.ceil(q) - 1 : 0.5);

const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const MINUS = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';

function openSheet(mealId) {
  const meal = MEALS.find((m) => m.id === mealId);
  state.meal = mealId;
  picked.clear();
  $('sheetIcon').className = `meal-icon tone-${meal.tone}`;
  $('sheetIcon').innerHTML = ICONS[meal.icon];
  $('sheetTitle').textContent = meal.name;
  $('search').value = '';
  $('addBtn').classList.remove('done');
  list.hi = 0;
  state.activeSec = null;
  renderList();
  updateFooter();
  $('overlay').hidden = false;
  document.body.classList.add('locked');
  $('foodList').scrollTop = 0;
  $('secTabs').scrollLeft = 0;
  spySections();
  // On touch devices, focusing would pop the keyboard over the list.
  if (!matchMedia('(pointer: coarse)').matches) $('search').focus({ preventScroll: true });
}

function closeSheet() {
  state.foods = state.foods.filter((f) => !f.custom);
  $('overlay').hidden = true;
  document.body.classList.remove('locked');
  const sheet = document.querySelector('.sheet');
  sheet.style.transform = sheet.style.transition = '';
  $('overlay').style.background = '';
}

/* Pull the sheet down by its header to close it */
{
  const sheet = document.querySelector('.sheet');
  const head = document.querySelector('.sheet-head');
  let startY = null, startT = 0, dy = 0;

  head.addEventListener('touchstart', (ev) => {
    if (ev.target.closest('button')) return;
    startY = ev.touches[0].clientY;
    startT = Date.now();
    dy = 0;
    sheet.style.transition = 'none';
  }, { passive: true });

  head.addEventListener('touchmove', (ev) => {
    if (startY === null) return;
    dy = Math.max(0, ev.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${dy}px)`;
    $('overlay').style.background = `rgba(20, 21, 26, ${0.32 * (1 - Math.min(1, dy / sheet.offsetHeight))})`;
  }, { passive: true });

  const end = () => {
    if (startY === null) return;
    startY = null;
    const flick = dy > 40 && dy / (Date.now() - startT) > 0.6;
    sheet.style.transition = 'transform .25s cubic-bezier(.2, .8, .2, 1)';
    if (dy > 120 || flick) {
      sheet.style.transform = 'translateY(100%)';
      setTimeout(closeSheet, 230);
    } else {
      sheet.style.transform = '';
      $('overlay').style.background = '';
    }
  };
  head.addEventListener('touchend', end);
  head.addEventListener('touchcancel', end);
}

const numsHTML = (kcal, protein) => `${Math.round(kcal)} kcal · ${fmt(protein)}g`;

function numsFor(f) {
  const q = picked.get(f) ?? 1;
  return numsHTML(f.calories * q, f.protein * q);
}



function rowHTML(f, i) {
  const q = picked.get(f);
  const control = q === undefined
    ? ''
    : `<div class="mini-step">
         <button type="button" data-act="dec" aria-label="Less">${MINUS}</button>
         <span class="ms-val">${fmt(q)}</span>
         <button type="button" data-act="inc" aria-label="More">${PLUS}</button>
       </div>`;
  return `<li class="opt ${q !== undefined ? 'sel' : ''} ${i === list.hi ? 'hi' : ''}" data-i="${i}">
    <span class="o-name">${esc(f.name)}<span class="o-unit">${esc(f.unit)}</span></span>
    <span class="o-nums">${numsFor(f)}</span>
    ${control}
  </li>`;
}

/* ---------- Tabs: combos first, then food sections ---------- */
function tabList() {
  return [
    { key: 'c', name: 'Combos', icon: 'stack' },
    ...state.sections.map((sec, i) => ({ key: String(i), name: sec.name, icon: sec.icon })),
  ];
}

function renderList() {
  const q = $('search').value.trim().toLowerCase();
  list.items = q
    ? state.foods
        .filter((f) => f.name.toLowerCase().includes(q))
        .sort((a, b) => b.name.toLowerCase().startsWith(q) - a.name.toLowerCase().startsWith(q))
    : state.foods;
  list.hi = Math.min(list.hi, Math.max(0, list.items.length - 1));
  $('foodList').classList.toggle('searching', !!q);
  $('secTabs').hidden = !!q;

  if (!list.items.length) {
    $('foodList').innerHTML = `<li class="none">No food matches
      <button type="button" class="to-custom" data-to-custom>${PLUS} Add “${esc($('search').value.trim())}” as custom food</button></li>`;
    return;
  }
  if (q) {
    $('foodList').innerHTML = list.items.map(rowHTML).join('');
    return;
  }
  const label = (icon, name) => `<div class="sec-label"><span class="sec-icon">${ICONS[icon]}</span>${esc(name)}</div>`;
  const combos = `<li class="sec sec-stack" data-sec="c">${label('stack', 'Combos')}<ul id="comboRows"></ul></li>`;
  $('foodList').innerHTML = combos + state.sections.map((sec, si) => {
    const rows = list.items.map((f, i) => (f.section === si ? rowHTML(f, i) : '')).join('');
    const form = si === customSec() ? CUSTOM_FORM : '';
    return `<li class="sec sec-${sec.icon}" data-sec="${si}">${label(sec.icon, form ? 'Custom food' : sec.name)}<ul>${rows}${form}</ul></li>`;
  }).join('');
  renderCombos();
  spySections();
}

function renderTabs() {
  const counts = {};
  for (const f of picked.keys()) counts[f.section] = (counts[f.section] || 0) + 1;
  counts.c = state.combos.filter(comboActive).length;
  $('secTabs').innerHTML = tabList().map((t) => `
    <button type="button" class="sec-tab sec-${t.icon} ${t.key === state.activeSec ? 'on' : ''}" data-tab="${t.key}">
      <span class="sec-icon">${ICONS[t.icon]}</span>${esc(t.name)}${counts[t.key] ? `<b>${counts[t.key]}</b>` : ''}
    </button>`).join('');
}

function setActiveSec(key) {
  if (state.activeSec === key) return;
  state.activeSec = key;
  $('secTabs').querySelectorAll('.sec-tab').forEach((el) => el.classList.toggle('on', el.dataset.tab === key));
  $('secTabs').querySelector('.sec-tab.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function spySections() {
  const listEl = $('foodList');
  const secs = [...listEl.querySelectorAll('.sec')];
  if (!secs.length) return;
  const atBottom = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 2;
  let active = secs[0].dataset.sec;
  for (const sec of secs) if (sec.offsetTop <= listEl.scrollTop + 4) active = sec.dataset.sec;
  setActiveSec(atBottom ? secs[secs.length - 1].dataset.sec : active);
}

let spyPausedUntil = 0;
$('foodList').addEventListener('scroll', () => {
  if (!$('search').value.trim() && Date.now() > spyPausedUntil) spySections();
});

$('secTabs').addEventListener('wheel', (ev) => {
  if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
    ev.preventDefault();
    $('secTabs').scrollLeft += ev.deltaY;
  }
}, { passive: false });

$('secTabs').addEventListener('click', (ev) => {
  const tab = ev.target.closest('[data-tab]');
  if (!tab) return;
  const sec = $('foodList').querySelector(`.sec[data-sec="${tab.dataset.tab}"]`);
  if (!sec) return;
  setActiveSec(tab.dataset.tab);
  spyPausedUntil = Date.now() + 700;
  $('foodList').scrollTo({ top: sec.offsetTop, behavior: 'smooth' });
});

function rowFor(food) {
  const i = list.items.indexOf(food);
  return i < 0 ? null : $('foodList').querySelector(`.opt[data-i="${i}"]`);
}

function refreshRow(food) {
  const li = rowFor(food);
  if (!li) return;
  const tmp = document.createElement('ul');
  tmp.innerHTML = rowHTML(food, Number(li.dataset.i));
  li.replaceWith(tmp.firstElementChild);
}

function setPicked(food, qty) {
  const wasPicked = picked.has(food);
  if (qty === null) picked.delete(food);
  else picked.set(food, qty);

  const li = rowFor(food);
  if (li && wasPicked && qty !== null) {
    li.querySelector('.ms-val').textContent = fmt(qty);
    li.querySelector('.o-nums').textContent = numsFor(food);
  } else {
    refreshRow(food);
  }
  renderCombos();
  updateFooter();
}

function highlight(i) {
  list.hi = Math.max(0, Math.min(list.items.length - 1, i));
  $('foodList').querySelectorAll('.opt').forEach((el) => el.classList.toggle('hi', Number(el.dataset.i) === list.hi));
  $('foodList').querySelector('.opt.hi')?.scrollIntoView({ block: 'nearest' });
}

$('foodList').addEventListener('click', (ev) => {
  if (ev.target.closest('#cAdd')) return addCustom();
  if (ev.target.closest('[data-to-custom]')) return goToCustom($('search').value.trim());
  const comboEl = ev.target.closest('[data-combo]');
  if (comboEl) return toggleCombo(state.combos[Number(comboEl.dataset.combo)]);

  const li = ev.target.closest('.opt');
  if (!li) return;
  const food = list.items[Number(li.dataset.i)];
  const act = ev.target.closest('[data-act]')?.dataset.act;
  const q = picked.get(food);

  if (act === 'inc') setPicked(food, stepUp(q));
  else if (act === 'dec') setPicked(food, stepDown(q));
  else if (!ev.target.closest('.mini-step')) setPicked(food, q === undefined ? 1 : null);
});

$('search').addEventListener('input', () => { list.hi = 0; renderList(); });
$('search').addEventListener('keydown', (ev) => {
  if (ev.key === 'ArrowDown') { ev.preventDefault(); highlight(list.hi + 1); }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); highlight(list.hi - 1); }
  else if (ev.key === 'Enter') {
    ev.preventDefault();
    if ($('search').value.trim()) {
      const food = list.items[list.hi];
      if (!food) return goToCustom($('search').value.trim());
      if (!picked.has(food)) picked.set(food, 1);
      $('search').value = '';
      list.hi = 0;
      renderList();
      updateFooter();
      rowFor(food)?.scrollIntoView({ block: 'center' });
    } else if (picked.size) {
      addFood();
    }
  }
});

/* ---------- Custom food ---------- */
const customSec = () => state.sections.length - 1;
const CUSTOM_FORM = `<li class="custom-form">
  <input id="cName" placeholder="Food name" autocomplete="off" maxlength="40">
  <div class="cf-row">
    <label><input id="cKcal" type="number" inputmode="decimal" min="0" placeholder="0"><span>kcal</span></label>
    <label><input id="cProtein" type="number" inputmode="decimal" min="0" placeholder="0"><span>g protein</span></label>
    <label><input id="cQty" type="number" inputmode="decimal" min="0.5" step="0.5" value="1"><span>qty</span></label>
  </div>
  <p class="cf-msg" id="cMsg">Calories and protein for 1 qty</p>
  <button type="button" class="cf-add" id="cAdd">${PLUS} Select</button>
</li>`;

function goToCustom(name) {
  $('search').value = '';
  renderList();
  $('cName').value = name;
  const sec = $('foodList').querySelector(`.sec[data-sec="${customSec()}"]`);
  setActiveSec(String(customSec()));
  spyPausedUntil = Date.now() + 700;
  $('foodList').scrollTo({ top: sec.offsetTop, behavior: 'smooth' });
  $(name ? 'cKcal' : 'cName').focus({ preventScroll: true });
}

function addCustom() {
  const raw = $('cName').value.trim().replace(/\s+/g, ' ');
  const name = raw.charAt(0).toUpperCase() + raw.slice(1);
  const calories = Number($('cKcal').value);
  const protein = Number($('cProtein').value) || 0;
  const qty = Number($('cQty').value) || 1;
  const fail = (msg, id) => { $('cMsg').textContent = msg; $('cMsg').classList.add('bad'); $(id).focus(); };

  if (!name) return fail('Give it a name', 'cName');
  if (state.foods.some((f) => f.name.toLowerCase() === name.toLowerCase())) return fail(`“${name}” is already in the list`, 'cName');
  if (!(calories > 0)) return fail('Enter calories', 'cKcal');

  const food = { name, unit: '1', calories, protein, section: customSec(), custom: true };
  state.foods.push(food);
  picked.set(food, qty);
  renderList();
  updateFooter();
  setActiveSec(String(customSec()));
  spyPausedUntil = Date.now() + 700;
  rowFor(food)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

$('foodList').addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.closest('.custom-form')) { ev.preventDefault(); addCustom(); }
});

/* ---------- Combos ---------- */
function comboFoods(combo) {
  return combo.items
    .map((it) => ({ food: state.foods.find((f) => f.name === it.food), qty: it.qty }))
    .filter((it) => it.food);
}

function comboActive(combo) {
  return comboFoods(combo).every(({ food, qty }) => picked.get(food) === qty);
}

function renderCombos() {
  const ul = $('comboRows');
  if (!ul) return;
  ul.innerHTML = state.combos.map((c, i) => {
    const items = comboFoods(c);
    const kcal = items.reduce((s, { food, qty }) => s + food.calories * qty, 0);
    const protein = items.reduce((s, { food, qty }) => s + food.protein * qty, 0);
    const desc = items.map(({ food, qty }) => `${fmt(qty)} ${food.name}`).join(' · ');
    const on = comboActive(c);
    return `<li class="opt combo-row ${on ? 'sel' : ''}" data-combo="${i}">
      <span class="o-name combo-name">${esc(c.name)}<span class="c-desc">${esc(desc)}</span></span>
      <span class="o-nums">${numsHTML(kcal, protein)}</span>
    </li>`;
  }).join('');
}

function toggleCombo(combo) {
  const on = comboActive(combo);
  for (const { food, qty } of comboFoods(combo)) {
    if (on) picked.delete(food);
    else picked.set(food, qty);
    refreshRow(food);
  }
  renderCombos();
  updateFooter();
}

$('overlay').addEventListener('mousedown', (ev) => {
  if (ev.target === $('overlay')) closeSheet();
});
$('closeSheet').addEventListener('click', closeSheet);
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !$('overlay').hidden) closeSheet();
});

function updateFooter() {
  const meal = MEALS.find((m) => m.id === state.meal);
  const n = picked.size;
  let kcal = 0, protein = 0;
  for (const [f, q] of picked) { kcal += f.calories * q; protein += f.protein * q; }

  renderTabs();
  $('addBtn').disabled = !n;
  $('addLabel').textContent = n > 1 ? `Add ${n} items to ${meal.name}` : `Add to ${meal.name}`;
  $('preview').innerHTML = n
    ? `<span class="pv-count">${n}</span> selected <span class="pv-sum"><b>${Math.round(kcal)}</b> kcal · <b>${fmt(protein)}g</b> protein</span>`
    : 'Tap to select · tap again to remove';
}

/* ---------- Add button celebration ---------- */
function burst(btn) {
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const colors = ['#4f39f6', '#8b7bff', '#ff7a1a', '#ffb02e', '#12b76a', '#4ade80', '#ff5d8f'];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 120;
    p.style.left = cx + (Math.random() - .5) * r.width * .6 + 'px';
    p.style.top = cy + 'px';
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist - 40 + 'px');
    p.style.setProperty('--rot', Math.random() * 720 - 360 + 'deg');
    if (i % 3 === 0) p.style.borderRadius = '50%';
    document.body.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
  navigator.vibrate?.(20);
}

/* ---------- Data ---------- */
let token = localStorage.getItem('token');
const store = {
  list: () => rpc('get_entries', { p_token: token, p_day: day }),
  add: (rows) => rpc('add_entries', { p_token: token, p_rows: rows }),
  remove: (id) => rpc('delete_entry', { p_token: token, p_id: id }),
};

/* ---------- Day switching ---------- */
// day = the date on screen (new food goes here); lastToday tracks midnight rollover.
let day = today();
let lastToday = day;

const shiftDate = (d, n) => {
  const x = new Date(`${d}T12:00`);
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString('en-CA');
};
const prettyDate = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

// Only visible while looking at a past day (opened from Stats).
function renderPastbar() {
  const t = today();
  $('pastbar').hidden = day === t;
  $('pastLabel').textContent = day === shiftDate(t, -1) ? 'Yesterday' : prettyDate(day);
}

function goToDay(d) {
  day = d;
  state.entries = [];
  state.open.clear();
  render();
  loadEntries();
}

$('pastbar').addEventListener('click', () => goToDay(today()));

// The app left open past midnight: if it was showing "today", move it to the new today.
function checkRollover() {
  const t = today();
  if (t === lastToday) return false;
  if (day === lastToday) day = t;
  lastToday = t;
  return true;
}

async function loadEntries() {
  const asked = day;
  try {
    const rows = await store.list();
    if (asked !== day) return; // user switched day while this was loading
    state.entries = rows;
    render();
  } catch (err) { showError(err); }
}

async function removeEntry(id) {
  try {
    await store.remove(id);
    state.entries = state.entries.filter((e) => e.id !== id);
    render();
  } catch (err) { showError(err); }
}

// Optimistic: celebrate and close right away, save in the background, roll back if the save fails.
async function addFood() {
  const btn = $('addBtn');
  if (!picked.size || btn.disabled) return;
  btn.disabled = true;

  if (checkRollover()) state.entries = [];
  const meal = state.meal;
  const rows = [...picked].map(([food, qty]) => ({
    eaten_on: day,
    meal,
    name: food.name,
    qty,
    calories: food.calories,
    protein: food.protein,
  }));
  const temp = rows.map((r, i) => ({ ...r, id: -(Date.now() + i) }));
  state.entries.push(...temp);

  btn.classList.add('done');
  burst(btn);
  setTimeout(() => {
    closeSheet();
    render();
    const card = document.querySelector(`[data-meal="${meal}"]`);
    card?.classList.add('flash');
    card?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, 380);

  try {
    const added = await store.add(rows);
    state.entries = state.entries.filter((e) => !temp.includes(e));
    if (rows[0].eaten_on === day) state.entries.push(...added);
  } catch (err) {
    state.entries = state.entries.filter((e) => !temp.includes(e));
    showError(new Error('Could not save — check your connection'));
  }
  render();
}
$('addBtn').addEventListener('click', addFood);

async function init() {
  const [raw, combos] = await Promise.all(['foods.json', 'combos.json'].map((f) => fetch(f).then((r) => r.json())));
  state.combos = combos;
  raw.forEach((sec, i) => {
    state.sections.push({ name: sec.section, icon: sec.icon, count: sec.items.length });
    for (const f of sec.items) state.foods.push({ ...f, unit: f.unit || '1', section: i });
  });
  state.sections.push({ name: 'Custom', icon: 'pencil', count: 0 });

  if (token) startApp();
  else showLogin();
}

/* ---------- Login ---------- */
function showLogin() {
  $('app').hidden = true;
  $('login').hidden = false;
  $('lErr').textContent = '';
}

async function startApp() {
  let profile;
  try {
    [profile] = await rpc('me', { p_token: token });
  } catch {
    // Token no longer valid (e.g. session deleted in the db): ask to log in again.
    token = null;
    localStorage.removeItem('token');
    return showLogin();
  }
  goals.kcal = profile.kcal_goal;
  goals.protein = profile.protein_goal;
  $('kcalGoal').textContent = goals.kcal;
  $('proteinGoal').textContent = goals.protein;
  $('logout').textContent = `Log out ${profile.username}`;
  $('login').hidden = true;
  $('app').hidden = false;
  day = lastToday = today();
  state.entries = [];
  render();
  loadEntries();
}

$('loginForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const btn = $('loginBtn');
  const fail = (msg) => {
    $('lErr').textContent = msg;
    $('loginForm').classList.remove('shake');
    void $('loginForm').offsetWidth; // restart the shake animation
    $('loginForm').classList.add('shake');
  };
  if (!$('lUser').value.trim() || !$('lPass').value) return fail('Enter your username and password');
  btn.disabled = true;
  $('loginLabel').textContent = 'Logging in…';
  $('lErr').textContent = '';
  const { data, error } = await db.rpc('login', { p_username: $('lUser').value, p_password: $('lPass').value });
  btn.disabled = false;
  $('loginLabel').textContent = 'Log in';
  if (error) return fail(error.message);
  token = data;
  localStorage.setItem('token', token);
  $('lPass').value = '';
  startApp();
});

$('lEye').addEventListener('click', () => {
  const show = $('lPass').type === 'password';
  $('lPass').type = show ? 'text' : 'password';
  $('lEye').classList.toggle('on', show);
});

$('logout').addEventListener('click', async () => {
  await db.rpc('logout', { p_token: token });
  token = null;
  localStorage.removeItem('token');
  state.entries = [];
  state.open.clear();
  showLogin();
});

// A tab left open overnight (common on phones) must switch to the new day's log.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && checkRollover()) goToDay(day);
});

/* ---------- Stats ---------- */
let statsDays = 7;

function openStats() {
  $('app').hidden = true;
  $('stats').hidden = false;
  window.scrollTo(0, 0);
  history.pushState({ stats: true }, '');
  loadStats();
}

function closeStats() {
  $('stats').hidden = true;
  $('app').hidden = false;
}

$('rings').addEventListener('click', openStats);
$('statsBack').addEventListener('click', () => history.back());
window.addEventListener('popstate', () => { if (!$('stats').hidden) closeStats(); });

$('range').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-n]');
  if (!b) return;
  statsDays = Number(b.dataset.n);
  $('range').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  loadStats();
});

async function loadStats() {
  const to = today();
  const from = shiftDate(to, -(statsDays - 1));
  const asked = statsDays;
  let rows;
  try {
    rows = await rpc('get_history', { p_token: token, p_from: from, p_to: to });
  } catch (err) { return showError(err); }
  if (asked !== statsDays) return;
  const byDate = Object.fromEntries(rows.map((r) => [r.eaten_on, r]));
  const days = Array.from({ length: statsDays }, (_, i) => shiftDate(from, i));
  const W = $('kcalChart').clientWidth - 36; // card padding; drawn 1:1 so text and corners don't stretch
  $('kcalChart').innerHTML = chartHTML({
    title: 'Calories', unit: 'kcal', goal: goals.kcal, days, W,
    value: (d) => Number(byDate[d]?.kcal ?? 0), good: (v) => v <= goals.kcal,
  });
  $('proteinChart').innerHTML = chartHTML({
    title: 'Protein', unit: 'g', goal: goals.protein, days, W,
    value: (d) => Number(byDate[d]?.protein ?? 0), good: (v) => v >= goals.protein,
  });
  selectDay(rows.length ? rows[rows.length - 1].eaten_on : to);
}

function chartHTML({ title, unit, goal, days, W, value, good }) {
  const vals = days.map(value);
  const logged = vals.filter((v) => v > 0);
  const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : 0;
  const hits = logged.filter(good).length;
  const n = days.length;

  const H = 210, top = 24, bottom = n <= 10 ? 40 : 24;
  const max = Math.max(goal * 1.2, ...vals) || 1;
  const y = (v) => top + (H - top - bottom) * (1 - v / max);
  const slot = W / n;
  const bw = Math.max(4, Math.min(44, slot * (n > 10 ? 0.7 : 0.56)));
  const r = Math.min(4, bw / 2);
  const base = H - bottom;
  const dayNum = (d) => Number(d.slice(8));

  const bars = days.map((d, i) => {
    const v = vals[i];
    const cx = slot * i + slot / 2;
    const bar = v > 0
      ? `<path class="${good(v) ? 'bar-good' : 'bar-bad'}" d="M${cx - bw / 2},${base} V${y(v) + r} q0,-${r} ${r},-${r} h${bw - 2 * r} q${r},0 ${r},${r} V${base} Z"/>`
      : '';
    const labelX = Math.min(W - 18, Math.max(18, cx));
    const amount = `<text class="v-label" x="${labelX}" y="${Math.max(14, (v > 0 ? y(v) : base) - 8)}">${Math.round(v)}</text>`;
    const label = n <= 10
      ? `<text x="${cx}" y="${base + 17}" class="x-label">${new Date(`${d}T12:00`).toLocaleDateString('en-GB', { weekday: 'short' })}</text>
         <text x="${cx}" y="${base + 33}" class="x-label x-date">${dayNum(d)}</text>`
      : (i % 5 === (n - 1) % 5 ? `<text x="${cx}" y="${base + 17}" class="x-label">${dayNum(d)}</text>` : '');
    return `<g class="bar" data-day="${d}">${bar}${amount}<rect x="${slot * i}" y="0" width="${slot}" height="${H}" fill="transparent"/>${label}</g>`;
  }).join('');

  const gy = y(goal);
  return `
    <div class="chart-top">
      <div>
        <h2>${title}</h2>
        <p class="chart-avg"><b>${Math.round(avg)}</b> ${unit} <span>avg / day</span></p>
      </div>
      <div class="chart-right">
        <p class="chart-goal">Goal <b>${goal}</b> ${unit}</p>
        <p class="chart-hit"><b>${hits}</b>/${logged.length} days on goal</p>
      </div>
    </div>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title} per day, last ${n} days, goal ${goal} ${unit}">
      <line x1="0" x2="${W}" y1="${base}" y2="${base}" class="axis"/>
      <line x1="0" x2="${W}" y1="${gy}" y2="${gy}" class="goal-line"/>
      ${bars}
    </svg>`;
}

// Selecting a day shows its amounts on both charts; the Open button takes you there to add or fix food.
function selectDay(d) {
  document.querySelectorAll('.chart .bar').forEach((b) => b.classList.toggle('active', b.dataset.day === d));
  $('openDay').dataset.day = d;
  $('openDay').textContent = `Open ${d === today() ? 'today' : prettyDate(d)} →`;
}

$('stats').addEventListener('click', (ev) => {
  const g = ev.target.closest('.bar');
  if (g) selectDay(g.dataset.day);
});

$('openDay').addEventListener('click', () => {
  const d = $('openDay').dataset.day;
  history.back();
  if (d !== day) goToDay(d);
});

init();
