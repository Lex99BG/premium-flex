// Страниците за клиента. Всяка връща { t: заглавие, h: съдържание, on: какво да оживее }
const V = {};
const back = (href, t) => `<a class="bk" href="#${href}">${ico('l')}${t}</a>`;
const fld = (id, label, o = {}) => `<label class="fl" for="${id}">${label}<input id="${id}" name="${id}" type="${o.type || 'text'}" ${o.im ? `inputmode="${o.im}"` : ''} autocomplete="off" ${o.req === 0 ? '' : 'required'} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} value="${esc(o.v ?? '')}" maxlength="${o.max || 90}"></label>`;
const empty = (h, t, to, b) => `<div class="empty"><div class="dsk"><img src="img/fluid.webp" alt=""></div><h1>${h}</h1><p class="mut">${t}</p><a class="pill dark" href="#${to}">${b}</a></div>`;

/* ---------- продукт ---------- */
V.p = id => {
  const p = get(id); if (!p) return V['404']();
  if (arch(id) || out(p)) return V.gone(p);
  const sc = scene(p), pics = [pic(p), ...sc], last = p.qty == 1;
  return { t: p.n, h: `${back('kat-' + CID[p.c] + (/^d-/.test(p.id) ? '-150' : ''), esc(p.c))}<div class="prod"><div class="gal"><div class="gw"><div class="gk" id="gm">${pics.map((x, i) => `<div class="gm${(p.ph ? p.cut.includes(i) : i == 0) ? ' dsk' : ''}"><img src="${x}" alt="${i ? '' : esc(p.n)}"></div>`).join('')}</div></div>${pics.length > 1 ? `<div class="gt">${pics.map((x, i) => `<button data-g="${i}" aria-pressed="${!i}" aria-label="Снимка ${i + 1}"><img src="${x}" alt=""></button>`).join('')}</div>` : ''}</div>
<div class="pi"><p class="mut">${esc(p.c)}</p><h1>${esc(p.n)}</h1><p class="pr1">${p.o ? `<s>${eur(p.o)}</s>` : ''}${eur(p.p)}</p>
${p.soon ? `<p class="note">Идва на 12 януари. Оставете имейл и ще ви пишем.</p>${wait(id)}` : `<p class="stk">${ico('c')}${last ? 'Последна бройка. Потвърждаваме до 1 час.' : p.qty < 4 ? `Остават ${p.qty}` : 'В наличност в Завет'}</p>
<div class="buy"><button class="pill dark" id="b1">Добави в количката</button><button class="pill gold" id="b2">Купи бързо${SCAN ? '' : ' с ' + WAL}</button></div><a class="ln" href="#obadi-se-${esc(id)}">${ico('f')}Поръчай само с телефон</a>`}
<p class="ds">${esc(p.d)}</p><dl class="spc">${(p.sp || []).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
<details><summary>Доставка и връщане</summary><p>До автомат от ${eur(SHIP[0][1])}, до адрес ${eur(SHIP[2][1])}. Вземане от магазина в Завет е безплатно. Имате 14 дни да върнете стоката.</p></details>
<details><summary>Производител и безопасност</summary><p>${esc(p.mk || 'Тук стоят името, адресът и имейлът на производителя. Задължителни са за всяка стока, продавана онлайн в ЕС.')}</p></details></div></div>
${more('Може да ви свърши работа', similar(p))}`,
    on() {
      const show1 = i => { $('gm').style.transform = `translateX(${-100 * i}%)`; [...$('gm').children].forEach((e, k) => e.toggleAttribute('inert', k != i)); document.querySelectorAll('.gt button').forEach((b, k) => b.setAttribute('aria-pressed', k == i)); }; show1(0);
      document.querySelectorAll('.gt button').forEach(b => b.onclick = () => show1(+b.dataset.g));
      if ($('b1')) { $('b1').onclick = () => add(id); $('b2').onclick = () => buy(id); } waitOn(id);
    } };
};
const more = (h, L) => L.length ? `<section class="sec2"><h2>${h}</h2><div class="grid">${L.map(p => card(p)).join('')}</div></section>` : '';
const wait = id => `<form class="mail" id="wf"><input type="email" id="we" required placeholder="Вашият имейл" aria-label="Имейл"><button class="pill dark">Пишете ми</button></form><p class="mut sm" id="wm" aria-live="polite"></p>`;
function waitOn(id) { if ($('wf')) $('wf').onsubmit = e => { e.preventDefault(); S.waits.push({ id, em: $('we').value, t: Date.now() }); save(); $('wf').hidden = true; $('wm').textContent = 'Готово. Ще ви пишем веднага, щом дойде.'; }; }
// изчерпана: първо подобните, които ги има
V.gone = p => { const L = similar(p, 3, 1); return { t: p.n, h: `${back('kat-' + CID[p.c] + (/^d-/.test(p.id) ? '-150' : ''), esc(p.c))}<div class="gn"><div class="gm dsk off"><img src="${pic(p)}" alt=""></div><div><h1>${esc(p.n)}</h1><p class="lead">${p.re && !arch(p.id) ? 'Изчерпана е, но ще я заредим пак.' : 'Продаде се и няма да я зареждаме. Вижте какво имаме подобно.'}</p>${p.re && !arch(p.id) ? wait(p.id) : ''}</div></div>
${L.length ? `<section class="sec2"><h2>Тези ги има сега</h2><div class="sim">${L.map(q => `<article class="sm1 it" data-id="${esc(q.id)}"><a class="smi" href="#p-${esc(q.id)}"><img src="${pic(q)}" alt=""></a><div><a href="#p-${esc(q.id)}"><b>${esc(q.n)}</b></a><p class="mut">${esc(why(p, q))}</p><p class="big">${eur(q.p)}</p></div><button class="pill dark ad2" data-add="${esc(q.id)}">Добави</button></article>`).join('')}</div></section>` : ''}`,
  on() { waitOn(p.id); document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => add(b.dataset.add)); } }; };

