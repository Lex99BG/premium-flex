// Начална страница, количка и бърза покупка (по одобрената концепция)
let lookDraw = () => { };
const P7 = BASE.slice(0, 7), RAT = { discs: 820 / 756, battery: 762 / 810, heater: 636 / 776, phone: 725 / 835, speaker: 328 / 845, shelf: 422 / 783, bike: 820 / 514 };
$('date').textContent = new Date().toLocaleDateString('bg-BG', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
{
  $('menu').innerHTML = P7.map((p, i) => `<button data-i="${i}" aria-pressed="false">${p.c}</button>`).join('');
  const N = 7, intro = $('intro'), tr = $('track'), st = tr.parentElement;
  tr.innerHTML = [0, 1, 2].map(r => P7.map((p, i) => `<button data-i="${i}" ${r ? 'tabindex="-1"' : ''} aria-label="${p.n}"><img src="img/${p.k}.webp" alt=""></button>`).join('')).join('');
  const el = [...tr.children]; let X = [], W = 0, x = 0, goal = null, sel = -1, cx = 0;
  const lay = () => { const H = st.clientHeight; if (!H) return; const phone = innerWidth <= 760, gap = phone ? 44 : 80, first = !W; cx = st.clientWidth * (phone ? .5 : .63); let a = 0; X = []; el.forEach((e, j) => { const p = P7[j % N], h = H * p.h * (phone ? .8 : 1), w = h * RAT[p.k]; e.style.height = h + 'px'; X[j] = a + w / 2; e.style.left = X[j] + 'px'; a += w + gap; if (j == N - 1) W = a; }); if (first) x = -W * .62; if (sel >= 0) aim(sel, true); };
  const near = i => { let b = i; for (let j = i; j < el.length; j += N) if (Math.abs(X[j] + x - cx) < Math.abs(X[b] + x - cx)) b = j; return b; };
  const aim = (i, now) => { while (x > -W * .5) x -= W; while (x < -W * 1.5) x += W; const j = near(i); el.forEach((e, k) => e.classList.toggle('sel', k == j)); goal = cx - X[j]; if (now || calm) x = goal; };
  const pick = i => { sel = i; intro.classList.toggle('on', i >= 0); $('menu').classList.toggle('on', i >= 0); [...$('menu').children].forEach((b, k) => b.setAttribute('aria-pressed', k == i)); if (i < 0) { goal = null; return; } aim(i); const p = get(P7[i].id) || P7[i]; $('in').textContent = p.n; $('ip').textContent = eur(p.p); $('ig').href = '#p-' + p.id; $('ib').hidden = out(p); };
  let last = 0; const tick = t => { const d = Math.min(50, t - last); last = t; if (W && !intro.hidden) { if (goal !== null) x += (goal - x) * (1 - Math.exp(-d / 130)); else if (!calm) { x -= d * .045; if (x < -W * 1.5) x += W; } tr.style.transform = `translate3d(${x}px,0,0)`; } requestAnimationFrame(tick); };
  lay(); requestAnimationFrame(tick); new ResizeObserver(lay).observe(st);
  $('menu').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType == 'mouse') pick(+b.dataset.i); });
  $('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  tr.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; sel == i ? go('p-' + P7[i].id) : pick(i); });
  intro.addEventListener('pointerleave', e => e.pointerType == 'mouse' && pick(-1));
  $('ib').onclick = () => buy(P7[sel].id);
  $('go').onclick = () => menuOpen(); $('bag2').onclick = () => cartOpen();
  const hs = e => { e.preventDefault(); const t = $('q').value; $('q').value = ''; searchOpen(t); }; $('find').onsubmit = hs; $('q').oninput = hs; $('q').onclick = hs;
  new IntersectionObserver(([e]) => { barSmall = !e.isIntersecting; bar(); }, { rootMargin: '180px 0px 0px' }).observe(intro);
  $('acc').innerHTML = P7.map((p, i) => `<button data-i="${i}" aria-pressed="${i == 0}" aria-label="${p.c}"><img src="img/s_${p.k}.webp" alt="" loading="lazy"><span>${p.c}<i>${ico('u')}</i></span></button>`).join('');
  const open = i => [...$('acc').children].forEach((b, k) => b.setAttribute('aria-pressed', k == i));
  $('acc').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType == 'mouse') open(+b.dataset.i); });
  $('acc').addEventListener('focusin', e => e.target.matches(':focus-visible') && open(+e.target.dataset.i));
  $('acc').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go('kat-' + CID[P7[+b.dataset.i].c]); });
  const D = new Date('2027-01-12T10:00:00+02:00'), cd = () => { const s = Math.floor((D - Date.now()) / 1000); if (s <= 0) { $('cd').textContent = 'Вече е в магазина'; return; } const f = n => String(n).padStart(2, '0'); $('cd').textContent = `Остават ${Math.floor(s / 86400)} дни ${f(Math.floor(s / 3600) % 24)}:${f(Math.floor(s / 60) % 60)}:${f(s % 60)}`; }; cd(); setInterval(cd, 1000);
  const LK = [['shelf', 64.2, 28.5], ['heater', 39.2, 52.4], ['battery', 41.7, 79], ['discs', 71.2, 72.6]];
  $('scene').insertAdjacentHTML('beforeend', LK.map(([k, x, y], j) => `<button class="dot" data-j="${j}" style="left:${x}%;top:${y}%" aria-label="${get(k)?.n || ''}"></button>`).join(''));
  // цените идват от панела, затова се смятат наново при всяко отваряне
  let lj = 0; const lk = j => { lj = j; $('li').src = `img/${LK[j][0]}.webp`; document.querySelectorAll('#scene .dot,#ls button').forEach(b => b.setAttribute('aria-pressed', b.dataset.j == j)); };
  lookDraw = () => { const L = LK.map(([k]) => get(k) || BASE.find(q => q.id == k)); $('ls').innerHTML = L.map((p, j) => `<li><button data-j="${j}"><span>${esc(p.n)}</span><span>${eur(p.p)}</span></button></li>`).join(''); $('lall').textContent = `Добави четирите за ${eur(L.reduce((a, p) => a + p.p, 0))}`; lk(lj); };
  for (const id of ['scene', 'ls']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) lk(+b.dataset.j); });
  $('lall').onclick = () => { const r = LK.map(([k]) => add(k, 1, true)); toast(r.every(Boolean) ? 'Четирите са в количката' : 'Добавихме това, което го има'); };
  $('fb').innerHTML = [['bike', 'Подаръци за децата'], ['speaker', 'Тонколони'], ['heater', 'Печка с дистанционно'], ['battery', 'Акумулатори']].map(([k, t]) => `<a href="https://www.facebook.com/profile.php?id=100072416092146" target="_blank" rel="noopener"><img src="img/s_${k}.webp" alt="" loading="lazy"><span>${t}</span></a>`).join('');
  $('nl').onsubmit = e => { e.preventDefault(); $('nm').textContent = 'Записан сте само в пробата. Истински имейл няма да дойде.'; $('em').value = ''; };
}
/* ---------- картички ---------- */
const TABS = [['all', 'Всички'], ...Object.entries(GROUPS).map(([k, v]) => [k, { car: 'Кола и зима', work: 'Работа', tech: 'Техника', home: 'Дом и деца' }[k]])]; let tab = 'all', query = '';
const badge = p => p.soon ? 'От 12 януари' : out(p) ? 'Изчерпан' : p.o ? '−' + eur(p.o - p.p) : p.add ? 'Ново' : p.qty == 1 ? 'Последна бройка' : '';
const card = (p, note) => `<article class="it${out(p) ? ' off' : ''}${p.ph ? ' own' : ''}" data-id="${esc(p.id)}">${badge(p) ? `<span class="bd">${badge(p)}</span>` : ''}<button class="ic sv" aria-pressed="${S.saved.includes(p.id)}" aria-label="Запази ${esc(p.n)}">${ico('k')}</button><a class="ph" href="#p-${esc(p.id)}" aria-label="Виж ${esc(p.n)}"><img src="${pic(p)}" alt="" loading="lazy"></a>${p.soon || out(p) ? '' : `<button class="ic ad" aria-label="Добави ${esc(p.n)} в количката">${PLUS}</button>`}${esc(p.n)}<br>${p.o ? `<s>${eur(p.o)}</s>` : ''}<b>${eur(p.p)}</b>${note ? `<br><span class="mut nt">${esc(note)}</span>` : ''}</article>`;
$('tabs').innerHTML = TABS.map(t => `<button class="pill" data-t="${t[0]}">${t[1]}</button>`).join('');
function homeGrid() {
  lookDraw();
  $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t == tab));
  const L = SHOP().filter(p => !p.x && (tab == 'all' || p.g == tab)).slice(0, 11);
  fill($('grid'), L.map(p => card(p)).join('') + (tab == 'all' ? '<div class="it ask"><a class="ph" href="#tarsene">Не намирате продукта?</a>Напишете името му<br><b>Търсене</b></div>' : ''));
  $('cold').innerHTML = ['heater', 'battery', 'fluid', 'shelf', 'discs'].map(get).filter(p => p && live(p)).map(p => card(p)).join('');
  $('soon').innerHTML = ['mower', 'tv', 'scooter'].map(get).filter(p => p && live(p)).map(p => card(p)).join('') + '<div class="it ask"><button class="ph" data-nl="1">Да ви пишем, щом дойдат?</button>Оставете имейл<br><b>Запиши ме</b></div>';
}
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; homeGrid(); } };

