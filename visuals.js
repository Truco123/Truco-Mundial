// Mazo en pixel art (64x96), efectos y mejoras visuales
const K = '#1b1020';
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// Pinta píxel por píxel lo que devuelva f(u,v), con u y v entre -1 y 1, y le agrega contorno
function sprite(w, h, f) {
  const c = lienzo(w + 2, h + 2), x = c.getContext('2d'), m = [];
  for (let j = 0; j < h + 2; j++) for (let i = 0; i < w + 2; i++) m.push(i && j && i <= w && j <= h ? f((i - .5) / w * 2 - 1, (j - .5) / h * 2 - 1) : null);
  m.forEach((col, p) => {
    const i = p % (w + 2), j = p / (w + 2) | 0;
    if (!col && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= 0 && i + a < w + 2 && m[p + a + b * (w + 2)])) col = K;
    if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
  });
  return c;
}
const luz = (u, a, b, c) => u < -.06 ? a : u < .12 ? b : c;
const PALOS = {
  o: (u, v) => { const r = Math.hypot(u, v); if (r > 1) return null; if (r > .82 || (r > .5 && r < .64)) return '#b56a00'; if (r < .24) return '#c2261b'; if (r > .66 && Math.sin(Math.atan2(v, u) * 12) > .3) return '#e89a00'; return luz((u + v) / 2, '#fff29a', '#ffcf1f', '#f0a800'); },
  c: (u, v) => { const a = Math.abs(u); if (v < -.68) return a < .95 ? luz(u, '#ffe680', '#ffc61a', '#c98700') : null; if (v < .1) return a < .88 * Math.sqrt(Math.max(0, 1 - ((v + .68) / .82) ** 2)) ? (v > -.42 && v < -.26 ? '#ffc61a' : luz(u, '#ff6a52', '#d92d20', '#96160f')) : null; if (v < .66) return a < (Math.abs(v - .38) < .12 ? .3 : .14) ? luz(u, '#ffe680', '#ffc61a', '#c98700') : null; return a < .3 + (v - .66) * 1.7 ? luz(u, '#ff6a52', '#d92d20', '#96160f') : null; },
  e: (u, v) => { const a = Math.abs(u); if (v < .38) return a < Math.min(.26, (v + 1) * .8) ? (a < .05 ? '#4a6fa8' : luz(u, '#ffffff', '#cfe3ff', '#7fa6d9')) : null; if (v < .54) return a < .8 ? luz(u, '#ffe680', '#ffc61a', '#c98700') : null; if (v < .8) return a < .15 ? (Math.floor(v * 16) % 2 ? '#d92d20' : '#96160f') : null; return Math.hypot(u, (v - .89) * 2.4) < .26 ? '#ffc61a' : null; },
  b: (u, v) => { const x = u + v * .14, w = .34 - v * .14 + Math.sin(v * 11) * .05; for (const [a, b] of [[-.48, -.5], [.5, -.12], [-.4, .34]]) if (Math.hypot(u - a, (v - b) * 1.6) < .24) return u < a ? '#7fd13b' : '#2f8a2a'; if (Math.abs(x) > w || Math.abs(v) > .97) return null; if (v < -.82 || v > .84) return '#e8b96a'; if (Math.sin(v * 23 + x * 9) > .93) return '#1f5c1d'; return luz(x, '#8ee04a', '#46a832', '#24701f'); },
};
function figura(n, palo) {
  const ropa = { o: ['#d92d20', '#ffc61a'], c: ['#1d4fb8', '#d92d20'], e: ['#14853f', '#1d4fb8'], b: ['#d92d20', '#14853f'] }[palo];
  const c = lienzo(40, 66), x = c.getContext('2d');
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const O = (col, cx, cy, rx, ry) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); R(col, cx - w, cy + j, w * 2 + 1, 1); } };
  const persona = (cx, y) => {
    for (let j = 0; j < 20; j++) R(ropa[0], cx - 5 - (j / 4 | 0), y + 14 + j, 11 + 2 * (j / 4 | 0), 1);
    R(ropa[1], cx - 1, y + 14, 3, 20); R(ropa[1], cx - 9, y + 32, 19, 2); R(K, cx - 6, y + 24, 13, 1);
    O('#f2c396', cx, y + 9, 5, 5); R(K, cx - 2, y + 8, 1, 2); R(K, cx + 2, y + 8, 1, 2); R('#c4705a', cx - 1, y + 12, 3, 1);
    R('#7a4420', cx - 6, y + 6, 2, 9); R('#7a4420', cx + 5, y + 6, 2, 9);
    if (n == 12) { R('#ffc61a', cx - 6, y + 1, 13, 4); for (const d of [-6, -1, 4]) R('#ffc61a', cx + d, y - 3, 3, 4); R('#d92d20', cx - 1, y + 2, 3, 2); R('#e8e8f0', cx - 4, y + 13, 9, 6); R('#e8e8f0', cx - 2, y + 19, 5, 3); }
    else { O(ropa[1], cx, y + 3, 7, 2); R(ropa[0], cx - 4, y - 1, 9, 4); R('#ffffff', cx + 4, y - 4, 2, 5); }
  };
  if (n == 11) {
    for (const [a, h] of [[7, 14], [13, 11], [25, 14], [31, 10]]) { R('#d8d2c8', a, 48, 3, h); R('#5a3a24', a, 48 + h, 4, 3); }
    O('#f4f0e8', 20, 43, 15, 8); for (let j = 0; j < 17; j++) R('#f4f0e8', 27 + (j / 4 | 0), 42 - j, 9, 1);
    O('#f4f0e8', 33, 25, 6, 4); R('#f4f0e8', 29, 18, 2, 5); R(K, 33, 23, 2, 2); R('#8a5a30', 27, 24, 4, 16); R('#8a5a30', 3, 40, 4, 14);
    persona(16, 6); R(ropa[1], 9, 38, 15, 5); R('#5a3a24', 19, 42, 4, 9);
  } else { R(ropa[1], 14, 47, 5, 14); R(ropa[1], 22, 47, 5, 14); R('#5a3a24', 12, 60, 7, 4); R('#5a3a24', 22, 60, 7, 4); persona(20, 14); }
  const d = x.getImageData(0, 0, 40, 66).data;
  return sprite(40, 66, (u, v) => { const i = ((Math.min(65, (v + 1) * 33 | 0)) * 40 + Math.min(39, (u + 1) * 20 | 0)) * 4; return d[i + 3] ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : null; });
}
const CIFRA = '111101101101111 010110010010111 111001111100111 111001111001111 101101111001001 111100111001111 111100111101111 111001001001001'.split(' ');
const SITIOS = { 2: [[32, 28], [32, 68]], 3: [[32, 22], [32, 48], [32, 74]], 4: [[21, 28], [43, 28], [21, 68], [43, 68]], 5: [[20, 24], [44, 24], [32, 48], [20, 72], [44, 72]], 6: [[21, 23], [43, 23], [21, 48], [43, 48], [21, 73], [43, 73]], 7: [[20, 21], [44, 21], [32, 35], [20, 49], [44, 49], [20, 74], [44, 74]] };
const CACHE = {};
function dibujar(k, skin, funda) {
  const c = lienzo(64, 96), x = c.getContext('2d'), R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const caja = (col, m) => { R(col, m + 2, m, 60 - 2 * m, 96 - 2 * m); R(col, m, m + 2, 64 - 2 * m, 92 - 2 * m); };
  caja(K, 0);
  if (!k) {
    const f = FUNDA[funda], col = f ? f[0] : SKIN[skin][1], det = f ? f[1] : SKIN[skin][2];
    caja(det, 2); caja(col, 4);
    for (let j = 7; j < 89; j++) for (let i = 7; i < 57; i++) { const a = (i + j) % 10, b = (i - j + 100) % 10; if (!a || !b) R(det + '88', i, j, 1, 1); else if (a == 5 && b == 5) R(det, i, j, 1, 1); }
    x.drawImage(sprite(26, 26, (u, v) => Math.abs(u) + Math.abs(v) > 1 ? null : Math.abs(u) + Math.abs(v) > .72 ? det : col), 18, 34);
    x.drawImage(sprite(12, 12, PALOS.o), 25, 41);
    return c.toDataURL();
  }
  const bg = SKIN[skin][0];
  caja(bg, 1); R('#ffffff99', 3, 3, 58, 2); R('#00000014', 3, 88, 58, 5);
  // marco con la "pinta": copas 1 corte, espadas 2, bastos 3
  const marco = { o: '#c98700', c: '#c2261b', e: '#2b62b0', b: '#2f8a2a' }[k.p];
  R(marco, 6, 5, 52, 1); R(marco, 6, 90, 52, 1); R(marco, 6, 5, 1, 86); R(marco, 57, 5, 1, 86);
  const cortes = { o: 0, c: 1, e: 2, b: 3 }[k.p];
  for (let i = 0; i < cortes; i++) { const a = 32 - cortes * 5 + i * 10 + 2; R(bg, a, 5, 5, 1); R(bg, a, 90, 5, 1); }
  const poner = (w, h, cx, cy) => x.drawImage(sprite(w, h, PALOS[k.p]), cx - (w >> 1) - 1, cy - (h >> 1) - 1);
  const alto = k.p == 'e' || k.p == 'b';
  if (k.n == 1) {
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; R(i % 2 ? '#2f8a2a' : '#8ee04a', 30 + Math.cos(a) * 22 | 0, 46 + Math.sin(a) * 30 | 0, 4, 3); }
    poner(alto ? 24 : 36, alto ? 74 : k.p == 'c' ? 54 : 36, 32, 48); R(K, 13, 70, 38, 9); R('#d92d20', 14, 71, 36, 7); R('#ffc61a', 18, 74, 28, 1);
  } else if (k.n < 8) {
    const t = k.n < 4 ? 20 : k.n < 6 ? 17 : 15;
    for (const [a, b] of SITIOS[k.n]) poner(alto ? t * .65 | 0 : t, alto ? t + 6 : t, a, b);
  } else {
    R('#00000022', 14, 80, 36, 5); x.drawImage(figura(k.n, k.p), 11, 17); poner(alto ? 10 : 15, alto ? 22 : 15, 49, k.p == 'o' ? 24 : 28);
  }
  const num = (rot) => { x.save(); if (rot) { x.translate(64, 96); x.rotate(Math.PI); } R(bg, 4, 4, String(k.n).length * 8 + 3, 13); [...String(k.n)].forEach((d, j) => [...CIFRA[d]].forEach((p, i) => +p && R(K, 6 + j * 8 + (i % 3) * 2, 6 + (i / 3 | 0) * 2, 2, 2))); x.restore(); };
  num(false); num(true);
  return c.toDataURL();
}
card = function (k, sk, fd) {
  const skin = sk || SH.sel.carta, funda = fd || SH.sel.funda, key = (k ? k.n + k.p : 'x' + funda) + skin;
  CACHE[key] = CACHE[key] || dibujar(k, skin, funda);
  const brava = k && (k.n == 1 && (k.p == 'e' || k.p == 'b') || k.n == 7 && (k.p == 'e' || k.p == 'o'));
  return `<img class="c${brava ? ' brava' : ''}" alt="${k ? k.n + ' de ' + NOM[k.p] : 'carta tapada'}" src="${CACHE[key]}">`;
};
// ===== Efectos =====
document.head.insertAdjacentHTML('beforeend', `<style>
img.c{image-rendering:pixelated;border-radius:6px;filter:drop-shadow(0 4px 3px #0007)}
button.n img{transition:transform .15s,filter .15s}button.n:hover img,button.n:focus-visible img{transform:translateY(-12px) rotate(-3deg) scale(1.08);filter:drop-shadow(0 12px 8px #0009)}
img.brava{animation:brillo 1.6s ease-in-out infinite}.entra{animation:entrar .35s ease-out}
body{background-image:radial-gradient(circle at 50% 0,#ffffff22,transparent 60%)}
.mesa{box-shadow:inset 0 0 50px #000a,0 0 0 3px var(--so),0 8px 20px #0008;border-radius:18px}
.hero{position:relative;overflow:hidden}.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,#fff5 50%,transparent 60%);transform:translateX(-100%);animation:barrido 4s infinite}
button{border-radius:8px;transition:filter .15s,transform .1s}button:hover{filter:brightness(1.15)}
.tile{background:linear-gradient(160deg,#fff6,transparent 45%),var(--so);text-shadow:1px 1px #fff8}.tile:hover{transform:translateY(-4px)}
.items .gbox{border:3px solid #c98700;border-radius:12px;background:radial-gradient(circle at 50% 30%,#fff,#e9d9a8);box-shadow:0 4px 10px #0006;transition:transform .15s}.items .gbox:hover{transform:translateY(-4px)}.items .mesa{box-shadow:none}
.cartel{position:fixed;inset:35% 0 auto;z-index:30;pointer-events:none;text-align:center;font-size:26px;color:#ffd100;text-shadow:3px 3px #1b1020,-3px -3px #c2261b;animation:cartel 1.2s forwards}
.papel{position:fixed;top:-10px;width:8px;height:12px;z-index:29;pointer-events:none;animation:caer 2.6s linear forwards}
.temblor{animation:temblor .4s}
@keyframes entrar{from{opacity:0;transform:translateY(-40px) rotate(12deg) scale(1.3)}}
@keyframes brillo{50%{filter:drop-shadow(0 0 9px #ffd100)}}
@keyframes barrido{40%,100%{transform:translateX(100%)}}
@keyframes cartel{0%{transform:scale(.2);opacity:0}20%{transform:scale(1.25);opacity:1}80%{opacity:1}100%{transform:scale(1) translateY(-30px);opacity:0}}
@keyframes caer{to{transform:translateY(105vh) rotate(720deg)}}
@keyframes temblor{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
@media(prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}}
</style>`);
function temporal(clase, texto, ms) { const d = document.createElement('div'); d.className = clase; d.textContent = texto; document.body.appendChild(d); setTimeout(() => d.remove(), ms); return d; }
let antes = [], ultima = '', fiesta = false;
new MutationObserver(() => {
  const app = document.getElementById('app'), restan = [...antes];
  antes = [...app.querySelectorAll('img.c')].map(i => { const n = restan.indexOf(i.src); if (n < 0) i.classList.add('entra'); else restan.splice(n, 1); return i.src; });
  const log = app.querySelector('.mesa ~ .log'), linea = log ? log.innerText.trim().split('\n').pop() : '';
  const canto = linea.match(/: (Envido|Real envido|Falta envido|Truco|Retruco|Vale cuatro|Quiero|No quiero|¡Flor!)/);
  if (canto && linea !== ultima) { temporal('cartel', '¡' + canto[1].replace(/[¡!]/g, '') + '!', 1200); if (/Falta|Vale/.test(canto[1])) { app.classList.add('temblor'); setTimeout(() => app.classList.remove('temblor'), 400); } }
  ultima = linea;
  const gano = /¡Ganaste|¡Ganaron|¡Campeón/.test(app.innerText);
  if (gano && !fiesta) for (let i = 0; i < 80; i++) { const p = temporal('papel', '', 4000); p.style.cssText = `left:${Math.random() * 100}%;background:${['#ffd100', '#75aadb', '#ffffff', '#d92d20'][i % 4]};animation-delay:${Math.random()}s`; }
  fiesta = gano;
}).observe(document.getElementById('app'), { childList: true });