/* ---------- меню: само води към категориите ---------- */
const inCat = c => SHOP().filter(p => p.c == c), catOf = h => Object.keys(CID).find(c => CID[c] == h);
const cats = () => [...P7.map(p => p.c), ...Object.keys(CID)].filter((c, i, A) => A.indexOf(c) == i && inCat(c).length);
function menuOpen() {
  const at = location.hash.slice(1), cur = h => h == at ? 'aria-current="page"' : ''; document.querySelectorAll('dialog[open]').forEach(d => d.close());
  $('ml').innerHTML = `<div class="mbig">${cats().map(c => `<a href="#kat-${CID[c]}" ${cur('kat-' + CID[c])}><span>${c}</span><i>${inCat(c).length}</i></a>`).join('')}</div><div class="msm">${[['home', 'Начало'], ['zapazeni', 'Запазени'], ['obadi-se', 'Обадете ми се'], ['dostavka', 'Доставка и плащане'], ['vrashtane', 'Връщане и отказ'], ['kontakti', 'Контакти']].map(([h, t]) => `<a href="#${h}" ${cur(h)}>${t}</a>`).join('')}</div>`;
  $('mnu').showModal(); $('mnu').focus(); $('mnu').scrollTop = 0;
}
$('mb').onclick = menuOpen; $('mx').onclick = () => $('mnu').close(); $('ms').onclick = () => { $('mnu').close(); searchOpen(); };
$('mnu').onclick = e => { if (e.target == $('mnu') || e.target.closest('a')) $('mnu').close(); };
$('mnu').addEventListener('close', () => { if (location.hash == '#menu') go('home'); });

