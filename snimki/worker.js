// Маха фона и изостря снимката. Всичко става тук, в телефона: снимките не се качват никъде.
import * as ort from './ort.js';
const OUT = 1200;            // готовата снимка е квадрат 1200 x 1200
const FILL = 0.84;           // каква част от квадрата заема стоката
const BG = [239, 239, 237];  // фонът на магазина (#efefed)
let session, light = false;

const send = (m, t) => postMessage(m, t || []);

async function bytes(names) {
  const res = await Promise.all(names.map(n => fetch(n)));
  const bad = res.find(r => !r.ok); if (bad) throw new Error('Не се зареди ' + bad.url.split('/').pop());
  let got = 0; const out = [];
  for (const r of res) {
    const parts = []; let n = 0;
    if (r.body) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got += value.length; send({ type: 'load', got }); } }
    else { const b = new Uint8Array(await r.arrayBuffer()); parts.push(b); n = b.length; }
    const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } out.push(all);
  }
  return out;
}
async function start(useLight) {
  light = useLight;
  const [wasm, ...model] = await bytes(['ort-wasm.bin', ...(light ? ['light.bin'] : ['model-0.bin', 'model-1.bin'])]);
  ort.env.wasm.wasmBinary = wasm.buffer;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  const whole = new Uint8Array(model.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p of model) { whole.set(p, o); o += p.length; }
  session = await ort.InferenceSession.create(whole, { executionProviders: ['wasm'], enableCpuMemArena: false, enableMemPattern: false });
  send({ type: 'ready', light });
}

/* ---------- помощни сметки ---------- */
// намалява или увеличава част от снимката; каналите са поотделно
function resample(src, sw, sh, ch, x0, y0, cw, chh, dw, dh) {
  const axis = (n, off, len, max) => { const s = len / n, r = Math.max(1, s), t = []; for (let i = 0; i < n; i++) { const c = off + (i + .5) * s - .5; const a = Math.ceil(c - r), b = Math.floor(c + r), w = []; let sum = 0; for (let k = a; k <= b; k++) { const q = Math.max(0, 1 - Math.abs(k - c) / r); w.push(q); sum += q; } t.push([a, w.map(q => q / (sum || 1)), max]); } return t; };
  const X = axis(dw, x0, cw, sw - 1), Y = axis(dh, y0, chh, sh - 1), ya = Math.max(0, Math.floor(y0) - 3), yb = Math.min(sh - 1, Math.ceil(y0 + chh) + 3);
  const rows = Math.max(1, yb - ya + 1), tmp = new Float32Array(rows * dw * ch), out = new Float32Array(dw * dh * ch);
  for (let y = 0; y < rows; y++) for (let x = 0; x < dw; x++) { const [a, w] = X[x]; for (let k = 0; k < w.length; k++) { let sx = a + k; sx = sx < 0 ? 0 : sx > sw - 1 ? sw - 1 : sx; const p = ((y + ya) * sw + sx) * src.step, q = (y * dw + x) * ch; for (let c = 0; c < ch; c++) tmp[q + c] += src.d[p + c] * w[k]; } }
  for (let y = 0; y < dh; y++) { const [a, w] = Y[y]; for (let k = 0; k < w.length; k++) { let sy = a + k - ya; sy = sy < 0 ? 0 : sy > rows - 1 ? rows - 1 : sy; const p = sy * dw * ch, q = y * dw * ch, g = w[k]; if (g) for (let i = 0; i < dw * ch; i++) out[q + i] += tmp[p + i] * g; } }
  return out;
}
function box(a, w, h, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; const q = y * w; for (let x = 0; x < Math.min(r, w); x++) { s += a[q + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { s += a[q + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[q + x - r - 1]; n--; } t[q + x] = s / n; } }
  const s = new Float32Array(w); let n = 0; for (let y = 0; y < Math.min(r, h); y++) { n++; for (let x = 0; x < w; x++) s[x] += t[y * w + x]; }
  for (let y = 0; y < h; y++) { if (y + r < h) { n++; for (let x = 0; x < w; x++) s[x] += t[(y + r) * w + x]; } if (y - r - 1 >= 0) { n--; for (let x = 0; x < w; x++) s[x] -= t[(y - r - 1) * w + x]; } for (let x = 0; x < w; x++) o[y * w + x] = s[x] / n; }
  return o;
}
const soft = (a, w, h, r) => box(box(a, w, h, r), w, h, r);
const luma = (rgb, n) => { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = .299 * rgb[i * 3] + .587 * rgb[i * 3 + 1] + .114 * rgb[i * 3 + 2]; return l; };
const pct = (l, p, ok) => { const H = new Uint32Array(256); let n = 0; for (let i = 0; i < l.length; i++) if (!ok || ok[i] > .9) { H[l[i] < 0 ? 0 : l[i] > 255 ? 255 : l[i] | 0]++; n++; } let s = 0; for (let v = 0; v < 256; v++) { s += H[v]; if (s >= n * p) return v; } return 255; };
const step = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };

