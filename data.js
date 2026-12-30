// Стоките, примерните продажби и паметта на пробата. Всичко се пази само в този браузър.
const DAY = 864e5, VAT = 1.2, NOW = Date.now();
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = x => (Math.round(x * 100) / 100).toLocaleString('bg-BG', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }).replace(/\s/g, '\u00a0') + '\u00a0€';
const br = n => n === 1 ? '1 брой' : n + ' броя';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ico = k => `<svg class="i" aria-hidden="true"><use href="#${k}"/></svg>`;

const GROUPS = { car: 'Кола и зима', work: 'Работа', tech: 'Техника', home: 'Дом и деца' };
const CATS = ['За колата', 'Отопление', 'Зима', 'Инструменти', 'Телефони', 'Звук и ТВ', 'За дома', 'За децата', 'Градина'];
const CID = { 'Инструменти': 'instrumenti', 'За колата': 'kola', 'Отопление': 'otoplenie', 'Зима': 'zima', 'Телефони': 'telefoni', 'Звук и ТВ': 'zvuk', 'За дома': 'dom', 'За децата': 'deca', 'Градина': 'gradina', 'Дрехи и чадъри': 'drehi' };
const GOF = { 'За колата': 'car', 'Отопление': 'car', 'Зима': 'car', 'Инструменти': 'work', 'Телефони': 'tech', 'Звук и ТВ': 'tech', 'За дома': 'home', 'За децата': 'home', 'Градина': 'home' };
// p: продажна цена с ДДС, buy: цена на купуване без ДДС, re: ще се зарежда ли пак, idle: дни без продажба
const BASE = [
  { id: 'discs', k: 'discs', c: 'Инструменти', g: 'work', n: 'Дискове за рязане, 25 броя', p: 19.9, h: .5, buy: 10.2, qty: 36, re: 1, idle: 2, d: 'За метал и неръждаема стомана. Един пакет стига за средно голям ремонт.', sp: [['Размер', '125 × 1 мм'], ['Отвор', '22,2 мм'], ['В пакета', '25 броя']] },
  { id: 'battery', k: 'battery', c: 'За колата', g: 'car', n: 'Акумулатор 74 Ah', p: 95, h: .47, buy: 62, qty: 2, re: 1, idle: 1, ah: 74, plus: 'дясно', d: 'За коли с двигател до около 2,0 литра. Идва зареден, готов за слагане.', sp: [['Капацитет', '74 Ah'], ['Плюс', 'дясно'], ['Размери', '278 × 175 × 190 мм'], ['Пусков ток', '680 A']] },
  { id: 'heater', k: 'heater', c: 'Отопление', g: 'car', n: 'Дизелова печка 8 kW', p: 139, h: .54, buy: 84, qty: 5, re: 1, idle: 1, d: 'Топли гараж, бус или работилница. Управлява се с дистанционно.', sp: [['Мощност', '8 kW'], ['Захранване', '12 V'], ['Гориво', 'дизел']] },
  { id: 'phone', k: 'phone', c: 'Телефони', g: 'tech', n: 'Смартфон 128 GB', p: 189, h: .56, buy: 128, qty: 3, idle: 6, d: 'Втора употреба, проверен. Драскотините се виждат на снимките.', sp: [['Памет', '128 GB'], ['Състояние', 'втора употреба'], ['Батерия', '91 %']] },
  { id: 'speaker', k: 'speaker', c: 'Звук и ТВ', g: 'tech', n: 'Преносима колонка', p: 79, o: 95, h: .7, buy: 44, qty: 1, idle: 3, d: 'Работи с Bluetooth, има дръжка за носене.', sp: [['Мощност', '40 W'], ['Батерия', 'до 8 часа'], ['Височина', '52 см']] },
  { id: 'shelf', k: 'shelf', c: 'За дома', g: 'home', n: 'Метален стелаж, 5 рафта', p: 49, o: 59, h: .72, buy: 27, qty: 14, re: 1, idle: 126, d: 'За гараж, мазе или килер. Сглобява се без винтове.', sp: [['Размери', '180 × 90 × 40 см'], ['На рафт', 'до 120 кг'], ['Рафтове', '5']] },
  { id: 'bike', k: 'bike', c: 'За децата', g: 'home', n: 'Колело за баланс', p: 59, h: .4, buy: 36, qty: 6, idle: 97, d: 'За първи опити, преди колелото с педали.', sp: [['Възраст', 'от 2 до 5 години'], ['Гуми', '12 цола'], ['Тегло', '3,4 кг']] },
  { id: 'fluid', k: 'fluid', c: 'Зима', g: 'car', n: 'Зимна течност, 5 литра', p: 4.5, buy: 2.1, qty: 24, re: 1, idle: 0, d: 'За чистачките. Не замръзва до −20 градуса.', sp: [['Количество', '5 литра'], ['Температура', 'до −20 °C']] },
  { id: 'mower', k: 'mower', c: 'Градина', g: 'home', n: 'Робот косачка', p: 399, soon: 1, buy: 260, qty: 0, idle: 0, d: 'Коси сама и се връща да се зареди.', sp: [['Площ', 'до 600 кв. м']] },
  { id: 'tv', k: 'tv', c: 'Звук и ТВ', g: 'tech', n: 'Телевизор 43 инча', p: 249, soon: 1, buy: 168, qty: 0, idle: 0, d: 'Умен телевизор за хол или спалня.', sp: [['Екран', '43 инча']] },
  { id: 'scooter', k: 'scooter', c: 'За децата', g: 'home', n: 'Детска тротинетка', p: 35, soon: 1, buy: 21, qty: 0, idle: 0, d: 'Сгъва се и се носи с една ръка.', sp: [['Възраст', 'от 3 години']] },
  { id: 'battery60', k: 'battery', c: 'За колата', g: 'car', n: 'Акумулатор 60 Ah', p: 79, x: 1, buy: 51, qty: 0, re: 1, idle: 4, ah: 60, plus: 'дясно', d: 'За по-малки бензинови коли.', sp: [['Капацитет', '60 Ah'], ['Плюс', 'дясно'], ['Размери', '242 × 175 × 190 мм'], ['Пусков ток', '540 A']] },
  { id: 'battery77', k: 'battery', c: 'За колата', g: 'car', n: 'Акумулатор 77 Ah, ляв плюс', p: 99, x: 1, buy: 64, qty: 4, re: 1, idle: 9, ah: 77, plus: 'ляво', d: 'За коли, при които плюсът е отляво.', sp: [['Капацитет', '77 Ah'], ['Плюс', 'ляво'], ['Размери', '278 × 175 × 190 мм'], ['Пусков ток', '720 A']] },
  { id: 'battery95', k: 'battery', c: 'За колата', g: 'car', n: 'Акумулатор 95 Ah', p: 129, x: 1, buy: 86, qty: 3, re: 1, idle: 12, ah: 95, plus: 'дясно', d: 'За дизели, джипове и бусове.', sp: [['Капацитет', '95 Ah'], ['Плюс', 'дясно'], ['Размери', '353 × 175 × 190 мм'], ['Пусков ток', '850 A']] },
  { id: 'heater5', k: 'heater', c: 'Отопление', g: 'car', n: 'Дизелова печка 5 kW', p: 119, x: 1, buy: 71, qty: 2, re: 1, idle: 8, d: 'За кола, кемпер или малка стая.', sp: [['Мощност', '5 kW'], ['Захранване', '12 V'], ['Гориво', 'дизел']] },
  { id: 'phone256', k: 'phone', c: 'Телефони', g: 'tech', n: 'Смартфон 256 GB', p: 239, x: 1, buy: 165, qty: 2, idle: 15, d: 'Втора употреба, проверен.', sp: [['Памет', '256 GB'], ['Състояние', 'втора употреба'], ['Батерия', '88 %']] },
  { id: 'phone64', k: 'phone', c: 'Телефони', g: 'tech', n: 'Смартфон 64 GB', p: 129, x: 1, buy: 84, qty: 0, idle: 20, d: 'Втора употреба, проверен.', sp: [['Памет', '64 GB'], ['Състояние', 'втора употреба']] },
  { id: 'speakermic', k: 'speaker', c: 'Звук и ТВ', g: 'tech', n: 'Колонка с микрофон', p: 89, x: 1, buy: 50, qty: 2, idle: 5, d: 'С безжичен микрофон в кутията.', sp: [['Мощност', '50 W'], ['Батерия', 'до 8 часа'], ['Височина', '58 см']] },
  { id: 'speakerbig', k: 'speaker', c: 'Звук и ТВ', g: 'tech', n: 'Голяма колонка', p: 99, x: 1, buy: 57, qty: 0, idle: 0, d: 'За двор и празници. Има вход за микрофон.', sp: [['Мощност', '80 W'], ['Батерия', 'до 10 часа'], ['Височина', '71 см']] }];