/* ---------- страница на категория ---------- */
const KS = {}, STEP = 24, CENI = [['', 'Всяка цена'], ['0-50', 'До 50 €'], ['50-100', '50 до 100 €'], ['100-9999', 'Над 100 €']];
V.kat = h => {
  const big = /-150$/.test(h || ''), c = catOf((h || '').replace('-150', '')); if (!c) return V['404']();
  const st = KS[h] ||= { v: '', ce: '', only: false, so: 'new', q: '', n: STEP, y: 0 }, A = () => big ? demo150().map(p => get(p.id)) : inCat(c), kinds = [...new Set(A().map(vid))];
  return { t: c, h: `${back('menu', 'Всички категории')}<div class="ph1"><h1>${c}</h1>${big ? '<p class="note">Пример със 150 стоки. Имената и цените са измислени, снимките се повтарят.</p>' : ''}</div>
${kinds.length > 1 ? `<div class="tabs kv" id="kv">${['', ...kinds].map(v => `<button class="pill" data-v="${esc(v)}">${esc(v) || 'Всички'}</button>`).join('')}</div>` : ''}
<div class="flt" ${A().length > 4 ? '' : 'hidden'}>${A().length > 8 ? `<input id="kq" class="srch" type="search" placeholder="Търсете в „${c}“" aria-label="Търсене в категорията" value="${esc(st.q)}">` : ''}<div class="acts"><label class="sw"><input type="checkbox" id="ko1" role="switch" ${st.only ? 'checked' : ''}><span>Само налични</span></label><select id="kc" aria-label="Цена">${CENI.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><select id="ks" aria-label="Подреди"><option value="new">Най-нови</option><option value="lo">Най-евтини</option><option value="hi">Най-скъпи</option></select></div></div>
<p class="mut kn" id="kn" aria-live="polite"></p><div class="grid" id="kg"></div><div class="km" id="km"></div>
<section class="sec2"><h2>Други категории</h2><div class="chips">${cats().filter(x => x != c).map(x => `<a class="pill" href="#kat-${CID[x]}">${x}</a>`).join('')}</div></section>${c == 'За колата' && !big ? `<a class="peek" href="#kat-kola-150">Виж как изглежда със 150 стоки ${ico('r')}</a>` : ''}`,
    keep: st, on() {
      const draw = () => {
        const [lo, hi] = st.ce ? st.ce.split('-').map(Number) : [0, 1e9], q = st.q.toLowerCase().trim();
        const L = A().filter(p => (!st.v || vid(p) == st.v) && p.p >= lo && p.p <= hi && (!st.only || !out(p) && !p.soon) && (!q || q.split(/\s+/).every(w => p.n.toLowerCase().includes(w))));
        L.sort((a, b) => out(a) - out(b) || (st.so == 'lo' ? a.p - b.p : st.so == 'hi' ? b.p - a.p : 0));
        $('page').querySelectorAll('#kv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v == st.v));
        $('kn').textContent = L.length == 1 ? '1 стока' : L.length + ' стоки'; fill($('kg'), L.slice(0, st.n).map(p => card(p)).join('') || '<p class="none">Няма такава стока. Махнете някой филтър.</p>');
        $('km').innerHTML = L.length > st.n ? `<p class="mut">Виждате ${st.n} от ${L.length}</p><div class="bar1"><i style="width:${st.n / L.length * 100}%"></i></div><button class="pill dark">Покажи още ${Math.min(STEP, L.length - st.n)}</button>` : '';
        if ($('km').lastChild) $('km').querySelector('button').onclick = () => { st.n += STEP; draw(); };
      }, re = f => { f(); st.n = STEP; draw(); };
      $('kc').value = st.ce; $('ks').value = st.so; $('kc').onchange = e => re(() => st.ce = e.target.value); $('ks').onchange = e => re(() => st.so = e.target.value); $('ko1').onchange = e => re(() => st.only = e.target.checked);
      if ($('kq')) $('kq').oninput = e => re(() => st.q = e.target.value); if ($('kv')) $('kv').onclick = e => { const b = e.target.closest('button'); if (b) re(() => st.v = b.dataset.v); }; draw();
    } };
};

/* ---------- търсене: отваря се върху страницата, на която е човекът ---------- */
const EX = ['печка', 'акумулатор', 'колонка', 'стелаж'];
const srow = p => `<div class="rw1"><a class="sri" href="#p-${esc(p.id)}" tabindex="-1" aria-hidden="true"><img src="${pic(p)}" alt="" class="${out(p) ? 'gr' : ''}"></a><a class="srn" href="#p-${esc(p.id)}"><b>${esc(p.n)}</b><span class="mut">${p.soon ? 'Идва на 12 януари' : out(p) ? 'Изчерпан, вижте подобни' : p.qty == 1 ? 'Последна бройка' : p.c}</span></a><span class="rt">${p.o ? `<s class="mut">${eur(p.o)}</s> ` : ''}${eur(p.p)}</span>${p.soon || out(p) ? '<span></span>' : `<button class="ic" data-sa="${esc(p.id)}" aria-label="Добави ${esc(p.n)} в количката">${PLUS}</button>`}</div>`;
const has = (t, q) => (t || '').toLowerCase().includes(q);
const found = q => { const A = SHOP(), L = A.filter(p => has(p.n, q) || has(p.c, q)); return (L.length ? L : A.filter(p => has(p.d, q))).sort((a, b) => out(a) - out(b) || has(b.n, q) - has(a.n, q)); };
function sdraw() {
  query = $('sq').value.trim(); const q = query.toLowerCase(), L = q ? found(q) : [];
  $('sr').innerHTML = !q ? `<div class="chips">${EX.map(x => `<button class="pill" data-q="${x}">${x}</button>`).join('')}</div>`
    : L.length ? `<p class="mut sm">${L.length == 1 ? '1 резултат' : L.length + ' резултата'}</p>${L.map(p => srow(p)).join('')}`
    : `<h2>Нямаме „${esc(query)}“</h2><p class="mut">Оставете телефон и ще ви се обадим, ако го намерим.</p><a class="pill dark" href="#obadi-se">Обадете ми се</a>`;
}
// какво търсят хората, а го няма: Али го вижда в отчета
function smiss() { const q = query.toLowerCase(); if (q.length > 2 && !found(q).length) { S.miss[q] = (S.miss[q] || 0) + 1; save(); } query = ''; }
function searchOpen(q = '') { $('sq').value = q; sdraw(); if (!$('srch').open) $('srch').showModal(); $('sq').focus(); }
$('sq').oninput = sdraw; $('sf').onsubmit = e => { e.preventDefault(); $('sq').blur(); };
$('sx').onclick = () => $('srch').close(); $('srch').addEventListener('close', () => { smiss(); if (location.hash == '#tarsene') go('home'); });
$('srch').onclick = e => { if (e.target == $('srch')) return $('srch').close(); const b = e.target.closest('button,a'); if (!b) return; if (b.dataset.q) { $('sq').value = b.dataset.q; sdraw(); $('sq').focus(); } else if (b.dataset.sa) { if (add(b.dataset.sa)) okMark(b); } else if (b.matches('a')) $('srch').close(); };
// връзките към търсенето и количката не сменят страницата
document.addEventListener('click', e => { const a = e.target.closest('a[href="#tarsene"],a[href="#kolichka"],a[href="#menu"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'); h == '#tarsene' ? searchOpen() : h == '#kolichka' ? cartOpen() : menuOpen(); });

const savedDraw = () => { const L = S.saved.map(get).filter(Boolean), g = $('page').querySelector('.grid'); L.length && g ? fill(g, L.map(p => card(p)).join('')) : show(1); };
V.zapazeni = () => { const L = S.saved.map(get).filter(Boolean); return { t: 'Запазени', h: L.length ? `<div class="ph1"><h1>Запазени</h1></div><div class="grid">${L.map(p => card(p)).join('')}</div>` : empty('Още нямате запазени', 'Докоснете лентичката на някоя стока и ще я намерите тук.', 'menu', 'Изберете стока') }; };

/* ---------- плащане ---------- */
V.plashtane = () => {
  const L = bagL(); if (!L.length) return { t: 'Плащане', h: empty('Количката е празна', 'Добавете нещо и се върнете тук.', 'menu', 'Изберете стока') };
  const last = L.some(([p, n]) => p.qty - n <= 0);
  return { t: 'Плащане', h: `<h1 class="ph1">Плащане</h1><form class="chk" id="cf"><div><div class="wals"><button type="button" class="pill wal" data-w="0">${WAL}</button>${SCAN ? '<button type="button" class="pill wal" data-w="3">Apple Pay</button>' : ''}</div><p class="or"><span>или попълнете</span></p>
<section class="cd"><h2>Вие</h2><div class="f2">${fld('cn1', 'Име и фамилия', { ph: 'Мария Иванова' })}${fld('ct1', 'Телефон', { type: 'tel', ph: '0888 000 002' })}</div><button type="button" class="ln" id="cx1">Попълни с примерни данни</button></section>
<section class="cd"><h2>Доставка</h2><div class="opt" id="cs">${SHIP.map((s, i) => `<label><span><input type="radio" name="cs" value="${i}" ${i ? '' : 'checked'}>${s[0]}</span><span class="mut">${s[1] ? eur(s[1]) : 'Безплатно'}</span></label>`).join('')}</div><div id="ca"></div></section>
<section class="cd"><h2>Плащане</h2><div class="opt" id="cy">${PO.map(i => `<label><span><input type="radio" name="cy" value="${i}" ${i == 1 ? 'checked' : ''}>${PAYS[i]}</span>${i == 3 ? '<span class="mut">с iPhone</span>' : ''}</label>`).join('')}</div><p class="mut sm" id="cym"></p></section></div>
<aside class="cd sumy"><h2>Поръчката</h2>${L.map(([p, n]) => `<div class="cr"><img src="${pic(p)}" alt=""><div>${esc(p.n)}<br><span class="mut">${br(n)}</span></div><b>${eur(p.p * n)}</b></div>`).join('')}<div class="line"><span>Доставка</span><span id="cd1"></span></div><div class="line tot"><b>Общо</b><b id="cd2"></b></div>${last ? '<p class="note" id="clast"></p>' : ''}<button class="pill dark pay" id="cb"></button><p class="mut sm">С поръчката приемате <a href="#usloviya">общите условия</a>. Това е проба, нищо не се плаща.</p></aside></form>`,
    on() {
      const v = n => +document.querySelector(`#page [name=${n}]:checked`).value, base = L.reduce((a, [p, n]) => a + p.p * n, 0), up = () => { const s = v('cs'), y = v('cy'); $('cd1').textContent = SHIP[s][1] ? eur(SHIP[s][1]) : 'Безплатно'; roll($('cd2'), eur(base + SHIP[s][1])); roll($('cb'), payText(y, eur(base + SHIP[s][1]), s)); if ($('clast')) $('clast').textContent = lastT(y); document.querySelector('#cy [value="2"]').nextSibling.textContent = payN(2, s); $('cym').textContent = y == 2 && s == 3 ? 'Плащате, като дойдете, в брой или с карта.' : ['Едно докосване. Името и адресът идват сами.', 'Данните на картата се пишат в защитената страница на банката, не при нас.', 'Плащате на куриера, когато вземете пратката.', 'Излиза код. Сканирате го с iPhone и плащате от телефона.'][y]; };
      const ad = () => { const s = v('cs'), old = $('ca1')?.value; $('ca').innerHTML = SHIP[s][2] ? fld('ca1', SHIP[s][2], { ph: ['Разград център', 'Исперих', 'ул. Примерна 5, Шумен'][s], v: old }) : `<p class="mut sm">${pickT}</p>`; };
      const send = (n, t, a, y) => { const no = place({ it: L.map(([p, q]) => [p.id, q, p.p]), name: n, tel: t, ship: v('cs'), addr: a, pay: y }); S.cart = {}; save(); count(); go('poruchka-' + no); };
      $('cs').onchange = () => { ad(); up(); }; $('cy').onchange = up; ad(); up();
      $('cx1').onclick = () => { $('cn1').value = 'Мария Иванова'; $('ct1').value = '0888 000 002'; if ($('ca1')) $('ca1').value = $('ca1').placeholder; };
      const pay = (y, f) => y == 3 ? scan(eur(base + SHIP[v('cs')][1]), f) : f();
      document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const y = +b.dataset.w; pay(y, () => send('Мария Иванова', '0888 000 002', SHIP[v('cs')][2] ? 'Адрес от ' + PAYS[y] : '', y)); });
      $('cf').onsubmit = e => { e.preventDefault(); const y = v('cy'); pay(y, () => send($('cn1').value, $('ct1').value, $('ca1')?.value || '', y)); };
    } };
};
V.poruchka = no => {
  const o = ord(no); if (!o) return { t: 'Поръчка', h: empty('Няма такава поръчка', 'Проверете номера в имейла, който ви пратихме.', 'menu', 'Изберете стока') };
  const f = ['wait', 'new', 'sent', 'done'], at = o.st == 'hold' ? 1 : f.indexOf(o.st) + 1, at3 = here(o), un = o.pay == 2, names = at3 ? ['Получихме поръчката', 'Потвърдена', 'Готова за вземане', 'Взета'] : ['Получихме поръчката', 'Потвърдена', 'Пратена', 'Доставена'];
  const head = { wait: ['Получихме поръчката ви', 'Това е последната бройка. Проверяваме я на рафта и ви пишем до 1 час.' + (un ? '' : ' Дотогава парите са само запазени.')], new: ['Благодарим ви!', o.sw ? o.sw : at3 ? `${pickT}${un ? ' Плащате в магазина.' : ''}` : 'Приготвяме пратката. Ще получите съобщение, щом тръгне.'], sent: at3 ? ['Готова е, елате да я вземете', `Чака ви в магазина в Завет. Пазим я ${KEEP} дни. ${un ? 'Плащате на място, в брой или с карта.' : 'Вече е платена.'}`] : ['Пътува към вас', 'Очаквайте съобщение от куриера.'], done: [at3 ? 'Взета' : 'Доставена', 'Имате 14 дни да върнете стоката, ако не ви харесва.'], hold: ['Чака новата доставка', 'Ще ви пишем, щом дойде. Може да се откажете по всяко време.'], back: [un ? 'Стоката вече я няма' : 'Парите са върнати', `Стоката се продаде в магазина минути преди вас. Съжаляваме. ${un ? 'Нищо не сте платили.' : 'Връщаме цялата сума.'}`], free: ['Поръчката е отказана', `Срокът за вземане мина и върнахме стоката в магазина.${un ? '' : ' Връщаме ви парите.'} Може да поръчате пак.`] }[o.st], off = ['back', 'free'].includes(o.st);
  return { t: 'Поръчка ' + o.no, h: `<div class="nar"><p class="mut">Поръчка № ${o.no}</p><h1>${head[0]}</h1><p class="lead">${esc(head[1])}</p>${off ? '' : `<ol class="stp">${names.map((x, i) => `<li class="${i < at ? 'ok' : i == at ? 'now' : ''}"><i>${i < at ? ico('c') : ''}</i>${x}</li>`).join('')}</ol>`}
<section class="cd">${o.it.map(([id, n, p]) => { const q = get(id); return `<div class="cr">${q ? `<img src="${pic(q)}" alt="">` : '<span></span>'}<div>${esc(q?.n || 'Стока')}<br><span class="mut">${br(n)}</span></div><b>${eur(p * n)}</b></div>`; }).join('')}<div class="line"><span>${SHIP[o.ship][0]}${o.addr ? ': ' + esc(o.addr) : ''}</span><span>${SHIP[o.ship][1] ? eur(SHIP[o.ship][1]) : 'Безплатно'}</span></div><div class="line tot"><b>${payN(o.pay, o.ship)}</b><b>${eur(otot(o))}</b></div></section>
<div class="acts wr"><a class="pill dark" href="#home">Към началото</a>${off ? '' : `<a class="pill go2" href="#vrashtane-${o.no}">Искам да се откажа</a>`}</div><a class="peek" href="#ali-poruchka-${o.no}">Виж същата поръчка при Али ${ico('r')}</a></div>` };
};

