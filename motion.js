// Движенията в сайта. Правилата:
//  1. Движението показва какво се е променило или потвърждава натискане. Ако не прави нито едно, не се слага.
//  2. До 300 милисекунди. Само числата се превъртат малко по-дълго.
//  3. Второ натискане никога не чака първото движение да свърши.
//  4. Който е изключил анимациите в телефона или компютъра си (calm в data.js), вижда направо края.
const EZ = 'cubic-bezier(.2,.9,.2,1)', SPR = 'cubic-bezier(.34,1.56,.64,1)';
const mv = (e, k, o) => calm || !e ? null : e.animate(k, { easing: EZ, ...o });

/* ---------- бутонът поддава под пръста ---------- */
{
  const P = '.pill,.ic,.rnd,.x,.q button,.qk a,.gt button'; let b = null, k = 1, t = 0, a = null;
  addEventListener('pointerdown', e => { const x = !calm && !e.button && e.target.closest?.(P); if (!x || x.disabled) return; b = x; k = x.offsetWidth < 60 ? .9 : .97; t = performance.now(); a = x.animate([{ scale: k }], { duration: 100, easing: 'ease-out', fill: 'forwards' }); }, true);
  const up = () => { if (!b) return; const x = b, s = k, old = a; b = null; setTimeout(() => { old.cancel(); x.animate([{ scale: s }, { scale: 1 }], { duration: 220, easing: SPR }); }, Math.max(0, 100 - (performance.now() - t))); };
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true);
}

/* ---------- черното поле се плъзга до новия избор ---------- */
const lastI = {}; // помни мястото и когато страницата се рисува наново
function ind(box) {
  const on = box.offsetWidth && [...box.querySelectorAll('[aria-pressed=true],[aria-current=page]')].find(e => e.offsetWidth); let i = box.querySelector(':scope>.ind');
  if (!on) { i?.remove(); box.classList.remove('mv'); return; }
  const key = box.id || 'nav', n = { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight, W: box.offsetWidth }, was = lastI[key];
  const put = o => i.style.cssText = `width:${o.w}px;height:${o.h}px;transform:translate(${o.x}px,${o.y}px)`;
  const same = was && was.W == n.W, moved = same && (was.x != n.x || was.y != n.y);
  if (!i) { i = document.createElement('span'); i.className = 'ind'; put(same ? was : n); box.append(i); box.classList.add('mv'); i.offsetWidth; if (moved) mv(on, [{ color: '#0d0d0d' }, { color: '#fff' }], { duration: 180 }); }
  else if (!same) { i.style.transition = 'none'; put(n); i.style.transition = 'none'; i.offsetWidth; }
  put(n); lastI[key] = n;
  const l = n.x, r = n.x + n.w; if (box.scrollWidth > box.clientWidth + 4 && (l < box.scrollLeft + 8 || r > box.scrollLeft + box.clientWidth - 8)) box.scrollTo({ left: l - (box.clientWidth - n.w) / 2, behavior: calm ? 'auto' : 'smooth' });
}
// бутоните горе в панела на телефон: избраният да се вижда, без да се търси
const more1 = () => { const m = document.querySelector('.more1'), on = m?.querySelector('[aria-current]'); if (on && m.scrollWidth > m.clientWidth) { const a = m.getBoundingClientRect(), b = on.getBoundingClientRect(); if (b.left < a.left || b.right > a.right) m.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } };
const indAll = () => { document.querySelectorAll('.tabs,.sn').forEach(ind); more1(); };
{ const o = new MutationObserver(indAll); o.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] }); o.observe($('page'), { childList: true }); }
addEventListener('resize', indAll); document.fonts?.ready.then(indAll);

/* ---------- числото се превърта, само когато се смени ---------- */
const numIn = s => /^([^]*?)(\d[\d\u00a0 ]*(?:,\d+)?)([^\d]*)$/.exec(s), numV = s => parseFloat(s.replace(/[\u00a0 ]/g, '').replace(',', '.'));
function roll(e, to) {
  const from = e.dataset.v ?? e.textContent, A = numIn(from), B = numIn(to); clearTimeout(e.rt); e.dataset.v = to;
  if (calm || from == to || !A || !B || !e.offsetWidth) { e.textContent = to; return; }
  const o = A[2], n = B[2]; e.innerHTML = `<span>${esc(B[1])}<span class="rn" style="--d:${numV(n) >= numV(o) ? 1 : -1}">${[...n].map((c, k) => { const w = o[k + o.length - n.length] ?? ''; return /\d/.test(c) && w != c ? `<span class="rl" data-o="${/\d/.test(w) ? w : ''}"><span>${c}</span></span>` : c; }).join('')}</span>${esc(B[3])}</span>`; // общият span е заради бутоните, иначе всяка част става отделна колона
  e.rt = setTimeout(() => e.textContent = to, 420);
}
// когато страницата се рисува наново на същото място (друг месец, намаление), числата тръгват от старите
const NUMS = '.hg,.kp b,.wf .line>:last-child', numsOf = box => [...box.querySelectorAll(NUMS)].map(e => e.dataset.v ?? e.textContent);
const rollFrom = (box, L) => { const E = [...box.querySelectorAll(NUMS)]; if (E.length == L.length) E.forEach((e, i) => { const t = e.textContent; if (t != L[i]) { e.textContent = L[i]; roll(e, t); } }); };