// un: какво да се върне. Тогава съобщението стои 6 секунди с бутон „Върни“
let tm; function toast(t, un) { const e = $('toast'), off = () => e.classList.remove('on'); (document.querySelector('dialog[open]') || document.body).append(e); e.textContent = t; if (un) { const b = document.createElement('button'); b.textContent = 'Върни'; b.onclick = () => { off(); un(); }; e.append(b); } e.classList.toggle('act', !!un); e.classList.add('on'); clearTimeout(tm); tm = setTimeout(off, un ? 6000 : 2200); }
function add(id, n = 1, quiet) { const p = get(id); if (!p || p.soon) return false; const have = S.cart[id] || 0; if (have + n > p.qty) { if (!quiet) toast(p.qty ? `Има само ${br(p.qty)}` : 'Тази стока е изчерпана'); return false; } S.cart[id] = have + n; save(); count(); if (!quiet) toast('Добавено в количката'); return true; }
const bagL = () => Object.entries(S.cart).map(([id, n]) => [get(id), n]).filter(([p]) => p);
function count() { const L = bagL(), n = L.reduce((a, [, n]) => a + n, 0) || ''; for (const i of ['n', 'n2']) if ($(i).textContent != n) { const old = $(i).textContent; $(i).textContent = n; if (old && n || n && $(i).offsetWidth) mv($(i), [{ scale: .5 }, { scale: 1 }], { duration: 240, easing: SPR }); } }