const SHIP = [['Автомат', 3.5, 'Кой автомат?'], ['Офис на куриер', 4.9, 'Кой офис?'], ['До адрес', 6.5, 'Улица, номер, град'], ['Вземане от гр. Завет', 0, '']];
const APPLE = /iPhone|iPad|Macintosh/.test(navigator.userAgent), WAL = APPLE ? 'Apple Pay' : 'Google Pay', PAYS = [WAL, 'Банкова карта', 'Наложен платеж', 'Apple Pay'];
// на Windows и Linux има и двете: Apple Pay показва код, който се сканира с iPhone (iOS 18 и нагоре)
const SCAN = !APPLE && !/Android|Mobile/.test(navigator.userAgent), PO = SCAN ? [0, 3, 1, 2] : [0, 1, 2], byPhone = y => y == 0 || y == 3;
const ST = { wait: ['Чака потвърждение', 'Потвърждаваме до 1 час'], new: ['За пращане', 'Приета, приготвяме я'], sent: ['Пратена', 'Пътува към вас'], done: ['Доставена', 'Доставена'], hold: ['Чака доставка', 'Изчаква новата доставка'], back: ['Върнати пари', 'Отказана, парите са върнати'], free: ['Непотърсена', 'Отказана'] };
// вземане от магазина: други думи, плащане на място и колко дни се пази стоката
const KEEP = 3, here = o => o.ship == 3, payN = (y, s) => y == 2 && s == 3 ? 'Плащане в магазина' : PAYS[y];
const stn = o => here(o) && { new: 'За отделяне', sent: 'Чака клиента', done: 'Взета' }[o.st] || (o.st == 'back' && o.pay == 2 ? 'Отказана' : ST[o.st][0]);

