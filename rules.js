// Reglas ilustradas con las cartas del mazo elegido
(() => {
  const caja = [...document.querySelectorAll('details')].find(d => d.textContent.includes('Reglas del truco'));
  if (!caja) return;
  const c = (...l) => l.map(t => card({ n: +t.slice(0, -1), p: t.slice(-1) })).join('');
  const bloque = (t, h) => `<div class="rg"><h2>${t}</h2>${h}</div>`, fila = (n, h) => `<div class="rf"><b>${n}</b><div>${h}</div></div>`;
  const paso = l => `<div class="rp">${l.map(([n, p]) => `<span>${n}<b>${p}</b></span>`).join('➜')}</div>`;
  const dibujar = () => caja.innerHTML = `<summary>Reglas del truco argentino</summary>` +
    bloque('El objetivo', `<p>Tres cartas cada uno, mejor de tres bazas. Gana quien llega a 15 o 30 puntos (7 en Fast).</p>`) +
    bloque('Qué carta mata a cuál', [['1e'], ['1b'], ['7e'], ['7o'], ['3e', '3b', '3o', '3c'], ['2e', '2b', '2o', '2c'], ['1o', '1c'], ['12e', '12b', '12o', '12c'], ['11e', '11b', '11o', '11c'], ['10e', '10b', '10o', '10c'], ['7b', '7c'], ['6o', '6c'], ['5e', '5b'], ['4o', '4c']].map((l, i) => fila(i + 1, c(...l))).join('') + '<p>1 es la más fuerte. Las de una misma fila empatan.</p>') +
    bloque('Truco', paso([['Truco', 2], ['Retruco', 3], ['Vale cuatro', 4]]) + '<p>Si decís “no quiero”, el rival suma el nivel anterior. Solo sube quien dijo “quiero”.</p>') +
    bloque('Envido', paso([['Envido', 2], ['Real envido', 3], ['Falta envido', '★']]) + fila('33', c('7e', '6e') + ' 20 + 7 + 6') + fila('20', c('12o', '11o') + ' las figuras valen 0') + fila('7', c('7c', '4b') + ' distinto palo: la más alta') + '<p>Se canta en la primera baza. “El envido está primero”. Empate: gana la mano.</p>') +
    bloque('Pardas', fila('1ª', 'Si empatan la primera, define la segunda.') + fila('2ª', 'Si empata la segunda o tercera, gana quien ganó la primera.') + fila('3', 'Si empatan las tres, gana la mano.')) +
    bloque('Flor (opcional)', `<div class="rf"><b>3</b><div>${c('5o', '6o', '12o')}</div></div><p>Tres del mismo palo: 3 puntos y anula el envido. Si ambos tienen, la mayor se lleva 6.</p>`);
  dibujar();
  caja.addEventListener('toggle', () => caja.open && dibujar());
  document.head.insertAdjacentHTML('beforeend', `<style>.rg{background:#14213d;color:#fff;border:3px solid #ffd100;border-radius:10px;padding:8px;margin:8px 0}.rf{display:flex;gap:8px;align-items:center;margin:4px 0}.rf>b{min-width:24px;color:#ffd100}.rf div{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.rg img.c{width:37px;height:auto;image-rendering:auto;animation:none}.rp{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.rp span{background:#ffd100;color:#111;border-radius:6px;padding:6px;text-align:center}.rp b{display:block;font-size:16px}</style>`);
})();