/* ---------- количка ---------- */
// Махнатата стока оставя на мястото си ред с „Върни“ за 6 секунди. gone: [{ id, n, i }], i е мястото ѝ в списъка
let gone1 = []; const forget = () => { gone1.forEach(g => clearTimeout(g.t)); gone1 = []; };
const node = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild; };
const cRow = (p, n) => node(`<div class="cr" data-id="${esc(p.id)}"><img src="${pic(p)}" alt=""><div>${esc(p.n)}<br><b class="cs1">${eur(p.p * n)}</b></div><div class="q"><button data-c="${esc(p.id)}" data-d="-1" aria-label="По-малко">−</button><b class="qn">${n}</b><button data-c="${esc(p.id)}" data-d="1" aria-label="Повече">+</button></div></div>`);
const gRow = p => node(`<div class="gh" data-id="${esc(p.id)}"><span>Махнахте ${esc(p.n)}</span><button data-un="${esc(p.id)}">Върни</button></div>`);
function bagRows() { const A = bagL().map(([p, n]) => ({ p, n })); gone1.sort((a, b) => a.i - b.i).forEach(g => A.splice(Math.min(g.i, A.length), 0, { p: get(g.id), g })); return A; }
function bagV() {
  const L = bagL(), A = bagRows(), box = $('cl'), had = new Map([...box.children].filter(e => e.dataset.id).map(e => [e.dataset.id, e]));
  if (!A.length) box.innerHTML = '<p class="mut" style="padding:24px 0">Количката е празна. Добавете продукт с бутона +.</p>'; else if (!had.size) box.innerHTML = '';
  A.forEach(({ p, n, g }) => { const e = had.get(p.id); had.delete(p.id); if (!e) box.append(g ? gRow(p) : cRow(p, n)); else if (!g == e.matches('.gh')) { const f = e.contains(document.activeElement), x = g ? gRow(p) : cRow(p, n); swapRow(e, x); if (f) x.querySelector('button:last-child').focus({ preventScroll: true }); } else if (!g) { roll(e.querySelector('.cs1'), eur(p.p * n)); roll(e.querySelector('.qn'), String(n)); } });
  had.forEach(e => dropRow(e)); roll($('cp'), L.length ? `Към плащане, ${eur(L.reduce((a, [p, n]) => a + p.p * n, 0))}` : 'Изберете стока'); count();
}
function cartOpen() { if (!$('cart').open) { forget(); $('cl').innerHTML = ''; } bagV(); if (!$('cart').open) $('cart').showModal(); }
$('bag').onclick = cartOpen; $('cx').onclick = () => $('cart').close();
$('cart').onclick = e => {
  if (e.target == $('cart')) return $('cart').close(); const b = e.target.closest('[data-c],[data-un]'); if (!b) return;
  if (b.dataset.un) { const id = b.dataset.un, g = gone1.find(x => x.id == id); if (!g) return; const N = {}; bagRows().forEach(r => { if (!r.g) N[r.p.id] = r.n; else if (r.g == g) N[id] = g.n; }); clearTimeout(g.t); gone1 = gone1.filter(x => x != g); S.cart = N; save(); return bagV(); }
  const id = b.dataset.c, d = +b.dataset.d, n = (S.cart[id] || 0) + d; if (d > 0 && n > get(id).qty) return toast(`Има само ${br(get(id).qty)}`);
  if (n > 0) S.cart[id] = n; else { const g = { id, n: n - d, i: bagRows().findIndex(r => r.p.id == id) }; delete S.cart[id]; gone1.push(g); g.t = setTimeout(() => { gone1 = gone1.filter(x => x != g); gone1.forEach(x => { if (x.i > g.i) x.i--; }); bagV(); }, 6000); }
  save(); bagV();
};
$('cp').onclick = () => { $('cart').close(); bagL().length ? go('plashtane') : menuOpen(); };
$('cart').addEventListener('close', () => { forget(); if (location.hash == '#kolichka') go('home'); });