// по-светла и по-ясна, без да се сменят цветовете: към трите канала се добавя едно и също
function clear(rgb, w, h, white, mask, power) {
  const n = w * h, gain = Math.min(1.9, Math.max(1, 246 / Math.max(white, 1)));
  if (gain > 1.01) for (let i = 0; i < n * 3; i++) { const v = rgb[i] * gain; rgb[i] = v > 235 ? 235 + (v - 235) * .45 : v; }
  const L = luma(rgb, n), f = soft(L, w, h, 1), g = soft(L, w, h, 14);
  for (let i = 0; i < n; i++) { let d = L[i] - f[i]; d = Math.abs(d) < 1.2 ? 0 : d; let add = d * 1.15 * power + (L[i] - g[i]) * .16 * power; if (mask) add *= step(.75, 1, mask[i]); add = Math.max(-46, Math.min(46, add)); rgb[i * 3] += add; rgb[i * 3 + 1] += add; rgb[i * 3 + 2] += add; }
  return gain;
}
// колко е рязка снимката: разлика между съседни точки там, където има ръбове
function edge(l, w, h, ok) { const v = []; for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x += 2) { const i = y * w + x; if (ok && ok[i] < .97) continue; const near = Math.abs(l[i + 1] - l[i - 1]) + Math.abs(l[i + w] - l[i - w]), far = Math.abs(l[i + 2] - l[i - 2]) + Math.abs(l[i + 2 * w] - l[i - 2 * w]); if (far > 24) v.push(near / far); } if (v.length < 60) return null; v.sort((a, b) => a - b); return v[v.length * .75 | 0]; }

function islands(m, S) { // маха дребните парчета, които не са от стоката
  const lab = new Int32Array(S * S), size = [0]; let k = 0; const st = [];
  for (let i = 0; i < S * S; i++) if (m[i] > .5 && !lab[i]) { k++; let n = 0; st.push(i); lab[i] = k; while (st.length) { const p = st.pop(); n++; const x = p % S; for (const q of [p - 1, p + 1, p - S, p + S]) if (q >= 0 && q < S * S && Math.abs(q % S - x) < 2 && m[q] > .5 && !lab[q]) { lab[q] = k; st.push(q); } } size.push(n); }
  const top = Math.max(...size), keep = new Float32Array(S * S); for (let i = 0; i < S * S; i++) if (lab[i] && size[lab[i]] >= top * .04) keep[i] = 1;
  const near = box(keep, S, S, 5); for (let i = 0; i < S * S; i++) if (near[i] < 1e-4) m[i] = 0; return top / (S * S);
}
const pack = (rgb, a, w, h) => { const o = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { o[i * 4] = rgb[i * 3]; o[i * 4 + 1] = rgb[i * 3 + 1]; o[i * 4 + 2] = rgb[i * 3 + 2]; o[i * 4 + 3] = a ? a[i] * 255 : 255; } return o; };

