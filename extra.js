// 1.0.2: nombre fijo, invitación por enlace, revancha, series, estadísticas y copia del progreso
let MI_APODO = '', BO = 1;
const limpio = t => String(t || '').replace(/[<>"'&]/g, '');
const miNombre = () => store('truco_nombre');
const statsOn = () => Object.assign({ g: 0, p: 0, sg: 0, sp: 0 }, store('truco_online_stats'));

const extraBase = extra;
extra = function (m, top) {
  extraBase(m, top);
  if (m !== 'o' || NET.on) return;
  const n = miNombre();
  app.querySelector('h2').insertAdjacentHTML('afterend', `${n ? `<p>Jugás como <b>${limpio(n)}</b></p>` : `<p><input maxlength="14" placeholder="Tu nombre (es definitivo)" value="${limpio(MI_APODO)}" oninput="MI_APODO=this.value"></p>`}
    <p>Al crear la sala: <select onchange="BO=+this.value"><option value="1">1 partida</option><option value="3" ${BO === 3 ? 'selected' : ''}>Al mejor de 3</option></select></p>`);
};
pedir_ = async function (path, mas) {
  const nombre = miNombre() || MI_APODO.trim();
  if (!/^[A-Za-z0-9ÁÉÍÓÚÑáéíóúñ _-]{3,14}$/.test(nombre)) return msg('Elegí un nombre de 3 a 14 letras o números.');
  if (!miNombre() && !confirm(`Vas a jugar como "${nombre}" y no vas a poder cambiarlo. ¿Confirmás?`)) return;
  msg('Conectando…');
  try {
    const res = await fetch(TRUCO_SERVER + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ team: AM.mine, dev: device(), password: CLAVE, name: nombre, ...mas }) });
    const data = await res.json();
    if (!res.ok) return msg(data.error || 'No se pudo completar.');
    store('truco_nombre', data.name);
    store('truco_online_v2', { code: data.code, token: data.token });
    volverSala();
  } catch { msg('No se pudo conectar con el servidor.'); }
};
crear = () => pedir_('/rooms', { points: meta, flor: conFlor, bo: BO });

function enlace() {
  const url = location.origin + location.pathname + '#sala=' + NET.ses.code;
  if (navigator.share) return navigator.share({ title: 'Truco Mundial', text: 'Jugá un truco conmigo', url }).catch(() => {});
  navigator.clipboard.writeText(url).then(() => msg('Enlace copiado.'), () => msg(url));
}
anotar = function (d) {
  if (!d.view || d.view.fin == null) return;
  const st = statsOn(), id = NET.ses.code + ':' + d.game;
  if (st.last === id) return;
  st.last = id;
  st[d.view.fin === d.seat ? 'g' : 'p']++;
  if (d.bo === 3 && Math.max(...d.wins) >= 2) st[d.wins[d.seat] >= 2 ? 'sg' : 'sp']++;
  store('truco_online_stats', st);
};
const pintarBase = pintar;
pintar = function () {
  pintarBase();
  const d = NET.state;
  if (!NET.on) return;
  if (!d || !d.view) return app.querySelector('h2').insertAdjacentHTML('afterend', `<p>${btn('enlace()', '🔗 Invitar con enlace')}</p>`);
  const rival = 1 - d.seat, serie = d.bo === 3, cerrada = !serie || Math.max(...d.wins) >= 2;
  let extraHtml = `${limpio(d.names[d.seat])} vs ${limpio(d.names[rival])}${serie ? ` · Serie ${d.wins[d.seat]}-${d.wins[rival]}` : ''}`;
  if (d.view.fin != null && !d.gone[rival]) {
    const texto = cerrada ? '🔁 Revancha' : '▶ Siguiente partida';
    extraHtml += `<br>${d.ready[d.seat] ? 'Esperando al rival…' : btn("enviar({t:'again'})", texto)}${d.ready[rival] ? '<br>¡El rival ya está listo!' : ''}`;
  }
  app.insertAdjacentHTML('afterbegin', `<p class="log">${extraHtml}</p>`);
};

// ===== Panel de la esquina =====
function exportar() {
  const datos = {};
  for (const k of Object.keys(localStorage)) if (k.startsWith('truco') && k !== 'truco_online_v2') datos[k] = localStorage.getItem(k);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(datos)], { type: 'application/json' }));
  a.download = 'truco-progreso.json'; a.click(); URL.revokeObjectURL(a.href);
}
async function importar(input) {
  try {
    const datos = JSON.parse(await input.files[0].text());
    const claves = Object.keys(datos).filter(k => k.startsWith('truco') && typeof datos[k] === 'string');
    if (!claves.length) throw 0;
    if (!confirm('Se va a reemplazar el progreso de este navegador. ¿Seguir?')) return;
    claves.forEach(k => localStorage.setItem(k, datos[k]));
    location.hash = ''; location.reload();
  } catch { alert('Ese archivo no es una copia válida.'); }
}
function panelExtra() {
  const viejo = document.getElementById('panel');
  if (viejo) return viejo.remove();
  const s = SH.st || {}, o = statsOn(), fila = (n, v) => `<tr><td>${n}<td>${+v || 0}`;
  document.body.insertAdjacentHTML('beforeend', `<div id="panel">
    <p>${limpio(miNombre()) || 'Sin nombre online todavía'}</p>
    <h2>Contra la máquina</h2><table>${fila('Partidas', s.jug)}${fila('Ganadas', s.gan)}${fila('Manos ganadas', s.mano)}${fila('Trucos cantados', s.truco)}${fila('Envidos ganados', s.envg)}${fila('Torneos ganados', s.camp)}</table>
    <h2>Online</h2><table>${fila('Ganadas', o.g)}${fila('Perdidas', o.p)}${fila('Series ganadas', o.sg)}${fila('Series perdidas', o.sp)}</table>
    <h2>Mi progreso</h2>${btn('exportar()', 'Exportar')}<label>Importar <input type="file" accept=".json" onchange="importar(this)"></label>
    <p>El archivo es personal: no lo compartas.</p>${btn('panelExtra()', 'Cerrar')}</div>`);
}
document.head.insertAdjacentHTML('beforeend', `<style>
#esquina{position:fixed;right:6px;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:40;font-size:8px;padding:5px;opacity:.55;box-shadow:none}#esquina:hover{opacity:1}
#panel{position:fixed;right:6px;bottom:44px;z-index:41;width:min(300px,92vw);max-height:75vh;overflow:auto;background:#14213d;color:#fff;border:3px solid #ffd100;border-radius:10px;padding:10px;font-size:8px}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<button id="esquina" onclick="panelExtra()">⚙ v1.0.3</button>');
const invitado = location.hash.match(/^#sala=([A-Z0-9]{8})$/);
if (invitado) { SALA = invitado[1]; home('o'); }