/* ---------- бърза покупка ---------- */
$('ship').innerHTML = SHIP.map((s, i) => `<label><span><input type="radio" name="s" id="s${i}" value="${i}" ${i ? '' : 'checked'}>${s[0]}</span><span class="mut">${s[1] ? eur(s[1]) : 'Безплатно'}</span></label>`).join('');
$('pays').innerHTML = PO.map(i => `<label><span><input type="radio" name="y" id="y${i}" value="${i}" ${i ? '' : 'checked'}>${PAYS[i]}</span>${i == 3 ? '<span class="mut">с iPhone</span>' : ''}</label>`).join('');
let quick = null; const val = n => +document.querySelector(`[name=${n}]:checked`).value;
const payText = (y, t, s) => y == 2 ? `Поръчай и плати ${t} ${s == 3 ? 'в магазина' : 'при получаване'}` : y == 1 ? `Поръчай и плати ${t} с карта` : `Поръчай и плати ${t} с ${PAYS[y]}`;
// Apple Pay на лаптоп: код, който се сканира с телефона
function scan(t, ok) { const q = qrcode(0, 'M'); q.addData('PREMIUM FLEX PROBA'); q.make(); $('sqr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('sct').textContent = t; $('sco').onclick = () => { $('scan').close(); ok(); }; $('scan').showModal(); }
$('scx').onclick = $('scb').onclick = () => $('scan').close(); $('scan').onclick = e => { if (e.target == $('scan')) $('scan').close(); };
const lastT = y => 'Последна бройка. Потвърждаваме до 1 час' + (y == 2 ? '.' : ', дотогава парите са само запазени.'), pickT = `Ще ви се обадим, щом е готова. Пазим я ${KEEP} дни.`;
function sum() { const y = val('y'), s = val('s'); $('y2').nextSibling.textContent = payN(2, s); roll($('pb'), payText(y, eur(quick.p + SHIP[s][1]), s)); $('msg').textContent = [quick.qty == 1 ? lastT(y) : '', s == 3 ? pickT : ''].filter(Boolean).join(' '); }
function buy(id) { quick = get(id); if (!quick || out(quick) || quick.soon) return go('p-' + id); $('di').src = pic(quick); $('dn').textContent = quick.n; $('dp').textContent = eur(quick.p); sum(); $('dlg').showModal(); }
$('dlg').addEventListener('change', sum); $('dx').onclick = () => $('dlg').close(); $('dlg').onclick = e => { if (e.target == $('dlg')) $('dlg').close(); };
$('pb').onclick = () => { const s = val('s'), y = val('y'), end = () => { const no = place({ it: [[quick.id, 1, quick.p]], name: 'Мария Иванова', tel: '0888 000 002', ship: s, addr: s == 3 ? '' : 'Примерен адрес от ' + (byPhone(y) ? PAYS[y] : 'клиента'), pay: y }); $('dlg').close(); go('poruchka-' + no); }; y == 3 ? scan(eur(quick.p + SHIP[s][1]), end) : end(); };

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.to) return go(b.dataset.to);
  if (b.dataset.row) { const r = $('cold'); r.scrollBy({ left: b.dataset.row * (r.firstElementChild.offsetWidth + 18), behavior: calm ? 'auto' : 'smooth' }); return; }
  if (b.dataset.nl) { $('em').focus(); return; }
  const it = b.closest('.it[data-id]'); if (!it) return; const id = it.dataset.id;
  if (b.classList.contains('sv')) { const on = S.saved.includes(id), at = S.saved.indexOf(id); S.saved = on ? S.saved.filter(x => x != id) : [...S.saved, id]; save(); document.querySelectorAll(`.it[data-id="${CSS.escape(id)}"] .sv`).forEach(x => x.setAttribute('aria-pressed', !on)); mv(b.firstElementChild, [{ scale: .7 }, { scale: 1 }], { duration: 240, easing: SPR }); const here1 = location.hash == '#zapazeni'; if (here1) savedDraw(); if (!on) toast('Запазено'); else if (here1) toast('Премахнато', () => { if (!S.saved.includes(id)) S.saved.splice(at, 0, id); save(); location.hash == '#zapazeni' ? savedDraw() : show(1); }); else toast('Премахнато'); }
  else if (b.classList.contains('ad') && add(id)) okMark(b);
});
const NW = ['Доставка до автомат, офис или адрес', 'Плащане с Apple Pay и Google Pay', 'Наложен платеж', 'Вземане от магазина в гр. Завет', 'Нова доставка на 12 януари'];
$('news').innerHTML = [0, 1].map(r => `<div ${r ? 'aria-hidden="true"' : ''}>${NW.concat(NW).map(x => `<span>${x}</span>`).join('')}</div>`).join('');
let barSmall = false; function bar() { $('bar').classList.toggle('small', barSmall && !$('hm').hidden); }