/* ---------- стоките се плъзгат до новото си място ---------- */
const KEYS = '[data-id],a.rw1[href]', keyOf = e => e.dataset.id || e.getAttribute('href');
function snap(box) {
  const M = new Map(), near = r => r.bottom > -150 && r.top < innerHeight + 150;
  if (!calm && box.offsetWidth) box.querySelectorAll(KEYS).forEach(e => { const r = e.getBoundingClientRect(), k = keyOf(e); if (!M.has(k)) M.set(k, { e, x: r.left, y: r.top, v: near(r), w: e.querySelector(':scope>i')?.offsetWidth }); });
  return {
    M, play() {
      if (!M.size) return; const E = [...box.querySelectorAll(KEYS)], seen = new Set(); E.forEach(e => e.getAnimations().forEach(a => a.id == 'gl' && a.cancel()));
      E.map(e => [e, e.getBoundingClientRect()]).forEach(([e, r]) => {
        const k = keyOf(e), o = M.get(k), v = near(r); if (seen.has(k)) return; seen.add(k);
        if (o?.v) { if (Math.abs(o.x - r.left) + Math.abs(o.y - r.top) > 1) mv(e, [{ transform: `translate(${o.x - r.left}px,${o.y - r.top}px)` }, { transform: 'none' }], { duration: 300, id: 'gl' }); const i = o.w != null && e.querySelector(':scope>i'); if (i && i.offsetWidth != o.w) mv(i, [{ width: o.w + 'px' }, { width: i.offsetWidth + 'px' }], { duration: 300 }); }
        else if (v) mv(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, id: 'gl' });
      });
    }
  };
}
// сменя списъка, но пази вече нарисуваните стоки, за да не примигват снимките
function fill(box, html) {
  const s = snap(box), t = document.createElement('template'); t.innerHTML = html;
  if (s.M.size) t.content.querySelectorAll(KEYS).forEach(n => { const o = s.M.get(keyOf(n)); if (o && !o.used && o.e.outerHTML == n.outerHTML) { o.used = 1; n.replaceWith(o.e); } });
  box.replaceChildren(t.content); s.play();
}

/* ---------- иконите се преобразуват ---------- */
const PLUS = '<svg class="i plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>';
const COPY = '<svg class="i cpy" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 8h7A2.500 2.500 0 0 1 20 10.500v7a2.500 2.500 0 0 1-2.500 2.500h-7A2.500 2.500 0 0 1 8 17.500v-7A2.500 2.500 0 0 1 10.500 8z"/><path d="M4 15V6.500A2.500 2.500 0 0 1 6.500 4H15"/><path d="m5 12.500 4.500 4.500L19 7.500" pathLength="1"/></svg>';
const okMark = (b, ms = 1300) => { b.classList.add('ok'); clearTimeout(b.okt); b.okt = setTimeout(() => b.classList.remove('ok'), ms); };

/* ---------- напред идва отдясно, назад се връща отляво ---------- */
const stepOf = h => h == 'plashtane' || /^ali-poruchka-/.test(h) ? 1 : /^(poruchka|ali-konflikt)-/.test(h) ? 2 : 0;
function stepIn(h, from, adm) {
  const a = stepOf(h), b = stepOf(from), d = Math.sign(a - b); if (!d || adm != /^ali/.test(from) || adm && !(a && b)) return;
  for (const e of adm ? [$('page').querySelector('.amn')] : $('page').children) mv(e, [{ transform: `translateX(${d * 40}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 });
}
// един ред се сменя с друг и височината се движи плавно
function swapRow(o, n) { const h = o.offsetHeight; o.replaceWith(n); const h1 = n.offsetHeight; mv(n, [{ height: h + 'px', overflow: 'hidden', opacity: .2 }, { height: h1 + 'px', overflow: 'hidden', opacity: 1 }], { duration: 240 }); }
function dropRow(e, end) { const a = mv(e, [{ height: e.offsetHeight + 'px', opacity: 1, overflow: 'hidden' }, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }], { duration: 220 }); const f = () => { e.remove(); end?.(); }; if (a) a.onfinish = f; else f(); }
