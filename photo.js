// Трите снимки при „Добави стока“. Програмата маха фона в самия телефон, без платена услуга.
const USE = { 'За колата': 'В колата, с отворен капак. Или в ръце, за да се види колко е голям.', 'Отопление': 'Включена, в стая, до диван или маса.', 'Зима': 'В ръка, до колата.', 'Инструменти': 'В ръка или докато работи.', 'Телефони': 'В ръка, с включен екран. Снимай отблизо и драскотините.', 'Звук и ТВ': 'На маса или до човек, за да се види колко е голямо.', 'За дома': 'На мястото си вкъщи, с нещо познато до него.', 'За децата': 'В ръцете на възрастен. Дете се снима само ако родителите са съгласни.', 'Градина': 'В двора, докато се ползва.', 'Дрехи и чадъри': 'Човек, облечен с тях, или чадърът отворен навън.' };
let PW = null, pReady = false, pBroken = false; const pHear = new Set();
function photoWorker() {
  if (PW) return; const light = (() => { try { return localStorage.getItem('pf-run') === '1' || navigator.deviceMemory <= 3; } catch { return false; } })();
  try { PW = new Worker('snimki/worker.js', { type: 'module' }); } catch { pBroken = true; return; }
  PW.onmessage = ({ data }) => { if (data.type == 'ready') pReady = true; if (data.type == 'broken') pBroken = true; pHear.forEach(f => f({ ...data, light })); };
  PW.onerror = () => { pBroken = true; pHear.forEach(f => f({ type: 'broken' })); }; PW.postMessage({ type: 'start', light });
}
function photoSteps(host, kind) {
  const D = [['Извадена', 'Само стоката, цялата в кадъра. Ще е първа в магазина.'], ['В опаковката', 'Кутията отпред, леко завъртяна.'], ['В употреба', USE[kind()] || '']], A = [];
  host.innerHTML = `<div class="boot" id="boot" role="status"><span></span><i></i></div><div class="p3">${D.map(([t, x], i) => `<div class="ps" data-i="${i}"><div class="pf empty"><span class="nr">${i + 1}</span></div><b>${t}</b><p class="mut sm">${esc(x)}</p><div class="ms" role="status"></div><label class="cmp" hidden>Преди<input type="range" min="0" max="100" value="100" aria-label="Преди и след">След</label><div class="tl" hidden><button type="button" class="pill" data-m="off" aria-pressed="false">Изтрий</button><button type="button" class="pill" data-m="on" aria-pressed="false">Върни</button><button type="button" class="pill" data-m="reset">Отначало</button></div><label class="pill dark up"><span>Снимай</span><input type="file" accept="image/*" aria-label="Снимка ${i + 1}: ${t}"></label></div>`).join('')}</div><button type="button" class="ln" id="cup">Нямаш стока до теб? Пробвай с чаша</button>`;
  const boot = $('boot'), all = 60.5; boot.hidden = true;
  const hear = d => {
    if (!host.isConnected) return pHear.delete(hear);
    if (d.type == 'load') { const m = d.light ? 19.4 : all, g = d.got / 1e6; if (g < m - .3) boot.hidden = false; boot.firstChild.textContent = `Програмата за снимки се зарежда: ${g.toFixed(0)} от ${Math.round(m)} MB. Бавно е само първия път.`; boot.style.setProperty('--p', Math.min(100, g / m * 100) + '%'); return; }
    if (d.type == 'ready') { boot.hidden = true; A.forEach(s => s.busy && s.wait('Маха фона…')); return; }
    if (d.type == 'broken') { boot.hidden = false; boot.firstChild.textContent = 'Програмата не се зареди тук. Снимките ще влязат, както са.'; boot.lastChild.hidden = true; A.forEach(s => s.busy && s.raw()); return; }
    const s = A[d.slot - 1]; if (!s) return;
    if (d.type == 'fixed') { paint(s.now, d.shop, d.w, d.h); s.clean = d.clean; return; }
    if (d.id !== s.id) return; s.busy = false; if (!A.some(q => q.busy)) try { localStorage.removeItem('pf-run'); } catch { }
    if (d.type == 'fail') { s.f.querySelector('.wt')?.remove(); s.say(d.text, 'er'); return; }
    s.now = document.createElement('canvas'); s.old = document.createElement('canvas'); s.old.className = 'old'; paint(s.now, d.shop, d.w, d.h); paint(s.old, d.before, d.w, d.h); s.clean = d.clean; s.W = d.w; s.H = d.h; s.f.replaceChildren(s.now, s.old); s.r.value = 100; s.r.oninput(); s.cmp.hidden = false; s.tl.hidden = s.i == 2; d.warn.forEach(t => s.say(t, 'wr1')); s.up.firstChild.textContent = 'Снимай пак'; s.up.classList.remove('dark');
  };
  const paint = (c, d, w, h) => { c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); };
  pHear.add(hear); photoWorker(); if (pBroken) hear({ type: 'broken' });
  host.querySelectorAll('.ps').forEach((e, i) => {
    const s = A[i] = { i, e, f: e.querySelector('.pf'), ms: e.querySelector('.ms'), cmp: e.querySelector('.cmp'), r: e.querySelector('.cmp input'), tl: e.querySelector('.tl'), up: e.querySelector('.up'), mode: '', id: 0 };
    s.say = (t, c) => { const p = document.createElement('p'); p.className = c; p.textContent = t; s.ms.append(p); }; s.wait = t => { const q = s.f.querySelector('.wt span'); if (q) q.textContent = t; };
    s.r.oninput = () => s.f.style.setProperty('--x', 100 - s.r.value + '%');
    s.raw = () => { s.busy = false; s.f.querySelector('.wt')?.remove(); s.now = s.src; s.clean = null; s.f.replaceChildren(s.now); s.up.firstChild.textContent = 'Снимай пак'; };
    s.take = async (file, plain) => {
      s.ms.replaceChildren(); let im; try { im = await new Promise((ok, no) => { const q = new Image(); q.onload = () => ok(q); q.onerror = no; q.src = URL.createObjectURL(file); }); } catch { return s.say('Този файл не се отваря като снимка. Избери JPG или PNG.', 'er'); }
      const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h);
      s.src = c; s.now = null; s.f.classList.remove('empty', 'br1'); s.f.style.setProperty('--x', '0%'); s.f.replaceChildren(c); s.f.insertAdjacentHTML('beforeend', `<div class="wt"><span>${i == 2 ? 'Прави я по-ясна…' : pReady ? 'Маха фона…' : 'Чака програмата…'}</span></div>`); s.cmp.hidden = s.tl.hidden = true; s.busy = true; s.id++;
      if (pBroken) return s.raw(); if (i < 2) try { localStorage.setItem('pf-run', '1'); } catch { }
      PW.postMessage({ type: i == 2 ? 'use' : 'cut', id: s.id, slot: i + 1, buf: d.data.buffer, w, h, sheet: false }, [d.data.buffer]);
    };
    e.querySelector('input[type=file]').onchange = q => { const x = q.target.files[0]; q.target.value = ''; if (x) s.take(x); };
    s.tl.onclick = q => { const b = q.target.closest('button'); if (!b) return; if (b.dataset.m == 'reset') return PW.postMessage({ type: 'brush', slot: i + 1, mode: 'reset' }); s.mode = s.mode == b.dataset.m ? '' : b.dataset.m; s.tl.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m == s.mode)); s.f.classList.toggle('br1', !!s.mode); if (s.mode) { s.r.value = 100; s.r.oninput(); } };
    let P = null, ov; const R = () => Math.max(16, 1200 / s.f.clientWidth * 13), at = q => { const b = s.f.getBoundingClientRect(), k = 1200 / b.width; return [(q.clientX - b.left) * k, (q.clientY - b.top) * k]; }, dr = () => { const g = ov.getContext('2d'), a = P[Math.max(0, P.length - 2)], b = P.at(-1); g.strokeStyle = s.mode == 'off' ? '#a3260f' : '#f7b500'; g.lineCap = 'round'; g.lineWidth = R() * 2; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .1, b[1]); g.stroke(); };
    s.f.onpointerdown = q => { if (!s.mode || !s.now || s.busy) return; q.preventDefault(); s.f.setPointerCapture(q.pointerId); P = [at(q)]; ov = document.createElement('canvas'); ov.width = ov.height = 1200; ov.style.opacity = .55; s.f.append(ov); dr(); }; s.f.onpointermove = q => { if (P) { P.push(at(q)); dr(); } }; s.f.onpointerup = s.f.onpointercancel = () => { if (P) { PW.postMessage({ type: 'brush', slot: i + 1, mode: s.mode, pts: P, r: R() }); const o = ov; setTimeout(() => o.remove(), 450); P = null; } };
  });
  $('cup').onclick = async () => { A[0].take(await (await fetch('snimki/primer.jpg')).blob()); $('cup').hidden = true; };
  // готовите снимки, намалени за паметта на пробата
  const small = (s, px) => { const c = document.createElement('canvas'), g = c.getContext('2d'), cut = s.i < 2 && s.clean; c.width = c.height = px; g.imageSmoothingQuality = 'high'; if (cut) { const t = document.createElement('canvas'); paint(t, s.clean, s.W, s.H); g.drawImage(t, 0, 0, px, px); } else { const m = Math.min(s.now.width, s.now.height); g.drawImage(s.now, (s.now.width - m) / 2, (s.now.height - m) / 2, m, m, 0, 0, px, px); } let u = c.toDataURL('image/webp', .86); if (!u.startsWith('data:image/webp')) u = cut ? (px > 520 ? small(s, 520) : c.toDataURL('image/png')) : c.toDataURL('image/jpeg', .85); return u; };
  return { hint: t => { host.querySelector('.ps[data-i="2"] p').textContent = t; }, busy: () => A.some(s => s.busy), get() { const L = A.filter(s => s.now), ph = L.map(s => small(s, 760)); return { ph, cut: L.flatMap((s, k) => s.i < 2 && s.clean ? [k] : []) }; } };
}
