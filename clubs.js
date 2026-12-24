// Ordena por país los clubes de Libertadores y Champions y quita los repetidos
const LIBC=["BRA", "PER", "BOL", "BRA", "ECU", "PAR", "ARG", "BRA", "CHI", "COL", "CHI", "BOL", "BRA", "ARG", "VEN", "ARG", "BRA", "URU", "PAR", "PER", "PAR", "MEX", "VEN", "BRA", "URU", "ARG", "MEX", "ECU", "COL", "CHI", "ARG", "URU", "ECU", "MEX", "BRA", "PER", "ARG", "BRA", "BRA", "CHI", "COL", "MEX", "BOL", "PER", "COL", "COL", "PAR", "VEN", "ARG", "VEN", "BRA", "CHI", "PER", "BRA", "BRA", "ARG", "ECU", "COL", "CHI", "BRA", "MEX", "MEX", "VEN", "MEX", "CHI", "URU", "ARG", "VEN", "BOL", "URU", "CHI", "MEX", "ARG", "ARG", "ARG", "PAR", "VEN", "ARG", "ARG", "PER", "ECU", "ECU", "MEX", "CHI", "COL", "BOL", "ARG", "BOL", "VEN", "BRA", "VEN", "ECU", "ARG", "CHI", "PER", "COL", "VEN", "ARG", "BOL", "URU", "ARG", "CHI", "VEN", "BOL", "BRA", "BRA", "BRA", "ARG", "ARG", "ARG", "ECU", "BRA", "VEN", "URU", "ARG", "COL", "ECU", "BRA", "CHI", "BRA", "PER", "BRA", "COL", "CHI", "URU", "BRA", "BRA", "PAR", "PAR", "BRA", "ARG", "BRA", "COL", "ARG", "ARG", "VEN", "COL", "BRA", "BOL", "ARG", "BRA", "ARG", "BRA", "COL", "CHI", "BRA", "PER", "VEN", "ARG", "COL"];
const norma = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(lp\)/, 'la plata').replace('athletico', 'atletico').replace('brujas', 'brugge').replace(/\b(club|ca|cd|cf|fc|sc|ac|de|aa|cs|cr|se|ec|ce|red bull)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(paranaense|mineiro)$/, 'atletico $1');
const igual = (a, b) => a === b || a.startsWith(b + ' ');
const EXTRAS = {}, vistos = {};
const DOMESTICO = { ARG: CLUBS[6], BRA: CLUBS[5] };
LIBT.forEach((i, k) => {
  const c = LIBC[k], n = norma(T[i].n);
  if ((DOMESTICO[c] || []).some(j => igual(n, norma(T[j].n)))) return;
  const v = vistos[c] = vistos[c] || [];
  if (v.some(m => igual(n, m) || igual(m, n))) return;
  v.push(n); (EXTRAS[c] = EXTRAS[c] || []).push(i);
});
const DE_LIGA = LG.flatMap((l, g) => g > 7 || g < 5 ? CLUBS[g].map(j => norma(T[j].n)) : []);
T.filter(t => t.c === 'UCL').forEach(t => { if (DE_LIGA.some(m => igual(norma(t.n), m) || igual(m, norma(t.n)))) t.c = 'dup'; });
const PAIS = { URU: 'Uruguay', PAR: 'Paraguay', CHI: 'Chile', COL: 'Colombia', ECU: 'Ecuador', PER: 'Perú', BOL: 'Bolivia', VEN: 'Venezuela', MEX: 'México' };
onPick = function () {
  const [a, b, c, d] = ON;
  const bt = (i, k, t) => btn(`ON=[...ON.slice(0,${i}),'${k}'];home('o')`, t, String(ON[i]) === String(k) ? 'sel' : '');
  const grid = l => `<div class="grid pick">${l.map(i => btn(`AM.mine=${i};home('o')`, F(i), AM.mine == i ? 'sel' : '')).join('')}</div>`;
  let h = `<p>${bt(0, 's', '🌍 Selecciones')}${bt(0, 'c', '🏟️ Clubes')}</p>`;
  if (a === 's') h += `<p>${Object.keys(CONF).map(k => bt(1, k, k)).join('')}</p>` + (b ? grid(T.filter(t => t.c === b && t.iso !== 'ru').map(t => t.i)) : '');
  if (a === 'c') {
    h += `<p>${bt(1, 'UEFA', 'UEFA')}${bt(1, 'CONMEBOL', 'CONMEBOL')}</p>`;
    const paises = b === 'UEFA' ? [...PAISES.map((p, i) => [i, p]).filter(x => x[1][0] !== 'br').map(([i, p]) => [i, p[1]]), ['x', 'Otros países']]
      : b === 'CONMEBOL' ? [['ARG', 'Argentina'], ['BRA', 'Brasil'], ...Object.entries(PAIS).filter(([k]) => EXTRAS[k])] : [];
    h += `<p>${paises.map(([k, n]) => bt(2, k, n)).join('')}</p>`;
    if (c != null) {
      if (DOMESTICO[c]) h += grid([...DOMESTICO[c], ...(EXTRAS[c] || [])]);
      else if (EXTRAS[c]) h += grid(EXTRAS[c]);
      else if (c === 'x') h += grid(T.filter(t => t.c === 'UCL').map(t => t.i));
      else if (PAISES[c]) { const ligas = [PAISES[c][2], PAISES[c][3]].filter(x => x != null); h += `<p>${ligas.map(g => bt(3, g, LG[g][0])).join('')}</p>`; if (d != null && ligas.includes(+d)) h += grid(CLUBS[d]); }
    }
  }
  return `<p>Elegido: ${F(AM.mine)}</p>${h}`;
};
