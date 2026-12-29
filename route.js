// Адресите на страниците. Всичко след # казва коя страница се вижда.
const MAP = [
  ['За клиента', [
    ['home', 'Начална страница', 'Първото, което вижда човек. Категориите се въртят, стоката е с цена веднага.'],
    ['menu', 'Меню', 'Всички категории на едно място, от всяка страница.'],
    ['kat-kola', 'Страница на категория', 'Всяка категория си има своя. Стоките, видовете, цената и какво е налично.'],
    ['kat-kola-150', 'Категория със 150 стоки, пример', 'Като стоката стане много: търсене вътре, видове, цена и по 24 наведнъж.'],
    ['p-heater', 'Страница на стока', 'Снимки, цена, колко остават и три начина да поръчаш.'],
    ['p-battery60', 'Изчерпана стока', 'Клиентът не си тръгва: отдолу има подобни, които са на рафта.'],
    ['p-phone64', 'Стока, която няма да се зарежда', 'Старата връзка от Facebook продължава да продава нещо друго.'],
    ['tarsene', 'Търсене', 'Отваря се върху страницата и показва стоките, докато пишеш. Ако няма такава, в отчета излиза какво търсят.'],
    ['zapazeni', 'Запазени', 'За хора, които още мислят.'],
    ['kolichka', 'Количка', 'Отваря се отстрани, без да губи страницата.'],
    ['plashtane', 'Плащане', 'Едно докосване с Apple Pay или Google Pay, карта или наложен платеж.'],
    ['poruchka-1041', 'Поръчката на клиента', 'Вижда докъде е стигнала, без да звъни.'],
    ['obadi-se', 'Обадете ми се', 'За хора, които не обичат да поръчват онлайн.'],
    ['dostavka', 'Доставка и плащане', 'Цените са ясни преди поръчката.'],
    ['vrashtane', 'Връщане и отказ', 'Задължителният бутон за отказ е вътре.'],
    ['kontakti', 'Контакти', 'Адрес, телефон, Viber, карта и форма за съобщение.'],
    ['usloviya', 'Общи условия', 'Редът е готов, текста го пише юрист.'],
    ['poveritelnost', 'Лични данни', 'Редът е готов, текста го пише юрист.'],
    ['404', 'Грешен адрес, 404', 'И тук клиентът може да търси, вместо да затвори.']]],
  ['Панелът', [
    ['vhod', 'Вход', 'Само ти и хората ти.'],
    ['ali', 'Днес', 'Какво чака: поръчки, обаждания, стока на привършване.'],
    ['ali-poruchki', 'Поръчки', 'Всички на едно място, най-спешните отгоре.'],
    ['ali-poruchka-1041', 'Една поръчка', 'Последна бройка: „Потвърди наличността“ или „Продадена е“.'],
    ['ali-konflikt-1041', 'Стоката е продадена на място', 'Готови изходи, за да не се ядоса клиентът.'],
    ['ali-dobavi', 'Добави стока', 'Снима три пъти, програмата маха фона, пише цената и готово.'],
    ['ali-stoki', 'Стоки', 'Какво има, какво е на привършване и какво е в архива.'],
    ['ali-stoka-battery', 'Една стока', 'Цена, печалба, нова доставка, етикет с код и текст за Facebook.'],
    ['ali-prodadoh', 'Продажба в магазина', 'Продаде ли на място, в сайта вече не може да се поръча.'],
    ['ali-otchet', 'Отчет за месеца', 'Оборот, какво остава, какво се продава най-много и какво да направи.'],
    ['ali-parite', 'Стойност на склада', 'Колко пари стоят на рафта и кое стои твърде дълго.'],
    ['ali-broene', 'Инвентаризация', 'Преброяваш стоката с телефона.'],
    ['ali-klienti', 'Клиенти, които чакат', 'Обаждания, съобщения, чакащи стока и откази.']]]];