/* ---------- памет ---------- */
const KEY = 'pf-proba-1';
// Данните на магазина: от публичната страница в Google Maps, 29.12.2026. Сменят се само тук
const SHOP1 = { addr: 'ул. Орловска 2, 7330 гр. Завет, обл. Разград', tel: '089\u00a0231\u00a01417', intl: '359892311417', viber: 1, wa: 1, hours: [['Понеделник – петък', '8:00 – 19:00'], ['Събота', '8:30 – 14:00'], ['Неделя', 'почивен ден']], q: encodeURIComponent('Премиум Флекс ООД, ул. Орловска 2, Завет') };
const fresh = () => ({ msgs: [{ id: 1, n: 'Елена Стоянова', c: 'elena@example.com', m: 'Имате ли вериги за сняг за гуми 195/65 R15?', t: NOW - 2 * 36e5 }], edit: {}, added: [], gone: [], arch: [], cart: {}, saved: [], next: 1042, sales: [],
  calls: [{ id: 1, n: 'Мехмед', tel: '0888 000 001', id0: 'heater', t: NOW - 25 * 6e4 }], waits: [{ id: 'battery60', em: 'клиент 1', t: NOW - 2 * DAY }, { id: 'battery60', em: 'клиент 2', t: NOW - DAY }, { id: 'battery60', em: 'клиент 3', t: NOW - 5e6 }], miss: { 'вериги за сняг': 23 }, backs: [], count: {},
  orders: [
    { no: 1041, t: NOW - 12 * 6e4, it: [['speakerbig', 1, 99]], name: 'Мария Иванова', tel: '0888 000 002', ship: 0, addr: 'Разград център', pay: 1, st: 'wait' },
    { no: 1040, t: NOW - 3.2 * 36e5, it: [['battery', 1, 95]], name: 'Иван Петров', tel: '0888 000 003', ship: 1, addr: 'Исперих', pay: 2, st: 'new' },
    { no: 1039, t: NOW - 1.2 * DAY, it: [['heater', 1, 139], ['fluid', 2, 4.5]], name: 'Георги Димов', tel: '0888 000 004', ship: 2, addr: 'ул. Примерна 5, Шумен', pay: 0, st: 'sent' },
    { no: 1038, t: NOW - 4 * DAY, it: [['discs', 2, 19.9]], name: 'Елена Стоянова', tel: '0888 000 005', ship: 0, addr: 'Русе 3', pay: 1, st: 'done' }] });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.orders) S = Object.assign(fresh(), o); } catch { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } }
