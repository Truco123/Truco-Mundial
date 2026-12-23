// Conexión, salas y partida online. Usa las variables y pantallas de index.html.
const NET = { ws: null, ses: null, on: false, state: null, status: '', tries: 0, timer: 0, ping: 0 };
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
const device = () => { let d = store('truco_dev'); if (!d) { d = crypto.randomUUID(); store('truco_dev', d); } return d; };

const homeV1 = home;
home = function (m) { if (m && m !== 'o') desconectar(); return homeV1(m); };
const extraV1 = extra;
extra = function (m, top) {
  if (m !== 'o') { desconectar(); return extraV1(m, top); }
  if (NET.on) return pintar();
  const ses = store('truco_online_v2'), st = store('truco_online_stats') || { g: 0, p: 0 };
  const clean = t => t.replace(/[<>"&]/g, '');
  app.innerHTML = `${top}</p><h2>Online 1v1</h2><p>Ganadas ${+st.g} · Perdidas ${+st.p}</p>
    <p><input id="sala" maxlength="8" placeholder="Código (para unirte)" value="${clean(SALA)}" oninput="SALA=this.value">
    <input id="clave" type="password" maxlength="40" placeholder="Contraseña (opcional)" value="${clean(CLAVE)}" oninput="CLAVE=this.value"></p>
    <p><label><input type="checkbox" ${conFlor ? 'checked' : ''} onchange="conFlor=this.checked"> Con flor</label></p>
    <p>${btn('crear()', 'Crear sala')}${btn('unirse()', 'Unirme')}${ses ? btn('volverSala()', 'Volver a mi sala') : ''}</p>
    <p id="msg"></p><h2>Tu equipo</h2>${onPick()}`;
};

async function pedir_(path, extraData) {
  msg('Conectando…');
  try {
    const res = await fetch(TRUCO_SERVER + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ team: AM.mine, dev: device(), password: CLAVE, ...extraData }) });
    const data = await res.json();
    if (!res.ok) return msg(data.error || 'No se pudo completar.');
    store('truco_online_v2', { code: data.code, token: data.token });
    volverSala();
  } catch { msg('No se pudo conectar con el servidor.'); }
}
function crear() { return pedir_('/rooms', { points: meta, flor: conFlor }); }
function unirse() {
  const c = SALA.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return c.length === 8 ? pedir_(`/rooms/${c}/join`) : msg('El código tiene 8 caracteres.');
}
function volverSala() { NET.ses = store('truco_online_v2'); if (!NET.ses) return; NET.on = true; NET.tries = 0; NET.state = null; conectar(); pintar(); }
function conectar() {
  clearTimeout(NET.timer);
  const ws = NET.ws = new WebSocket(TRUCO_SERVER.replace(/^http/, 'ws') + `/rooms/${NET.ses.code}/ws`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'auth', token: NET.ses.token })); NET.status = 'Conectado'; NET.tries = 0; clearInterval(NET.ping); NET.ping = setInterval(() => enviar({ t: 'ping' }), 25000); };
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.t === 'state' && ws === NET.ws) { NET.state = d; anotar(d); pintar(); } };
  ws.onclose = e => {
    if (ws !== NET.ws || !NET.on) return;
    if (e.code >= 4000) { NET.status = e.code === 4000 ? 'La sala se abrió en otra pestaña' : 'La sala ya no está disponible'; if (e.code !== 4000) store('truco_online_v2', null); return pintar(); }
    if (++NET.tries > 20) NET.status = 'Sin conexión. Salí y volvé a entrar.';
    else { NET.status = 'Reconectando…'; NET.timer = setTimeout(conectar, Math.min(1000 * NET.tries, 5000)); }
    pintar();
  };
}
function enviar(m) { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(m)); }
function desconectar() { if (!NET.on) return; NET.on = false; clearTimeout(NET.timer); clearInterval(NET.ping); NET.ws.close(); }
function omove(me, a) { enviar({ t: 'act', a }); }
function salir() {
  const v = NET.state && NET.state.view;
  if (v && v.fin == null) { if (!confirm('¿Abandonar? El rival gana la partida.')) return; const st = store('truco_online_stats') || { g: 0, p: 0 }; st.p++; store('truco_online_stats', st); }
  enviar({ t: 'leave' });
  NET.on = false; clearTimeout(NET.timer); clearInterval(NET.ping);
  store('truco_online_v2', null); G = null; homeV1('o');
}
// Estadísticas online, separadas de las de la IA y sin fichas
function anotar(d) {
  if (!d.view || d.view.fin == null) return;
  const st = store('truco_online_stats') || { g: 0, p: 0 };
  if (st.last === NET.ses.code) return;
  st[d.view.fin === d.seat ? 'g' : 'p']++; st.last = NET.ses.code;
  store('truco_online_stats', st);
}
function pintar() {
  if (!NET.on) return;
  const d = NET.state, v = d && d.view;
  if (!v) {
    app.innerHTML = `${btn('salir()', 'Abandonar sala')}<h2>Sala ${NET.ses.code}</h2>
      ${btn(`navigator.clipboard.writeText('${NET.ses.code}')`, 'Copiar código')}<p>Vos: ${NET.status || 'Conectando…'}</p><p>Esperando al rival…</p><p id="msg"></p>`;
    return;
  }
  G = JSON.parse(JSON.stringify(v));
  orender(d.seat);
  const rival = 1 - d.seat, actor = G.pend ? 1 - G.pend.team : G.turn;
  const turno = G.fin != null ? 'Partida terminada' : G.over ? 'Mano terminada' : actor === d.seat ? '🟢 Tu turno' : '⏳ Turno del rival';
  const estado = d.online[rival] ? 'Rival conectado' : G.fin != null ? 'El rival salió' : `⚠️ Rival desconectado: tiene ${Math.round(d.grace / 1000)} s para volver`;
  app.insertAdjacentHTML('afterbegin', `<p class="log">Sala ${NET.ses.code} · Sos ${d.seat ? 'Invitado' : 'Anfitrión'}<br>${NET.status} · ${estado}<br>${turno}</p>`);
}