/* ---------- обадете ми се ---------- */
V['obadi-se'] = id => { const p = id && get(id); return { t: 'Обадете ми се', h: `<div class="nar call"><h1>Оставете телефон, ние ще се обадим</h1><p class="lead">Без регистрация и без карта. Уточняваме всичко по телефона.</p>${p ? `<div class="cd cr"><img src="${pic(p)}" alt=""><div>${esc(p.n)}<br><b>${eur(p.p)}</b></div><span></span></div>` : ''}<form id="of" class="cd">${fld('on1', 'Как се казвате?', { ph: 'Мехмед' })}${fld('ot1', 'Телефон', { type: 'tel', ph: '0888 000 001' })}<button class="pill dark pay">Обадете ми се</button></form><p class="mut sm">Използваме номера само за тази поръчка.</p></div>`,
  on() { $('of').onsubmit = e => { e.preventDefault(); S.calls.unshift({ id: Date.now(), n: $('on1').value, tel: $('ot1').value, id0: p?.id, t: Date.now() }); save(); $('page').innerHTML = `<div class="nar">${empty('Записахме ви', `${esc($('on1').value)}, ще се обадим на ${esc($('ot1').value)} в работно време.`, 'menu', 'Изберете стока')}<a class="peek" href="#ali-klienti">Виж го при Али ${ico('r')}</a></div>`; scrollTo(0, 0); }; } }; };