function wipe() { S = fresh(); save(); }

const ALL = () => [...S.added, ...BASE].filter(p => !S.gone.includes(p.id)).map(p => ({ ...p, ...S.edit[p.id] }));
const VID = { battery: 'Акумулатори', fluid: 'Зимни течности', heater: 'Дизелови печки', discs: 'Дискове', phone: 'Телефони', speaker: 'Колонки', tv: 'Телевизори', shelf: 'Стелажи', bike: 'Колела', scooter: 'Тротинетки', mower: 'Косачки' };
const vid = p => p.v || VID[p.k] || 'Други';
// пример: как изглежда категория със 150 стоки. Имената и цените са измислени, снимките се повтарят.
let D150; const demo150 = () => D150 ||= (() => {
  const L = [], add = (k, n, p, sp, x = {}) => { const i = L.length; L.push({ id: 'd-' + i, k, c: 'За колата', g: 'car', n, p: Math.round(p * 10) / 10, x: 1, buy: p * .55, qty: i % 11 == 7 ? 0 : 1 + i * 7 % 19, re: 1, idle: i % 60, d: 'Примерна стока, за да се види пълна категория.', sp, ...x }); };
  for (const s of ['', ' Старт-Стоп']) for (const ah of [44, 50, 54, 60, 62, 66, 70, 74, 77, 80, 85, 90, 95, 100, 110, 120, 140, 180, 200]) for (const pl of ['дясно', 'ляво']) add('battery', `Акумулатор ${ah} Ah${s}, ${pl == 'дясно' ? 'десен' : 'ляв'} плюс`, 24 + ah * (s ? 1.42 : .96), [['Капацитет', ah + ' Ah'], ['Плюс', pl]], { ah, plus: pl });
  for (const t of [-10, -20, -30, -60]) for (const l of [1, 2, 3, 4, 5, 10, 20]) for (const v of ['', 'концентрат ']) if (L.length < 126) add('fluid', `Зимна течност ${v}${l} ${l == 1 ? 'литър' : 'литра'}, до ${String(t).replace('-', '−')} °C`, l * (.75 - t / 100) * (v ? 1.7 : 1) + .8, [['Количество', l + ' л'], ['Температура', `до ${String(t).replace('-', '−')} °C`]]);
  for (const w of [2, 3, 5, 8]) for (const u of [12, 24]) for (const r of ['', ' с дистанционно', ' с термостат']) add('heater', `Дизелова печка ${w} kW, ${u} V${r}`, 78 + w * 7 + (u - 12) + r.length, [['Мощност', w + ' kW'], ['Захранване', u + ' V']]);
  return L; })();
const get = id => ALL().find(p => p.id === id) || (/^d-/.test(id) ? (p => p && { ...p, ...S.edit[id] })(demo150().find(p => p.id === id)) : undefined);
const pic = p => p.ph ? p.ph[0] : `img/${p.k}.webp`;
const scene = p => p.ph ? p.ph.slice(1) : BASE.findIndex(b => b.k === p.k) < 7 ? [`img/s_${p.k}.webp`] : [];
const set = (id, o) => { S.edit[id] = { ...S.edit[id], ...o }; save(); };
const arch = id => S.arch.includes(id);
// в магазина се вижда: не е в архива и не е свършила еднократна стока
const live = p => !arch(p.id) && (p.soon || p.qty > 0 || p.re);
const SHOP = () => ALL().filter(live);
const out = p => !p.soon && p.qty <= 0;
const net = p => p / VAT, gain = p => net(p.p) - p.buy;
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'сега' : m < 60 ? `преди ${m} мин` : m < 1440 ? `преди ${Math.round(m / 60)} ч` : m < 2880 ? 'вчера' : `преди ${Math.round(m / 1440)} дни`; };