V.vsichki = () => ({ t: 'Всички страници', h: `<div class="ph1"><h1>Всички страници</h1><p class="lead">Цъкни която искаш. Под всяка пише за какво служи.</p></div><div class="tw mp">${MAP.map(([t, L]) => `<section class="cd"><h2>${t}</h2>${L.map(([h, a, b]) => `<a class="mr" href="#${h}"><span><b>${a}</b><span class="mut">${b}</span></span>${ico('r')}</a>`).join('')}</section>`).join('')}</div>
<section class="cd try"><h2>Пробвай това</h2><ol class="big3"><li><b>Поръчай като клиент</b>Купи „Преносима колонка“. Последна бройка е.</li><li><b>Отвори панела</b>На „Днес“ излиза „Отдели стоката“.</li><li><b>Снимай своя стока</b>„Добави стока“, три снимки, цена и я виждаш в магазина.</li></ol><div class="acts wr"><a class="pill dark" href="#p-speaker">Започни</a><button class="pill go2" id="rst">Върни пробата в началото</button></div><p class="mut sm">Пробата помни само в този браузър. Което направиш на телефона, не излиза на компютъра.</p></section>`,
  on() { let k = 0; $('rst').onclick = () => { if (!k) { k = 1; $('rst').textContent = 'Трие всичко пробно. Натисни пак'; return; } wipe(); count(); toast('Пробата е отначало'); show(); }; } });

const go = h => { if (h == 'menu') return menuOpen(); if (location.hash == '#' + h) show(); else location.hash = h; };
const KNOW = ['ali-poruchka', 'ali-konflikt', 'ali-stoka', 'ali-prodadoh', 'kat', 'p', 'poruchka', 'obadi-se', 'vrashtane'];
function show(stay) {
  let h; try { h = decodeURIComponent(location.hash.slice(1)); } catch { h = '404'; } h ||= 'home';
  if (/^(kolichka|tarsene|menu|magazin)(-|$)/.test(h)) { paintPage('home'); h == 'tarsene' ? searchOpen() : h == 'kolichka' ? cartOpen() : menuOpen(); return; }
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); paintPage(h, stay);
}
let now = {}; // категорията помни докъде сме стигнали
function paintPage(h, stay) {
  if (now.keep) now.keep.y = scrollY; const from = now.h || '';
  const same = stay && h == from, box = $('page'), was = same && [snap(box), numsOf(box)], home = h == 'home'; $('hm').hidden = $('intro').hidden = !home; $('page').hidden = home; let v = null;
  if (home) homeGrid(); else { const k = KNOW.find(k => h == k || h.startsWith(k + '-')); v = Object.hasOwn(V, h) && h != 'p' && h != 'gone' ? V[h]() : k ? V[k](h.slice(k.length + 1) || undefined) : V['404'](); }
  const a = !!v?.adm; document.body.classList.toggle('adm', a); bar(); document.title = (v ? v.t + ', ' : '') + 'Premium Flex';
  if (v) { const cur = NAV.concat(NAV2).map(n => n[0]).filter(n => h == n || h.startsWith(n + '-') || n == 'ali-poruchki' && /^ali-(poruchka|konflikt)/.test(h) || n == 'ali-stoki' && h.startsWith('ali-stoka')).pop(), li = ([x, t, i]) => `<a href="#${x}" ${x == cur ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${x == 'ali-poruchki' && askN() ? `<i>${askN()}</i>` : ''}</a>`;
    $('page').innerHTML = a ? `<div class="ash"><nav class="sn" aria-label="Панел">${NAV.map(li).join('')}<div class="n2">${NAV2.map(li).join('')}</div></nav><div class="amn">${["ali", ...NAV2.map(n => n[0])].includes(h) ? `<div class="more1">${NAV2.map(([x, t]) => `<a class="pill" href="#${x}" ${x == h ? 'aria-current="page"' : ''}>${t}</a>`).join('')}<a class="pill" href="#vsichki">Всички страници</a></div>` : ''}${v.h}</div></div>` : v.h; v.on?.(); }
  count(); if (was) { was[0].play(); rollFrom(box, was[1]); } else if (v && !stay) stepIn(h, from, a); now = { h, keep: v?.keep }; if (!stay) scrollTo(0, v?.keep && /^p-/.test(from) ? v.keep.y : 0);
}
addEventListener('hashchange', () => show());
// връзка към страницата, на която вече сме: качва най-горе
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.defaultPrevented && (a.getAttribute('href') == location.hash || a.getAttribute('href') == '#home' && !location.hash)) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } });
addEventListener('storage', e => { if (e.key == KEY && e.newValue) { try { S = Object.assign(fresh(), JSON.parse(e.newValue)); if (!document.activeElement?.matches('input,textarea,select')) show(1); } catch { } } });
show();