/* ---------- информация ---------- */
V.dostavka = () => ({ t: 'Доставка и плащане', h: `<div class="nar"><h1>Доставка и плащане</h1><section class="cd"><h2>Доставка</h2>${SHIP.map(s => `<div class="line rw"><span>${s[0]}</span><b>${s[1] ? eur(s[1]) : 'Безплатно'}</b></div>`).join('')}<p class="mut sm">Цените са примерни. Точните идват от куриера, с когото работите.</p></section><section class="cd"><h2>Плащане</h2><div class="line rw"><span>Apple Pay и Google Pay</span><span class="mut">с едно докосване</span></div><div class="line rw"><span>Банкова карта</span><span class="mut">веднага</span></div><div class="line rw"><span>Наложен платеж</span><span class="mut">плащате на куриера</span></div><div class="line rw"><span>В магазина</span><span class="mut">ако я взимате от Завет</span></div></section><section class="cd"><h2>Вземане от магазина</h2><p>Поръчвате оттук и ние прибираме стоката за вас. ${pickT} Плащате на място или предварително.</p></section><section class="cd"><h2>Последна бройка</h2><p>Когато купите последната бройка, проверяваме я на рафта и потвърждаваме до 1 час. Дотогава парите по картата са само запазени, не са взети.</p></section></div>` });
V.vrashtane = no => ({ t: 'Връщане и отказ', h: `<div class="nar"><h1>Връщане и отказ</h1><p class="lead">Имате 14 дни от получаването, без да обяснявате защо.</p><ol class="big3"><li><b>Пишете ни</b>Попълвате формата тук.</li><li><b>Пращате стоката</b>До 14 дни, след като сте ни писали.</li><li><b>Връщаме парите</b>По същия начин, по който сте платили.</li></ol>
<section class="cd" id="vz"><h2>Откажете се от договора тук</h2><form id="vf">${fld('vn', 'Номер на поръчка', { im: 'numeric', v: no, ph: '1042' })}${fld('vi', 'Име', { ph: 'Мария Иванова', v: ord(no)?.name })}${fld('ve', 'Имейл за потвърждение', { type: 'email', ph: 'вашият имейл' })}<button class="pill dark pay">Напред</button></form></section><p class="mut sm">Този бутон е задължителен за всеки онлайн магазин. Текстът се проверява от юрист, преди сайтът да тръгне.</p></div>`,
  on() { $('vf').onsubmit = e => { e.preventDefault(); const d = { no: $('vn').value, n: $('vi').value, em: $('ve').value, t: Date.now() }; $('vz').innerHTML = `<h2>Проверете и потвърдете</h2><p>Отказвате се от поръчка № ${esc(d.no)} на името на ${esc(d.n)}. Потвърждението ще дойде на ${esc(d.em)}.</p><div class="acts wr"><button class="pill dark" id="vy">Потвърдете отказа</button><button class="pill go2" id="vb">Назад</button></div>`; $('vb').onclick = () => show(); $('vy').onclick = () => { S.backs.unshift(d); save(); $('vz').innerHTML = `<h2>Приехме отказа ви</h2><p>${new Date().toLocaleString('bg-BG', { dateStyle: 'long', timeStyle: 'short' })}. Пратете стоката до 14 дни и ще ви върнем парите.</p><a class="peek" href="#ali-klienti">Виж го при Али ${ico('r')}</a>`; }; }; } });