// подобни: същата категория, има ги, най-близки по важното за вида и по цена
function similar(p, n = 4, strict) {
  const far = q => (p.ah && q.ah ? (p.plus !== q.plus ? 500 : 0) + Math.abs(p.ah - q.ah) * 2 : 0) + (q.c !== p.c ? 1000 : 0) + Math.abs(q.p - p.p);
  const L = SHOP().filter(q => q.id !== p.id && !q.soon && q.qty > 0 && (q.c === p.c || q.g === p.g)).sort((a, b) => far(a) - far(b)), same = L.filter(q => q.c === p.c);
  return (strict && same.length ? same : L).slice(0, n);
}
const why = (p, q) => q.ah && p.ah ? (q.plus === p.plus ? `Плюсът също е от${q.plus}` : `Внимание: плюсът е от${q.plus}`) : q.c === p.c ? (q.p === p.p ? 'Същата цена' : q.p < p.p ? `По-евтина с ${eur(p.p - q.p)}` : `С ${eur(q.p - p.p)} повече`) : q.c;

function take(id, n) { const p = get(id); if (p) set(id, { qty: Math.max(0, p.qty - n), idle: 0 }); }
function place(o) { // нова поръчка: сваля бройките, последната бройка чака Али
  const last = o.it.some(([id, n]) => { const p = get(id); return p && p.qty - n <= 0; });
  o.it.forEach(([id, n]) => take(id, n)); const no = S.next++;
  S.orders.unshift({ no, t: Date.now(), st: last ? 'wait' : 'new', mine: 1, ...o }); save(); return no;
}
const ord = no => S.orders.find(o => o.no === +no);
const osum = o => o.it.reduce((a, [, n, p]) => a + n * p, 0), otot = o => osum(o) + SHIP[o.ship][1];

/* ---------- продажби по месеци: примерни + истински от пробата ---------- */
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const MIX = [['battery', 9], ['fluid', 14], ['heater', 7], ['discs', 9], ['speaker', 5], ['battery95', 4], ['battery77', 4], ['heater5', 3], ['phone', 3], ['phone256', 1], ['battery60', 5], ['bike', 1], ['shelf', 1]];
const mon = b => { const d = new Date(NOW); return new Date(d.getFullYear(), d.getMonth() - b, 1); };
const mname = d => d.toLocaleDateString('bg-BG', { month: 'long' }), mshort = d => ['яну', 'фев', 'март', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'][d.getMonth()];
function monthSales(b) {
  const d = mon(b), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), r = rnd(d.getFullYear() * 12 + d.getMonth()), n = Math.round(58 * [1, .84, .68, .55, .46, .4][Math.min(b, 5)]), sum = MIX.reduce((a, m) => a + m[1], 0), L = [];
  for (let i = 0; i < n; i++) { let x = r() * sum, id = 'battery'; for (const [k, w] of MIX) { if ((x -= w) < 0) { id = k; break; } } const p = BASE.find(q => q.id === id), t = +d + r() * days * DAY; const s = { id, n: 1 + (id === 'fluid' ? r() * 3 | 0 : 0), p: p.p, buy: p.buy, t, w: r() < .72 ? 'site' : 'shop' }; if (t < NOW) L.push(s); }
  const e = +new Date(d.getFullYear(), d.getMonth() + 1, 1);
  for (const s of S.sales) if (s.t >= +d && s.t < e) L.push(s);
  for (const o of S.orders) if (o.mine && o.t >= +d && o.t < e && ['new', 'sent', 'done'].includes(o.st)) for (const [id, n, p] of o.it) L.push({ id, n, p, buy: get(id)?.buy ?? net(p) * .7, t: o.t, w: 'site' });
  return L;
}
const tot = L => L.reduce((a, s) => a + s.p * s.n, 0);
function saveFile(name, text) { // отчет за счетоводителя
  const b = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' });
  if (window.claude?.use) return window.claude.use('downloads').then(d => d ? d.save({ filename: name, data: b }).then(() => true, () => false) : false);
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); return Promise.resolve(true);
}