const kept = {};  // последният резултат за всяко място, за да може да се поправя с пръст
async function cut({ id, slot, buf, w, h, sheet }) {
  const src = { d: new Uint8ClampedArray(buf), step: 4 }, S = light ? 320 : 1024, t0 = performance.now(), warn = [];
  // 1. кое е стока и кое е фон
  const small = resample(src, w, h, 3, 0, 0, w, h, S, S), x = new Float32Array(3 * S * S), mean = light ? [.485, .456, .406] : [.5, .5, .5], std = light ? [.229, .224, .225] : [1, 1, 1];
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) x[c * S * S + i] = (small[i * 3 + c] / 255 - mean[c]) / std[c];
  const res = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, S, S]) }), y = res[session.outputNames[0]].data;
  let lo = 1, hi = 0; for (let i = 0; i < S * S; i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; } const m = new Float32Array(S * S); for (let i = 0; i < S * S; i++) m[i] = (y[i] - lo) / (hi - lo + 1e-6);
  const area = islands(m, S);
  let ax = S, ay = S, bx = -1, by = -1; for (let i = 0; i < S * S; i++) if (m[i] > .4) { const X = i % S, Y = i / S | 0; if (X < ax) ax = X; if (X > bx) bx = X; if (Y < ay) ay = Y; if (Y > by) by = Y; }
  if (bx < 0 || area < .004) { send({ type: 'fail', id, slot, text: 'Не намирам стоката на тази снимка. Снимай я по-отблизо и на по-чист фон.' }); return; }
  const e = S * .004; if (ax < e || ay < e || bx > S - 1 - e || by > S - 1 - e) warn.push('Част от стоката излиза извън кадъра. Отдръпни се малко.');
  // 2. изрязване и поставяне в средата на квадрата
  const px = ax / S * w, py = ay / S * h, pw = (bx - ax + 1) / S * w, ph = (by - ay + 1) / S * h, side = Math.max(pw, ph) / FILL, ox = px + pw / 2 - side / 2, oy = py + ph / 2 - side / 2, N = OUT * OUT;
  if (OUT / side > 1.7) warn.push('Стоката е малка в кадъра. Снимай по-отблизо, ще стане по-ясна.');
  const rgb = resample(src, w, h, 3, ox, oy, side, side, OUT, OUT), a0 = resample({ d: m, step: 1 }, S, S, 1, ox / w * S, oy / h * S, side / w * S, side / h * S, OUT, OUT);
  for (let yy = 0; yy < OUT; yy++) { const sy = oy + (yy + .5) * side / OUT; for (let xx = 0; xx < OUT; xx++) { const sx = ox + (xx + .5) * side / OUT; if (sx < 0 || sy < 0 || sx > w || sy > h) a0[yy * OUT + xx] = 0; } }
  const before = pack(rgb, null, OUT, OUT);
  for (let yy = 0; yy < OUT; yy++) { const sy = oy + (yy + .5) * side / OUT; for (let xx = 0; xx < OUT; xx++) { const sx = ox + (xx + .5) * side / OUT; if (sx < 0 || sy < 0 || sx > w || sy > h) before.set([226, 226, 222], (yy * OUT + xx) * 4); } }
  // 3. ръбът на стоката се напасва към истинския ръб в снимката
  const G = luma(rgb, N); for (let i = 0; i < N; i++) G[i] /= 255; const r = 6, mg = box(G, OUT, OUT, r), ma = box(a0, OUT, OUT, r), gg = new Float32Array(N), ga = new Float32Array(N); for (let i = 0; i < N; i++) { gg[i] = G[i] * G[i]; ga[i] = G[i] * a0[i]; }
  const vg = box(gg, OUT, OUT, r), cv = box(ga, OUT, OUT, r); for (let i = 0; i < N; i++) { const k = (cv[i] - mg[i] * ma[i]) / (vg[i] - mg[i] * mg[i] + .0015); gg[i] = k; ga[i] = ma[i] - k * mg[i]; }
  const mk = box(gg, OUT, OUT, r), mb = box(ga, OUT, OUT, r), al = new Float32Array(N); for (let i = 0; i < N; i++) { const q = mk[i] * G[i] + mb[i], k = a0[i] > .97 ? 1 : a0[i] < .03 ? 0 : .5 * q + .5 * a0[i]; al[i] = step(.2, .82, k); }
  // 4. бялото да е бяло, ако е снимано на бял лист
  const L = luma(rgb, N); if (sheet) { let R = 0, Gg = 0, B = 0, n = 0; for (let i = 0; i < N; i += 3) if (al[i] < .02 && L[i] > 105) { R += rgb[i * 3]; Gg += rgb[i * 3 + 1]; B += rgb[i * 3 + 2]; n++; } if (n > 4000) { const avg = (R + Gg + B) / 3, k = [R, Gg, B].map(v => 1 + (avg / v - 1) * .9), tint = 1 - Math.min(R, Gg, B) / Math.max(R, Gg, B); if (tint > .45) warn.push('Фонът не изглежда бял, затова цветовете останаха, както са.'); else for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] *= k[c]; } }
  const sharp = edge(L, OUT, OUT, al), white = Math.max(pct(luma(small, S * S), .985), pct(L, .985, al));
  // 5. без цвят от стария фон по ръба
  const f = [0, 1, 2].map(c => { const p = new Float32Array(N); for (let i = 0; i < N; i++) p[i] = al[i] > .96 ? rgb[i * 3 + c] : 0; return box(p, OUT, OUT, 7); }), q = new Float32Array(N); for (let i = 0; i < N; i++) q[i] = al[i] > .96 ? 1 : 0; const qq = box(q, OUT, OUT, 7);
  for (let i = 0; i < N; i++) if (al[i] > 0 && al[i] <= .96 && qq[i] > .02) for (let c = 0; c < 3; c++) { const t = 1 - al[i] * .6; rgb[i * 3 + c] = rgb[i * 3 + c] * (1 - t) + f[c][i] / qq[i] * t; }
  // 6. светлина и яснота
  clear(rgb, OUT, OUT, white, al, 1);
  if (white < 120) warn.push('Снимката е тъмна. Снимай до прозорец или светни още една лампа.');
  if (sharp !== null && OUT / side < 1.7 && sharp < .515) warn.push('Снимката е размазана. Избърши камерата, дръж телефона с две ръце и снимай пак.');
  kept[slot] = { rgb, al, first: al.slice() };
  const o = compose(rgb, al);
  send({ type: 'done', id, slot, w: OUT, h: OUT, before, ...o, warn, sharp, white, sec: (performance.now() - t0) / 1000 }, [before.buffer, o.clean.buffer, o.shop.buffer]);
}
// мека сянка и фонът на магазина
function compose(rgb, al) {
  const N = OUT * OUT, clean = pack(rgb, al, OUT, OUT), s1 = soft(al, OUT, OUT, 26), s2 = soft(al, OUT, OUT, 8), shop = new Uint8ClampedArray(N * 4);
  for (let yy = 0; yy < OUT; yy++) for (let xx = 0; xx < OUT; xx++) { const i = yy * OUT + xx, u = yy >= 26 ? s1[i - 26 * OUT] : 0, v = yy >= 8 ? s2[i - 8 * OUT] : 0, k = 1 - Math.min(.32, u * .2 + v * .12), A = al[i]; for (let c = 0; c < 3; c++) shop[i * 4 + c] = rgb[i * 3 + c] * A + BG[c] * k * (1 - A); shop[i * 4 + 3] = 255; }
  return { clean, shop };
}
// поправка с пръст: маха или връща това, през което мине
function brush({ slot, pts, r, mode }) {
  const k = kept[slot]; if (!k) return;
  if (mode === 'reset') k.al.set(k.first);
  else for (let j = 0; j < pts.length; j++) {
    const [x1, y1] = pts[Math.max(0, j - 1)], [x2, y2] = pts[j], d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / (r * .4)));
    for (let q = 1; q <= n; q++) { const cx = x1 + (x2 - x1) * q / n, cy = y1 + (y2 - y1) * q / n; for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(OUT - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(OUT - 1, cx + r); x++) { const f = 1 - step(r - 3, r, Math.hypot(x - cx, y - cy)), i = y * OUT + x; k.al[i] = mode === 'on' ? Math.max(k.al[i], f) : Math.min(k.al[i], 1 - f); } }
  }
  const o = compose(k.rgb, k.al); send({ type: 'fixed', slot, w: OUT, h: OUT, ...o }, [o.clean.buffer, o.shop.buffer]);
}
// снимка 3: фонът остава, само светлина и яснота
function use({ id, slot, buf, w, h }) {
  const t0 = performance.now(), warn = [], k = Math.min(1, 1500 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), rgb = resample({ d: new Uint8ClampedArray(buf), step: 4 }, w, h, 3, 0, 0, w, h, W, H), before = pack(rgb, null, W, H), L = luma(rgb, W * H), white = pct(L, .985), sharp = edge(L, W, H);
  clear(rgb, W, H, white, null, .8);
  if (white < 120) warn.push('Снимката е тъмна. Снимай през деня или на по-силна светлина.');
  if (sharp !== null && sharp < .515) warn.push('Снимката е размазана. Дръж телефона с две ръце и снимай пак.');
  const shop = pack(rgb, null, W, H); send({ type: 'done', id, slot, w: W, h: H, before, shop, warn, sharp, white, sec: (performance.now() - t0) / 1000 }, [before.buffer, shop.buffer]);
}
let line = Promise.resolve();
onmessage = ({ data: d }) => {
  if (d.type === 'start') line = line.then(() => start(d.light)).catch(e => send({ type: 'broken', text: String(e.message || e) }));
  if (d.type === 'brush') brush(d);
  if (d.type === 'use') { try { use(d); } catch (e) { send({ type: 'fail', id: d.id, slot: d.slot, text: 'Нещо се обърка със снимката. Опитай пак.' }); } }
  if (d.type === 'cut') line = line.then(() => cut(d)).catch(e => send({ type: 'fail', id: d.id, slot: d.slot, text: 'Телефонът не успя да обработи снимката. Затвори другите приложения и опитай пак.', why: String(e.message || e) }));
};