V.kontakti = () => ({ t: 'Контакти', h: `<div class="nar"><h1>Магазинът в Завет</h1><picture><source media="(min-width:640px)" srcset="img/magazin-shirok.webp"><img class="wd" src="img/magazin.webp" alt="Рисунка на магазин с табела Premium Flex" width="1500" height="1125"></picture><section class="cd">${[['Адрес', 'ще го добавим от вас'], ['Телефон', 'ще го добавим от вас'], ['Работно време', 'ще го добавим от вас'], ['Фирма', 'Премиум Флекс ООД']].map(([a, b]) => `<div class="line rw"><span class="mut">${a}</span><b>${b}</b></div>`).join('')}</section><div class="acts wr"><a class="pill dark" href="#obadi-se">Обадете ми се</a><a class="pill go2" href="https://www.facebook.com/profile.php?id=100072416092146" target="_blank" rel="noopener">Facebook</a></div></div>` });
const legal = (t, L) => ({ t, h: `<div class="nar txt"><h1>${t}</h1><p class="note">Тук стои редът на страницата. Окончателния текст го пише или проверява юрист.</p>${L.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('')}</div>` });
V.usloviya = () => legal('Общи условия', [['Кои сме ние', 'Име на фирмата, ЕИК, адрес, телефон и имейл.'], ['Поръчка', 'Как се прави поръчка и кога договорът е сключен. При последна бройка това става, щом я потвърдим.'], ['Цени и плащане', 'Всички цени са в евро с ДДС. Начините за плащане и кога се взимат парите.'], ['Доставка', 'Срокове, цени и какво става, ако пратката закъснее.'], ['Отказ и връщане', 'Правото на отказ до 14 дни и кои стоки не се връщат.'], ['Гаранция', 'Двете години законова гаранция и как се предявява рекламация. При стоки втора употреба срокът може да е друг.'], ['Спорове', 'Към кого може да се обърне клиентът.']]);
V.poveritelnost = () => legal('Лични данни', [['Какво пазим', 'Име, телефон, адрес и какво е поръчано.'], ['За какво', 'За да изпратим поръчката и да издадем документите.'], ['На кого ги даваме', 'На куриера, на банката и на счетоводителя.'], ['Колко време', 'Колкото изисква законът за всеки документ.'], ['Вашите права', 'Да видите данните си, да ги поправите или да поискате да ги изтрием.'], ['Бисквитки', 'Кои са нужни на сайта и кои се пускат само с ваше съгласие.']]);
V['404'] = () => ({ t: 'Няма такава страница', h: `<div class="e404"><p class="n404" aria-hidden="true"><span>4</span><span class="dsk"><img src="img/fluid.webp" alt=""></span><span>4</span></p><h1>Тази страница я няма</h1><p class="lead">Може да е сгрешен адрес или стара връзка. Стоката обаче си е тук.</p><form class="find bigf" id="nf"><input id="nq" type="search" placeholder="Какво търсите?" aria-label="Търсене"><button class="pill dark">Търси</button></form><div class="acts wr"><a class="pill go2" href="#home">Начало</a><a class="pill go2" href="#menu">Категории</a><a class="pill go2" href="#obadi-se">Обадете ми се</a></div></div>`, on() { $('nf').onsubmit = e => { e.preventDefault(); searchOpen($('nq').value.trim()); }; } });
