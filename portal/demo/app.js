/* Nova · Club Jagger — demo de reservas, pedido en mesa y salón.
   Corre en el navegador con datos de prueba en localStorage, sin servidor.
   Pestañas y marcos del mismo navegador se sincronizan con el evento "storage".
   Los nombres siguen el modelo de Odoo (restaurant.floor / restaurant.table / pos.order)
   para que después se pueda enchufar al backend real sin cambiar las pantallas. */
(() => {
'use strict';

/* ---------- Íconos (trazo simple) ---------- */
const P = {
  calendar:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 16 0v1"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  plan:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  chef:'<path d="M6 13.9A4 4 0 0 1 7.5 6a5 5 0 0 1 9 0A4 4 0 0 1 18 13.9V21H6z"/><path d="M6 17h12"/>',
  cocktail:'<path d="M8 22h8M12 12v10M3 3h18l-9 9z"/><path d="M7 7h10"/>',
  beer:'<path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M5 8h12v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M5 8a3 3 0 0 1 3-4 3 3 0 0 1 5 0 3 3 0 0 1 4 4"/>',
  wine:'<path d="M8 22h8M12 15v7M7 2h10l1 5a6 6 0 0 1-12 0z"/>',
  cup:'<path d="M6 3h12l-1.5 17a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z"/><path d="M6.5 8h11"/>',
  burger:'<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3 14h18"/><path d="M4 17h16v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>',
  pizza:'<path d="M12 22 3 6a14 14 0 0 1 18 0z"/><path d="M10 10h.01M14 13h.01M12 17h.01"/>',
  flame:'<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/>',
  cake:'<path d="M4 21h16v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16c2 1 4 1 5 0s3-1 4 0 4 1 7-1"/><path d="M12 11V7M12 4v.5"/>',
  utensils:'<path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2"/><path d="M18 22V2c-2 1-3 4-3 7v4h3"/>',
  board:'<rect x="2" y="9" width="20" height="10" rx="3"/><path d="M7 14h.01M12 13h.01M16 15h.01"/>',
  fries:'<path d="M6 10h12l-2 12H8z"/><path d="M8 10 7 3M11 10V2M14 10l1-7M17 10l1.5-5"/>',
  hotdog:'<rect x="2" y="9" width="20" height="7" rx="3.5"/><path d="M5 12.5c2-1.5 3 1.5 5 0s3 1.5 5 0 3 1.5 4 0"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9.5h.01M15 9.5h.01"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  receipt:'<path d="M4 2v20l3-2 2 2 3-2 3 2 2-2 3 2V2l-3 2-2-2-3 2-3-2-2 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  transfer:'<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  chevL:'<path d="m15 18-6-6 6-6"/>',
  arrowR:'<path d="M5 12h14M13 5l7 7-7 7"/>',
  tablet:'<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M11 18h2"/>',
  monitor:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.2"/>',
  door:'<path d="M3 21h18M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M14 12h.01"/>',
  trend:'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  alert:'<path d="M12 3 2 21h20z"/><path d="M12 10v4M12 18h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  play:'<path d="m7 4 13 8-13 8z"/>',
  sparkles:'<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  instagram:'<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  note:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = new Intl.NumberFormat('es-AR', {style:'currency', currency:'ARS', maximumFractionDigits:0});
const $$ = n => money.format(n || 0);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => ymd(new Date());
const DOW = ['dom','lun','mar','mié','jue','vie','sáb'];
const DOWL = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MON = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const dateLabel = s => { const [y,m,d] = s.split('-').map(Number); const dt = new Date(y, m-1, d); const t = today(), tm = ymd(addDays(new Date(),1)); return (s === t ? 'Hoy' : s === tm ? 'Mañana' : cap(DOWL[dt.getDay()])) + ` ${d} ${MON[m-1]}`; };
const tmin = t => { const [h,m] = t.split(':').map(Number); return (h < 12 ? h + 24 : h) * 60 + m; };
const uid = () => Math.random().toString(36).slice(2, 9);
const ago = ts => { const m = Math.max(0, Math.round((Date.now() - ts) / 60000)); return m < 1 ? 'recién' : m < 60 ? `${m} min` : `${Math.floor(m/60)} h ${m%60} min`; };
const hhmm = ts => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
let toastT;
function toast(msg, icon = 'checkCircle') {
  const t = $('#toast'); t.innerHTML = ic(icon) + `<span>${msg}</span>`; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Plano real de Club Jagger (dibujo de Francisco) ----------
   Coordenadas en vertical (entrada arriba a la izquierda). En pantallas apaisadas se rota. */
const W = 760, H = 1000;
const GEO = [
  {pair:['V1','V2'], x:350, y:72, w:50, h:122, sector:'Vereda', seats:4},
  {pair:['V3','V4'], x:480, y:72, w:50, h:122, sector:'Vereda', seats:4},
  {pair:['V5','V6'], x:630, y:72, w:50, h:122, sector:'Vereda', seats:4},
  {id:'11', x:330, y:208, w:92, h:74, seats:4},
  {id:'8',  x:560, y:208, w:68, h:62, seats:2},
  {id:'9',  x:405, y:366, w:120, h:72, seats:6},
  {pair:['14','13'], x:142, y:474, w:184, h:70, seats:4},
  {id:'10', x:318, y:522, w:64, h:62, seats:2},
  {id:'7',  x:668, y:590, w:84, h:112, seats:4},
  {id:'15', x:132, y:608, w:144, h:70, seats:6},
  {id:'12', x:318, y:654, w:68, h:56, seats:2},
  {pair:['17','16'], x:112, y:750, w:176, h:58, seats:4},
  {pair:['5','6'], x:424, y:750, w:180, h:62, seats:4},
  {pair:['3','4'], x:424, y:842, w:180, h:66, seats:4},
  {pair:['1','2'], x:424, y:934, w:184, h:70, seats:4},
];
const TABLES = [];
for (const g of GEO) {
  const sector = g.sector || 'Salón';
  if (g.id) TABLES.push({id:g.id, sector, seats:g.seats, pair:null});
  else g.pair.forEach((id, i) => TABLES.push({id, sector, seats:g.seats, pair:g.pair[1 - i]}));
}
const UNITS = [
  ...TABLES.map(t => ({id:t.id, ids:[t.id], seats:t.seats, sector:t.sector})),
  ...GEO.filter(g => g.pair).map(g => ({id:g.pair.join('+'), ids:[...g.pair], seats:g.seats * 2, sector:g.sector || 'Salón'})),
];
const tableById = id => TABLES.find(t => t.id === id);
const unitById = id => UNITS.find(u => u.id === id);
const ids = t => String(t).split('+');
const tname = t => { const a = ids(t); return a.length > 1 ? `Mesas ${a.join(' y ')}` : `Mesa ${a[0]}`; };

function landscape() { return window.innerWidth >= window.innerHeight * 1.05; }
function tx(x, y, land) { return land ? [y, W - x] : [x, y]; }
function cellsOf(g) {
  if (g.id) return [{id:g.id, x:g.x, y:g.y, w:g.w, h:g.h, seats:g.seats}];
  const vertical = g.h > g.w;
  if (vertical) { const hh = g.h / 2 - 3; return g.pair.map((id, i) => ({id, x:g.x, y:g.y + (i ? 1 : -1) * (hh / 2 + 3), w:g.w, h:hh, seats:g.seats})); }
  const hw = g.w / 2 - 3; return g.pair.map((id, i) => ({id, x:g.x + (i ? 1 : -1) * (hw / 2 + 3), y:g.y, w:hw, h:g.h, seats:g.seats}));
}
function chairs(c, land) {
  let [x, y] = tx(c.x, c.y, land); let w = land ? c.h : c.w, h = land ? c.w : c.h;
  const out = [], n = Math.max(1, Math.round(c.seats / 2));
  if (w >= h) for (let i = 0; i < n; i++) { const cx = x - w/2 + w * (i + .5) / n; out.push(`<rect class="c" x="${(cx-10).toFixed(1)}" y="${(y-h/2-15).toFixed(1)}" width="20" height="9" rx="4"/>`, `<rect class="c" x="${(cx-10).toFixed(1)}" y="${(y+h/2+6).toFixed(1)}" width="20" height="9" rx="4"/>`); }
  else for (let i = 0; i < n; i++) { const cy = y - h/2 + h * (i + .5) / n; out.push(`<rect class="c" x="${(x-w/2-15).toFixed(1)}" y="${(cy-10).toFixed(1)}" width="9" height="20" rx="4"/>`, `<rect class="c" x="${(x+w/2+6).toFixed(1)}" y="${(cy-10).toFixed(1)}" width="9" height="20" rx="4"/>`); }
  return out.join('');
}
function planSVG(classFor, subFor, picked, land = landscape()) {
  const vb = land ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`;
  const R = (x, y, w, h, cls, extra = '') => { const [X, Y] = tx(x, y, land); const ww = land ? h : w, hh = land ? w : h; return `<rect class="${cls}" x="${(X-ww/2).toFixed(1)}" y="${(Y-hh/2).toFixed(1)}" width="${ww}" height="${hh}" ${extra}/>`; };
  const T = (x, y, txt, cls, anchor = 'start') => { const [X, Y] = tx(x, y, land); return `<text class="${cls}" x="${X}" y="${Y}" text-anchor="${anchor}">${txt}</text>`; };
  const L = (x1, y1, x2, y2) => { const [a, b] = tx(x1, y1, land), [c, d] = tx(x2, y2, land); return `<line class="facade" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; };
  let s = `<svg class="plan" viewBox="${vb}" role="img" aria-label="Plano de Club Jagger">`;
  s += R(380, 73, 740, 134, 'out', 'rx="18"') + R(380, 570, 740, 840, 'room', 'rx="22"');
  s += L(12, 146, 104, 146) + L(250, 146, 748, 146);
  s += T(30, 44, 'VEREDA', 'zone') + T(30, 188, 'SALÓN', 'zone') + T(177, 128, 'ENTRADA ↓', 'door', 'middle');
  for (const g of GEO) {
    if (g.pair) s += R(g.x, g.y, g.w + 10, g.h + 10, 'pair', 'rx="14"');
    for (const c of cellsOf(g)) {
      const cls = classFor(c.id), sub = subFor ? subFor(c.id) : '';
      const [X, Y] = tx(c.x, c.y, land);
      s += `<g class="t ${cls} ${picked === c.id ? 'picked' : ''}" data-act="pickTable" data-id="${c.id}" role="button" tabindex="0" aria-label="${tname(c.id)}">${chairs(c, land)}${R(c.x, c.y, c.w, c.h, 's', 'rx="12"')}<text x="${X}" y="${Y - (sub ? 8 : 0)}">${c.id}</text>${sub ? `<text class="sub" x="${X}" y="${Y + 13}">${esc(sub)}</text>` : ''}</g>`;
    }
  }
  return s + '</svg>';
}

/* ---------- Carta ---------- */
let MENU = [];
const DRINKS = new Set(['Sin alcohol','Tiradas','Cervezas','Bebidas de autor','Tragos sin alcohol','Mocktails','Medidas','Medidas de autor','Los de siempre','Vinos y espumantes']);
const CAT_ICON = {'Braseados':'flame','Hamburguesas':'burger','Pizzas':'pizza','Panchos':'hotdog','Picadas':'board','Fritas':'fries','Al plato':'utensils','Postres':'cake','Menú infantil':'smile','Menú Kids':'smile','Sin alcohol':'cup','Tiradas':'beer','Cervezas':'beer','Bebidas de autor':'cocktail','Tragos sin alcohol':'cup','Mocktails':'cup','Medidas':'cocktail','Medidas de autor':'cocktail','Los de siempre':'cocktail','Vinos y espumantes':'wine'};
const stationOf = idx => DRINKS.has(MENU[idx].category) ? 'barra' : 'cocina';
const photo = idx => MENU[idx].photo ? `../photos/${MENU[idx].photo}.jpg` : ''; // sin foto no se pide nada
const mi = name => MENU.findIndex(m => m.name === name);

/* ---------- Estado ---------- */
const KEY = 'nova-jagger-demo-v4';
let S = null;
function seed() {
  const now = Date.now(), M = 60000, t = today(), tm = ymd(addDays(new Date(), 1));
  const it = (name, qty, status, minAgo, by, batch, note = '') => { const idx = mi(name); if (idx < 0) return null; return {uid:uid(), idx, name:MENU[idx].name, price:MENU[idx].price, qty, station:stationOf(idx), status, at:now - minAgo*M, by, batch, note}; };
  const items = arr => arr.filter(Boolean);
  const [b1, b2, b3, b4, b5] = [uid(), uid(), uid(), uid(), uid()];
  return {
    v: 4, seededAt: now,
    cash: {open:true, openedAt: now - 5*60*M, lastClose:null},
    reservations: [
      {id:uid(), code:'JG-2104', tableId:'11', date:t, time:'21:00', people:4, name:'Lucía Fernández', phone:'11 5555 0142', status:'confirmada', at:now-3*24*60*M},
      {id:uid(), code:'JG-2131', tableId:'15', date:t, time:'21:30', people:5, name:'Martín Gómez', phone:'11 5555 0177', status:'confirmada', at:now-26*60*M},
      {id:uid(), code:'JG-2200', tableId:'1+2', date:t, time:'22:00', people:8, name:'Cumple de Sofi', phone:'11 5555 0110', status:'confirmada', at:now-2*24*60*M},
      {id:uid(), code:'JG-2302', tableId:'8', date:t, time:'23:00', people:2, name:'Nicolás R.', phone:'11 5555 0198', status:'confirmada', at:now-90*M},
      {id:uid(), code:'JG-2030', tableId:'9', date:t, time:'20:30', people:6, name:'Carla Díaz', phone:'11 5555 0123', status:'llego', at:now-24*60*M},
      {id:uid(), code:'JG-3100', tableId:'3+4', date:tm, time:'21:00', people:7, name:'Pablo Ruiz', phone:'11 5555 0165', status:'confirmada', at:now-60*M},
      {id:uid(), code:'JG-3220', tableId:'V1+V2', date:tm, time:'22:00', people:6, name:'After oficina', phone:'11 5555 0181', status:'confirmada', at:now-5*60*M},
    ],
    events: [
      {id:uid(), name:'Valentina Suárez', phone:'3489 55 0194', date:ymd(addDays(new Date(), 5)), people:14, sector:'Vereda', notes:'Cumpleaños 30 · consulta menú de picadas y barra libre', status:'nueva', at:now-40*M},
    ],
    accounts: {
      '9': {openedAt: now-40*M, guest:'Carla Díaz', items: items([it('Patagonia Amber',2,'entregado',35,'Mozo',b1), it('Jagger',1,'preparando',14,'QR',b2,'Sin batatas crujientes'), it('Fernet con Coca',2,'listo',14,'QR',b2,'Bien cargado de hielo')])},
      '12': {openedAt: now-3*M, guest:null, items: items([it('Aperol Spritz',2,'pendiente',2,'QR',b3), it('Picada caliente · chica',1,'pendiente',2,'QR',b3)])},
      '7': {openedAt: now-70*M, guest:null, items: items([it('Brown Sugar',2,'entregado',55,'Mozo',b4), it('Coca-Cola / Zero',2,'entregado',58,'Mozo',b4), it('Flan con dulce de leche y crema',1,'entregado',20,'Mozo',b4)])},
      'V3': {openedAt: now-15*M, guest:null, items: items([it('Gin Tonic',2,'preparando',6,'Mozo',b5), it('Clásicas',1,'preparando',6,'Mozo',b5)])},
    },
    calls: [{id:uid(), tableId:'7', type:'cuenta', method:'Tarjeta', arca:'Consumidor Final', arcaNote:'', at: now-1*M}],
    closed: [
      {id:uid(), tableId:'14', total:96000, method:'Tarjeta', arca:'Factura B (DNI)', arcaNote:'DNI 34.812.904', arcaNum:'B 0003-00004817', arcaCae:'76514820193412', at:now-150*M, cocina:64000, barra:32000, points:96},
      {id:uid(), tableId:'V5', total:26000, method:'Mercado Pago', arca:'Consumidor Final', arcaNote:'', arcaNum:'B 0003-00004818', arcaCae:'76514820193459', at:now-110*M, cocina:0, barra:26000, points:26},
      {id:uid(), tableId:'10', total:43000, method:'Efectivo', arca:'Consumidor Final', arcaNote:'', arcaNum:'B 0003-00004819', arcaCae:'76514820193501', at:now-80*M, cocina:25000, barra:18000, points:43},
      {id:uid(), tableId:'4', total:71500, method:'Transferencia', arca:'Factura A (CUIT)', arcaNote:'CUIT 30-71528491-2 · Estudio Norte SRL', arcaNum:'A 0003-00001204', arcaCae:'76514820193588', at:now-45*M, cocina:47500, barra:24000, points:71},
    ],
  };
}
/* Si el navegador no deja guardar (modo privado, almacenamiento lleno), la demo sigue andando en memoria. */
const store = (() => { const mem = {}; let ok = false; try { localStorage.setItem('__nova', '1'); localStorage.removeItem('__nova'); ok = true; } catch {}
  return { get: k => { if (ok) { try { return localStorage.getItem(k); } catch {} } return k in mem ? mem[k] : null; }, set: (k, v) => { mem[k] = v; if (ok) { try { localStorage.setItem(k, v); } catch {} } } }; })();
function valid(s) { return s && s.v === 4 && Array.isArray(s.reservations) && Array.isArray(s.events) && s.accounts && typeof s.accounts === 'object' && Array.isArray(s.calls) && Array.isArray(s.closed) && s.cash; }
function load() { try { const s = JSON.parse(store.get(KEY)); if (valid(s)) return s; } catch {} return null; }
function save() { try { store.set(KEY, JSON.stringify(S)); } catch {} }
function reset() { S = seed(); save(); }

/* ---------- Reglas ---------- */
const LIVE = r => r.status === 'confirmada' || r.status === 'llego';
const overlap = (a, b) => ids(a).some(x => ids(b).includes(x));
function conflicts(st, unitId, date, time, ignoreId) {
  return st.reservations.some(r => r.id !== ignoreId && LIVE(r) && r.date === date && overlap(r.tableId, unitId) && Math.abs(tmin(r.time) - tmin(time)) < 120);
}
const eligible = (u, people) => u.ids.length > 1 ? people >= 5 && people <= u.seats : u.seats >= people && u.seats - people <= 3;
const freeUnits = (date, time, people) => UNITS.filter(u => eligible(u, people) && !conflicts(S, u.id, date, time));
const resOf = (id, date = today()) => S.reservations.filter(r => r.date === date && LIVE(r) && ids(r.tableId).includes(id));
const acct = id => S.accounts[id];
const acctTotal = a => a ? a.items.reduce((s, i) => s + i.price * i.qty, 0) : 0;
function tableStatus(id) {
  if (S.calls.some(c => c.tableId === id && c.type === 'cuenta')) return 'bill';
  if (acct(id) && acct(id).items.length) return 'busy';
  const r = resOf(id);
  if (r.some(x => x.status === 'llego')) return 'busy';
  if (r.some(x => x.status === 'confirmada')) return 'res';
  return 'free';
}
const STATUS_TXT = {free:'Libre', res:'Reservada', busy:'En espera', bill:'Por cerrar'};
const ITEM_TXT = {pendiente:'Recibido', preparando:'En preparación', listo:'Listo', entregado:'En la mesa'};
const ITEM_IC = {pendiente:'clock', preparando:'flame', listo:'checkCircle', entregado:'check'};

/* ---------- Router ---------- */
let route = {name:'home', parts:[]};
function parseHash() { const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); return {name: parts[0] || 'home', parts}; }
window.addEventListener('hashchange', () => { clearTimeout(toastT); $('#toast')?.classList.remove('show'); const antes = route.name, secAntes = route.parts[1] || 'salon'; route = parseHash();
  const pintar = () => { closeAll(true); render(true); };
  // entre secciones de gestión se mueve solo el contenido: las barras quedan quietas
  if (antes === 'personal' && route.name === 'personal') return cambiarSeccion(secAntes, pintar);
  // cambio de pantalla: empuje como en una app (sin soporte del navegador, pinta directo)
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return pintar();
  document.documentElement.classList.toggle('volver', route.name === 'club' || (route.name === 'home' && antes !== 'home'));
  document.startViewTransition(pintar).ready.catch(() => {}); });

const freshRes = () => ({date:today(), people:2, time:null, table:null, name:'', phone:'', error:'', done:null});
const freshMenu = () => ({group:'comer', cat:null});
const freshEv = () => ({name:'', phone:'', date:'', people:12, sector:'Salón', notes:'', err:'', ok:''});
const ui = {
  res:freshRes(),
  mesa:{tab:'carta', cart:new Map(), notes:new Map(), lastTable:null, arca:'Consumidor Final', arcaNote:'', ptsPhone:'', ptsSaved:false},
  menu:freshMenu(),
  staff:{sel:null, resDate:today(), kds:{}},
  ev:freshEv(),
  drawer:false,
  lightbox:null,
  modal:null,
};
const JAGGER_VIEWS = ['club', 'reservar', 'mesa', 'carta'];

/* Montaje del plano interactivo con Konva.js (MIT); si no carga, mantiene el SVG de respaldo */
let planCfg = {};
function konvaSlot(key, classFor, subFor, picked, theme, maxHeight = 680, dim = null) {
  planCfg[key] = {classFor, subFor, picked, theme, maxHeight, dim};
  return `<div class="konva-slot" data-konva-plan="${key}">${planSVG(classFor, subFor, picked)}</div>`;
}
function mountKonvaPlans(root = document) {
  if (!window.JaggerFloorPlan) return;
  root.querySelectorAll('[data-konva-plan]').forEach(el => {
    const k = el.dataset.konvaPlan, cfg = planCfg[k];
    if (!cfg) return;
    window.JaggerFloorPlan.mount(el, {
      W, H, GEO, cellsOf, tx, land: landscape(), theme: cfg.theme,
      classFor: cfg.classFor, subFor: cfg.subFor, picked: cfg.picked, maxHeight: cfg.maxHeight, dim: cfg.dim,
      tname,
      onPick: id => {
        if (k === 'reassign') {
          const fake = document.createElement('div');
          fake.dataset.act = 'pickTable'; fake.dataset.id = id;
          if ($('#modal .modal')) { $('#modal .modal').appendChild(fake); fake.click(); fake.remove(); }
        } else {
          A.pickTable({id});
        }
      },
    });
  });
}

/* ---------- Actualizar sin redibujar todo ----------
   Se conservan los elementos que no cambiaron: el video no se reinicia, las filas no pierden el scroll,
   las fotos no parpadean y las animaciones pueden terminar. */
const sig = n => n.nodeType !== 1 ? n.nodeName : [n.nodeName, n.id, [...n.classList].find(c => c !== 'noimg'), n.dataset.act, n.dataset.id, n.dataset.i, n.dataset.v, n.dataset.uid, n.dataset.key, n.getAttribute('src')].join('|');
const CONTADOR = '.n,.ct,.dotn,.badge,.qtyh span';
function morph(el, html) {
  const t = el.cloneNode(false); t.innerHTML = html;
  morphKids(el, t);
}
function morphKids(a, b) {
  const nuevos = [...b.childNodes];
  nuevos.forEach((nuevo, i) => {
    const key = sig(nuevo);
    let viejo = a.childNodes[i];
    while (viejo && sig(viejo) !== key) viejo = viejo.nextSibling;
    if (!viejo) { a.insertBefore(nuevo, a.childNodes[i] || null); return; }
    if (viejo !== a.childNodes[i]) a.insertBefore(viejo, a.childNodes[i]);
    if (viejo.nodeType !== 1) {
      if (viejo.nodeValue !== nuevo.nodeValue) {
        viejo.nodeValue = nuevo.nodeValue;
        if (a.matches?.(CONTADOR) && !matchMedia('(prefers-reduced-motion: reduce)').matches) a.animate([{scale:1}, {scale:1.3}, {scale:1}], {duration:260, easing:'ease-out'});
      }
      return;
    }
    const sinFoto = viejo.classList.contains('noimg');
    for (const {name} of [...viejo.attributes]) if (!nuevo.hasAttribute(name)) viejo.removeAttribute(name);
    for (const {name, value} of [...nuevo.attributes]) if (viejo.getAttribute(name) !== value) viejo.setAttribute(name, value);
    if (sinFoto) viejo.classList.add('noimg');
    const valor = nuevo.value; // se lee antes: al actualizar los hijos, un textarea nuevo se queda sin su texto
    // el plano y los QR se dibujan aparte, después
    if (!viejo.matches('[data-konva-plan],[data-qr]')) morphKids(viejo, nuevo);
    if (viejo.matches('input,textarea,select') && viejo.value !== valor) viejo.value = valor;
  });
  while (a.childNodes[nuevos.length]) a.childNodes[nuevos.length].remove();
}

/* ---------- Render (si algo falla, se muestra una salida clara en vez de una pantalla rota) ---------- */
const app = $('#app');
let lastLand = null;
let prevView = null;
function render(scrollTop) {
  const r = route.name;
  planCfg = {};
  // misma pantalla: se actualiza en el lugar; pantalla nueva: se dibuja de cero
  const misma = !scrollTop && r === prevView;
  const pintar = html => misma ? morph(app, html) : (app.innerHTML = html);
  const filasAntes = r === 'personal' && clavesDe();
  if (r === 'carta' && prevView !== 'carta') ui.menu = freshMenu();
  prevView = r;
  document.documentElement.dataset.view = r;
  document.body.classList.toggle('jg', JAGGER_VIEWS.includes(r));
  lastLand = landscape();
  try {
    // en el sitio publicado no se muestran las pantallas de maqueta (pedidos y personal de mentira)
    if (['home', 'mesa', 'personal', 'presentacion'].includes(r) && !location.search.includes('maqueta') && window.top === window) location.replace('#/club');
    else if (r === 'club') pintar(viewClub());
    else if (r === 'reservar' && window.top === window) location.replace('../reservar.html');
    else if (r === 'reservar') pintar(viewReserve());
    else if (r === 'mesa') pintar(viewMesa(route.parts[1]));
    else if (r === 'carta' && window.top === window) location.replace('../carta.html');
    else if (r === 'carta') pintar(viewCarta());
    else if (r === 'personal') pintar(viewStaff(route.parts[1] || 'salon'));
    else if (r === 'presentacion') pintar(viewPresent());
    else pintar(viewHome());
    document.querySelectorAll('#app [data-qr]').forEach(el => { el.innerHTML = qrSVG(el.dataset.qr); });
    mountKonvaPlans(app);
    if (filasAntes) entrarNuevas(filasAntes);
    const dia = app.querySelector('.res-days .rday.on'); // el día elegido siempre a la vista en la fila deslizable
    if (dia) dia.parentElement.scrollLeft = dia.offsetLeft - (dia.parentElement.clientWidth - dia.offsetWidth) / 2;
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="fatal">${ic('alert')}<h2>Algo no salió bien</h2><p class="muted">Tocá el botón y la pantalla vuelve a cargarse con los datos de prueba.</p><button class="btn primary lg block" style="margin-top:18px" data-act="hardReset">${ic('refresh')} Volver a cargar</button></div>`;
  }
  if (scrollTop) window.scrollTo(0, 0);
  tick();
}
/* ---------- Movimiento en gestión ---------- */
const SUAVE = 'cubic-bezier(.2,.8,.2,1)';
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FILAS = '.staff :is(.kt,.rrow,.ev-card,.crow2)';
const clavesDe = () => new Set([...app.querySelectorAll(FILAS)].map(e => e.dataset.key));
// lo que no estaba en pantalla entra de a uno
function entrarNuevas(antes) {
  if (sinMovimiento()) return;
  [...app.querySelectorAll(FILAS)].filter(e => !antes.has(e.dataset.key)).forEach((e, i) =>
    e.animate([{opacity:0, translate:'0 14px'}, {opacity:1, translate:'0 0'}], {duration:300, delay:Math.min(i, 8) * 40, easing:SUAVE, fill:'backwards'}));
}
// lo que sale se corre, se desvanece y libera su lugar; recién después se redibuja
function sacarFila(el, listo) {
  if (!el || sinMovimiento()) return listo();
  const alto = el.offsetHeight, hueco = parseFloat(getComputedStyle(el.parentElement).rowGap) || 0;
  Object.assign(el.style, {pointerEvents:'none', overflow:'hidden', minHeight:0});
  el.animate([
    {height:`${alto}px`, marginBottom:0, opacity:1, translate:'0 0', easing:'cubic-bezier(.4,0,1,1)'},
    {height:`${alto}px`, marginBottom:0, opacity:0, translate:'36px 0', offset:.5, easing:SUAVE},
    {height:0, marginBottom:`${-hueco}px`, opacity:0, translate:'36px 0'}
  ], {duration:340, fill:'forwards'}).onfinish = listo;
}
function cambiarSeccion(antes, pintar) {
  const marca = () => [...app.querySelectorAll('.navb.on')].find(b => b.offsetWidth)?.getBoundingClientRect();
  const desde = marca(); pintar();
  const hacia = marca(), i = k => SECTIONS.findIndex(s => s.k === k), ahora = route.parts[1] || 'salon';
  if (sinMovimiento() || antes === ahora) return;
  if (desde && hacia) [...app.querySelectorAll('.navb.on')].find(b => b.offsetWidth).animate([{translate:`${desde.x - hacia.x}px ${desde.y - hacia.y}px`}, {translate:'0 0'}], {duration:320, easing:SUAVE, pseudoElement:'::before'});
  app.querySelector('.staff .content')?.animate([{opacity:0, translate:`${i(ahora) > i(antes) ? 28 : -28}px 0`}, {opacity:1, translate:'0 0'}], {duration:280, easing:SUAVE});
  app.querySelectorAll('.staff .mbar2 .tr i').forEach((b, n) => b.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:620, delay:120 + n * 60, easing:SUAVE, fill:'backwards'}));
}
let rsT;
window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (landscape() !== lastLand) render(); }, 150); });
function qrSVG(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:4, margin:0, scalable:true}); } catch { return ''; } }
const tlow = id => tname(id).replace(/^Mesas?/, m => m.toLowerCase());
const mesaURL = id => new URL(`index.html#/mesa/${encodeURIComponent(id)}`, location.href).href;
const novaMark = (sub = 'Gastro') => `<div class="nova"><span class="mark">${ic('chef')}</span><div><b>nova</b><small>${sub}</small></div></div>`;

/* ===== Inicio (presentación de Nova) ===== */
function viewHome() {
  return `<div class="landing"><main>
    <div class="land-top">${novaMark()}<span class="club"><img src="../carta-logo.png" alt="">Club Jagger</span></div>
    <h1>Reservas, pedidos y caja. <span>Todo en Nova.</span></h1>
    <p class="lead">El cliente reserva su mesa en el plano y pide desde el QR, sin bajarse nada. El equipo maneja salón, cocina, barra y caja desde una tablet.</p>
    <div class="tiles3">
      <a class="tile" href="#/club"><span class="ico">${ic('calendar')}</span><h2>Web del club</h2><p>Con la identidad de Club Jagger. El cliente elige su mesa en el plano real.</p><span class="go">Abrir como cliente ${ic('arrowR')}</span></a>
      <a class="tile" href="#/mesa/5"><span class="ico">${ic('qr')}</span><h2>Pedir desde la mesa</h2><p>Escaneás el QR de la mesa 5, pedís y seguís tu pedido en vivo.</p><span class="go">Escanear mesa 5 ${ic('arrowR')}</span></a>
      <a class="tile" href="#/personal/salon"><span class="ico">${ic('tablet')}</span><h2>Salón y caja</h2><p>Mesas en vivo, comandas de cocina y barra, reservas y cierre de caja.</p><span class="go">Entrar como personal ${ic('arrowR')}</span></a>
    </div>
    <a class="wide-tile" href="#/presentacion"><span class="ico">${ic('monitor')}</span><div><h3>Ver todo junto</h3><p>Celular del cliente y tablet del personal lado a lado, sincronizados al instante.</p></div><span class="spacer"></span><span style="font-size:26px;display:flex">${ic('play')}</span></a>
    <footer><span>Demo con datos de prueba. Se guarda en este navegador. Sin cobros reales.</span><button data-act="reset">Reiniciar demo</button></footer>
  </main></div>`;
}

/* ===== Web de Club Jagger (basada en template open source MIT Grilli) ===== */
const ctop = (title, sub, back, href = '#/club') => `<div class="ctop">${back ? `<button class="icon-btn" data-act="${back}" aria-label="Volver">${ic('chevL')}</button>` : `<a class="icon-btn" href="${href}" aria-label="Volver">${ic('chevL')}</a>`}<img src="../carta-logo.png" alt="Club Jagger"><div class="t"><b>${title}</b><span>${sub}</span></div></div>`;
const CLUB_ADDR = 'Av. Mitre 1155, Campana, Buenos Aires';
const CLUB_MAPS = 'https://www.google.com/maps/search/?api=1&query=Av.+Mitre+1155,+Campana,+Buenos+Aires';
const CLUB_WA = '5493489216598';
const CLUB_GALLERY = [
  {src:'../media/ig-03-brindis-vino.jpg', title:'Brindis en la mesa', tag:'Noche Jagger', wide:true},
  {src:'../media/ig-05-brindis-amigas.jpg', title:'Tragos de autor', tag:'Barra'},
  {src:'../media/ig-04-pizza.jpg', title:'Pizza a la piedra', tag:'Cocina'},
  {src:'../media/local-vereda.jpg', title:'Vereda con guirnaldas', tag:'Terraza'},
  {src:'../media/local-mural.jpg', title:'Mural Mick Jagger', tag:'Salón · Living'},
  {src:'../media/ig-06-flyer-show.jpg', title:'Shows acústicos & rock', tag:'Viernes en vivo', wide:true},
  {src:'../media/ig-07-gran-apertura.jpg', title:'La esquina de Campana', tag:'Gran Apertura'},
  {src:'../media/ig-01-fachada-bn.jpg', title:'Fachada histórica 1923', tag:'Av. Mitre 1155'},
  {src:'../media/ig-02-cartel-bn.jpg', title:'El cartel iluminado', tag:'Desde las 19 hs', wide:true},
];
const CLUB_POSTERS = [];
const PTS_TIERS = [
  {pts:80, icon:'beer', title:'Pinta tirada o limonada', desc:'Canjeá por tu birra artesanal tirada o limonada fresca de la barra.'},
  {pts:150, icon:'cocktail', title:'Trago de autor', desc:'Elegí cualquiera de nuestra barra de autor, servido en copa o mug rock.'},
  {pts:300, icon:'board', title:'Picada caliente chica', desc:'Ideal para compartir en la mesa con amigos desde las 19 hs.'},
];
function clubMenuItems(names) {
  return names.map(n => { const i = mi(n); return i >= 0 ? {m:MENU[i], i} : null; }).filter(Boolean);
}
// días en que el local no abre (portal/cerrado.json): no se ofrecen en Eventos
let cerrado = {fechas:[], diasDeLaSemana:[], abiertoIgual:[]};
const estaCerrado = d => !cerrado.abiertoIgual.includes(ymd(d)) && (cerrado.fechas.includes(ymd(d)) || cerrado.diasDeLaSemana.includes(d.getDay()));
const diasAbiertos = () => Array.from({length:120}, (_, i) => addDays(new Date(), i + 1)).filter(d => !estaCerrado(d));
function viewClub() {
  const sig = clubMenuItems(['Jagger Sunrise', 'La Pulga', 'El Comandante', 'Fondo de Bikini']);
  const kit = clubMenuItems(['Gimme Shelter', 'Midnight Rambler', 'Brown Sugar', 'Bitch', 'Jagger', 'Picada caliente · chica', 'Sympathy for the Devil', 'Angie']);
  const E = ui.ev;
  const dias = diasAbiertos();
  if (!dias.some(d => ymd(d) === E.date)) E.date = ymd(dias.find(d => d >= addDays(new Date(), 3)) || dias[0]);
  const waMsg = encodeURIComponent(`Hola Club Jagger! Quiero consultar por un evento / grupo grande.\nNombre: ${E.name || '-'}\nPersonas: ${E.people}\nFecha: ${E.date}\nSector: ${E.sector}\nDetalles: ${E.notes || '-'}`);
  const lb = ui.lightbox;
  return `<div class="gc-root" id="gcTop">
    <div class="gc-topbar">
      <div class="gc-container">
        <div class="gc-tb-grp">
          <address class="gc-tb-item">${ic('pin')}<span>${CLUB_ADDR}</span></address>
          <span class="gc-tb-sep" aria-hidden="true"></span>
          <div class="gc-tb-item">${ic('clock')}<span>Miércoles a domingo · Desde las 19 hs</span></div>
        </div>
        <div class="gc-tb-grp">
          <a class="gc-tb-item" href="${CLUB_MAPS}" target="_blank" rel="noopener">${ic('ext')}<span>Cómo llegar</span></a>
          <span class="gc-tb-sep" aria-hidden="true"></span>
          <a class="gc-tb-item" href="https://www.instagram.com/clubjagger/" target="_blank" rel="noopener">${ic('instagram')}<span>@clubjagger</span></a>
        </div>
      </div>
    </div>

    <header class="gc-header">
      <div class="gc-container">
        <a href="#/club" class="gc-brand" data-act="clubScroll" data-v="gcTop">
          <img src="../carta-logo.png" alt="Club Jagger">
          <span class="gc-brand-tx"><b>Club Jagger</b><small>Campana</small></span>
        </a>
        <nav class="gc-nav" aria-label="Navegación principal">
          <button data-act="clubScroll" data-v="el-bar">El Bar</button>
          <button data-act="clubScroll" data-v="destacados">Destacados</button>
          <button data-act="clubScroll" data-v="puntos">Puntos</button>
          <button data-act="clubScroll" data-v="eventos">Eventos +8</button>
          <button data-act="clubScroll" data-v="ubicacion">Ubicación</button>
          <a href="#/carta">Carta</a>
        </nav>
        <div class="gc-hdr-cta">
          <a class="gc-btn solid" href="#/reservar">Reservar</a>
        </div>
        <button class="gc-burger" data-act="clubDrawer" data-v="1" aria-label="Abrir menú">${ic('menu')}</button>
      </div>
    </header>

    ${ui.drawer ? `<div class="gc-drawer-bg open" data-act="clubDrawer" data-v="0"></div>
      <aside class="gc-drawer" aria-label="Menú móvil">
        <div class="gc-drawer-top">
          <span class="gc-brand"><img src="../carta-logo.png" alt="Club Jagger"><span class="gc-brand-tx"><b>Club Jagger</b><small>Desde las 19 hs</small></span></span>
          <button class="gc-drawer-close" data-act="clubDrawer" data-v="0" aria-label="Cerrar menú">${ic('x')}</button>
        </div>
        <div class="gc-drawer-links">
          <button data-act="clubScroll" data-v="el-bar">El Bar &amp; La Noche ${ic('arrowR')}</button>
          <button data-act="clubScroll" data-v="destacados">Cocina &amp; Barra ${ic('arrowR')}</button>
          <button data-act="clubScroll" data-v="puntos">Club de Puntos ${ic('arrowR')}</button>
          <button data-act="clubScroll" data-v="eventos">Eventos y Grupos (+8) ${ic('arrowR')}</button>
          <button data-act="clubScroll" data-v="ubicacion">Ubicación y Horarios ${ic('arrowR')}</button>
          <a href="#/carta">Ver la carta ${ic('arrowR')}</a>
        </div>
        <a class="gc-btn solid" href="#/reservar" style="width:100%">Reservar</a>
        <p style="font-size:14px;color:var(--gc-ivory);margin:0">¿Ya estás en el bar? Escaneá el QR de tu mesa y pedí desde el celular.</p>
        <p style="font-size:12.5px;color:var(--gc-dim);margin-top:auto">${CLUB_ADDR}<br>Miércoles a domingo desde las 19 hs.</p>
      </aside>` : ''}

    <main>
      <!-- HERO CINEMATOGRÁFICO CON VIDEO REAL DE INSTAGRAM -->
      <section class="gc-hero" aria-label="Portada de Club Jagger">
        <div class="gc-hero-media">
          <img class="gc-hero-poster" src="../photos/local-mural.jpg" alt="Salón de Club Jagger">
          <video autoplay muted loop playsinline preload="metadata" poster="../photos/local-mural.jpg" aria-hidden="true">
            <source src="../media/salon.mp4" type="video/mp4">
          </video>
        </div>
        <div class="gc-hero-scrim" aria-hidden="true"></div>
        <div class="gc-hero-in">
          <img class="gc-hero-logo" src="../logo-blanco.png" alt="Club Jagger">
          <h1 class="gc-sr">Club Jagger, bar en Campana</h1>
          <nav class="gc-hero-links" aria-label="Accesos">
            <a class="gc-btn solid" href="#/reservar">Reservas</a>
            <a class="gc-btn ghost" href="#/carta">Carta</a>
          </nav>
          <p class="gc-hero-meta"><span>${CLUB_ADDR}</span><i aria-hidden="true">·</i><span>Miércoles a domingo desde las 19 h</span></p>
        </div>
        <div class="gc-hero-scroll" aria-hidden="true"><i></i></div>
      </section>

      <!-- EL BAR & LA NOCHE (10 FOTOS REALES IG + MURAL + VEREDA) -->
      <section class="gc-section" id="el-bar">
        <div class="gc-container">
          <div class="gc-text-center">
            <h2 class="gc-title">El bar</h2>
          </div>
          <div class="gc-gallery-grid">
            ${CLUB_GALLERY.map(g => `<button class="gc-gcard gc-shine ${g.wide ? 'wide' : ''}" data-act="clubLB" data-src="${g.src}" data-cap="${esc(g.title + ' · ' + g.tag)}">
              <img src="${g.src}" alt="${esc(g.title)}" loading="lazy">
              <div class="cap"><b>${esc(g.title)}</b><span>${esc(g.tag)}</span></div>
            </button>`).join('')}
          </div>
          <div class="gc-ig-row">
            ${CLUB_POSTERS.map(p => `<button class="gc-ig-poster gc-shine" data-act="clubLB" data-src="${p.src}" data-cap="${esc(p.title)}">
              <img src="${p.src}" alt="${esc(p.title)}" loading="lazy">
            </button>`).join('')}
          </div>
        </div>
      </section>

      <!-- BARRA DE AUTOR (Grilli MIT Special Dish) -->
      <section class="gc-special" id="barra-autor">
        <div class="gc-special-img gc-shine">
          <img src="../media/ig-06-flyer-show.jpg" alt="Trago en vaso rockero Club Jagger, hamburguesa y cerveza tirada" loading="lazy">
        </div>
        <div class="gc-special-body">
          <h2 class="gc-title">De autor</h2>
          <ul class="gc-special-list">
            ${sig.map(({m}) => `<li><div><b>${esc(m.name)}</b><small>${esc(m.description)}</small></div><span class="pr">${$$(m.price)}</span></li>`).join('')}
          </ul>
          <div class="gc-acts">
            <a class="gc-btn" href="#/carta">Carta</a>
          </div>
        </div>
      </section>

      <!-- DESTACADOS DE COCINA (Grilli MIT Menu 2-col) -->
      <section class="gc-section alt" id="destacados">
        <div class="gc-container">
          <div class="gc-text-center">
            <h2 class="gc-title">Cocina</h2>
          </div>
          <div class="gc-menu-grid">
            ${kit.map(({m, i}) => `<article class="gc-mitem">
              <img src="${photo(i)}" alt="${esc(m.name)}" loading="lazy">
              <div class="gc-mitem-b">
                <div class="gc-mitem-hd"><b>${esc(m.name)}</b><span class="rule"></span><span class="pr">${$$(m.price)}</span></div>
                <p>${esc(m.description)}</p>
                <span class="gc-mitem-tag">${esc(m.category)}</span>
              </div>
            </article>`).join('')}
          </div>
          <div class="gc-acts center">
            <a class="gc-btn" href="#/carta">Carta completa</a>
            <a class="gc-btn solid" href="#/reservar">Reservar</a>
          </div>
        </div>
      </section>

      <!-- CLUB DE PUNTOS JAGGER -->
      <section class="gc-section" id="puntos">
        <div class="gc-container">
          <div class="gc-text-center">
            <h2 class="gc-title">Puntos</h2>
          </div>
          <div class="gc-pts-grid">
            ${PTS_TIERS.map(t => `<div class="gc-pcard">
              <div class="ico">${ic(t.icon)}</div>
              <div class="pts">${t.pts}<small>puntos</small></div>
              <h3>${esc(t.title)}</h3>
            </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- EVENTOS, CUMPLEAÑOS Y GRUPOS (+8) -->
      <section class="gc-section alt" id="eventos">
        <div class="gc-container">
          <div class="gc-text-center">
            <h2 class="gc-title">Eventos</h2>
          </div>
          <div class="gc-ev-grid">
            <div class="gc-ev-form">
              ${E.err ? `<div class="gc-ev-err">${esc(E.err)}</div>` : ''}
              <form data-submit="evSubmit" novalidate>
                <div class="gc-frow">
                  <div class="gc-field"><label for="evName">Nombre</label><input id="evName" placeholder="Tu nombre" value="${esc(E.name)}"></div>
                  <div class="gc-field"><label for="evPhone">WhatsApp / Celular</label><input id="evPhone" type="tel" placeholder="3489 55 0100" value="${esc(E.phone)}"></div>
                </div>
                <div class="gc-frow">
                  <div class="gc-field"><label for="evDate">Fecha estimada</label><select id="evDate">${dias.map(d => `<option value="${ymd(d)}" ${ymd(d) === E.date ? 'selected' : ''}>${cap(DOWL[d.getDay()])} ${d.getDate()} de ${MON[d.getMonth()]}</option>`).join('')}</select></div>
                  <div class="gc-field"><label for="evPeople">Personas (+8)</label><input id="evPeople" type="number" min="9" max="80" value="${esc(E.people)}"></div>
                </div>
                <div class="gc-field"><label for="evSector">Sector preferido</label>
                  <select id="evSector">
                    <option value="Salón" ${E.sector === 'Salón' ? 'selected' : ''}>Salón principal (cerca del mural / barra)</option>
                    <option value="Vereda" ${E.sector === 'Vereda' ? 'selected' : ''}>Vereda (pérgola con guirnaldas)</option>
                    <option value="Indistinto" ${E.sector === 'Indistinto' ? 'selected' : ''}>Sin preferencia</option>
                  </select>
                </div>
                <div class="gc-field"><label for="evNotes">Ocasión / comentarios</label><textarea id="evNotes" placeholder="Ej: cumple de 30, after oficina, menú de picadas...">${esc(E.notes)}</textarea></div>
                <div class="gc-ev-actions">
                  <button type="submit" class="gc-btn solid">Enviar consulta</button>
                  <a class="gc-btn" href="https://wa.me/${CLUB_WA}?text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
                </div>
                ${E.ok ? `<div class="gc-ev-ok">${ic('checkCircle')}<span>${esc(E.ok)}</span></div>` : ''}
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- UBICACIÓN Y HORARIOS -->
      <section class="gc-section" id="ubicacion">
        <div class="gc-container">
          <div class="gc-map-bar">
            <div>
              <b>${CLUB_ADDR}</b>
              <p>Miércoles a domingo desde las 19 h · Viernes en vivo</p>
            </div>
            <div class="gc-acts">
              <a class="gc-btn" href="${CLUB_MAPS}" target="_blank" rel="noopener">Cómo llegar</a>
              <a class="gc-btn solid" href="#/reservar">Reservar</a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="gc-footer">
      <div class="gc-container">
        <div class="gc-foot-grid">
          <div class="gc-foot-brand">
            <img src="../carta-logo.png" alt="Club Jagger">
            <h3>Club Jagger</h3>
          </div>
          <div class="gc-foot-col">
            <h4>Experiencia</h4>
            <ul>
              <li><a href="#/reservar">Reservar</a></li>
              <li><a href="#/carta">Ver carta completa</a></li>
              <li><button data-act="clubScroll" data-v="eventos">Eventos y grupos (+8)</button></li>
            </ul>
          </div>
          <div class="gc-foot-col">
            <h4>Contacto &amp; Horarios</h4>
            <ul>
              <li>${CLUB_ADDR}</li>
              <li>Miércoles a domingo · Desde las 19 hs</li>
              <li><a href="${CLUB_MAPS}" target="_blank" rel="noopener">Abrir en Google Maps</a></li>
              <li><button data-act="clubScroll" data-v="puntos">Club de Puntos Jagger</button></li>
            </ul>
          </div>
        </div>
        <div class="gc-foot-bottom">
          <span>Basada en templates MIT (Grilli &amp; Konva.js).</span>
        </div>
      </div>
    </footer>

    ${lb ? `<div class="gc-lightbox" data-act="clubLBClose" role="dialog" aria-modal="true">
      <button class="gc-lb-x" data-act="clubLBClose" aria-label="Cerrar imagen">${ic('x')}</button>
      <img src="${lb.src}" alt="${esc(lb.cap)}">
      <div class="gc-lb-cap">${esc(lb.cap)}</div>
    </div>` : ''}
  </div>`;
}

/* ===== Reserva: una sola pantalla interactiva ===== */
const SLOTS = ['20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','00:00','00:30'];
function slotPast(date, time) { if (date !== today()) return false; const n = new Date(); if (n.getHours() < 12) return false; return tmin(time) <= n.getHours() * 60 + n.getMinutes() + 30; }
const slotOK = (date, time, people) => !slotPast(date, time) && freeUnits(date, time, people).length > 0;
function syncRes() {
  const R = ui.res;
  if (!R.time || !slotOK(R.date, R.time, R.people)) R.time = SLOTS.find(s => slotOK(R.date, s, R.people)) || null;
  if (R.table && !(R.time && freeUnits(R.date, R.time, R.people).some(u => u.id === R.table))) R.table = null;
}
function viewReserve() {
  const R = ui.res;
  if (R.done) return viewResDone();
  syncRes();
  const days = Array.from({length:14}, (_, i) => addDays(new Date(), i));
  const free = R.time ? freeUnits(R.date, R.time, R.people) : [], okIds = new Set(free.flatMap(u => u.ids));
  const sel = R.table ? ids(R.table) : [], u = R.table && unitById(R.table);
  const dayTxt = d => { const k = ymd(d); return `${k === today() ? 'Hoy' : k === ymd(addDays(new Date(), 1)) ? 'Mañana' : DOWL[d.getDay()][0].toUpperCase() + DOWL[d.getDay()].slice(1)} ${d.getDate()} ${MON[d.getMonth()]}`; };
  const note = !R.time ? 'No quedan mesas ese día para tu grupo. Probá otro día.' : u ? `${u.sector} · hasta ${u.seats} personas${u.ids.length > 1 ? ' · las juntamos para tu grupo' : ''}` : `Tocá una mesa dorada en el plano. Hay ${free.length} libres a las ${R.time}.`;
  return `<div class="cust wide res2">${ctop('Reservá tu mesa', 'Club Jagger')}
    ${R.error ? `<div class="err">${ic('alert')}<span>${esc(R.error)}</span></div>` : ''}
    <div class="rbar">
      <label class="pill"><span>Personas</span><select data-ch="people" aria-label="Personas">${[1,2,3,4,5,6,7,8].map(n => `<option value="${n}" ${R.people === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="pill"><span>Día</span><input type="date" data-ch="date" aria-label="Día" min="${today()}" value="${R.date}"></label>
      <label class="pill"><span>Hora</span><select data-ch="time" aria-label="Hora">${R.time ? '' : '<option>Sin lugar</option>'}${SLOTS.map(t => `<option value="${t}" ${R.time === t ? 'selected' : ''} ${slotOK(R.date, t, R.people) ? '' : 'disabled'}>${t}</option>`).join('')}</select></label>
    </div>
    <div class="planwrap">${R.time
      ? konvaSlot('reservar', id => sel.includes(id) ? 'sel' : okIds.has(id) ? 'ok' : 'no', id => okIds.has(id) && !sel.includes(id) ? `${tableById(id).seats}p` : '', null, 'dark', 660)
      : konvaSlot('reservar', () => 'no', null, null, 'dark', 660)}</div>
    <div class="rlegend" aria-hidden="true"><span class="ok"><i></i>Disponible</span><span class="sel"><i></i>Elegida</span><span class="no"><i></i>Ocupada / No entra</span></div>
    <p class="rnote">¿Más de 8 personas o un evento? <a href="#/club" data-act="goEventos">Dejanos una consulta para grupos (+8) →</a></p>
    <div class="dock"><div class="in rdock"><div class="rsum"><b>${u ? `Reservar ${tlow(u.id)} · ${R.time}` : R.time ? `${R.people} ${R.people === 1 ? 'persona' : 'personas'} · ${R.time}` : 'Sin lugar'}</b><span>${note}</span></div><button class="btn primary lg" data-act="resOpen" ${u ? '' : 'disabled'}>Reservar</button></div></div></div>`;
}
function resSheet(err = '') {
  const R = ui.res, u = unitById(R.table);
  openSheet(`${mhead('Confirmá tu reserva', `${tname(u.id)} · ${u.sector}`)}
    <div class="sum" style="margin:14px 0"><div class="l">${ic('calendar')}<span>Día</span><b>${dateLabel(R.date)}</b></div><div class="l">${ic('clock')}<span>Horario</span><b>${R.time} h</b></div><div class="l">${ic('users')}<span>Personas</span><b>${R.people}</b></div></div>
    ${err ? `<div class="err" style="margin:0 0 12px">${ic('alert')}<span>${esc(err)}</span></div>` : ''}
    <label class="field"><span>Nombre</span><input id="fName" autocomplete="name" placeholder="¿A nombre de quién?" value="${esc(R.name)}"></label>
    <label class="field"><span>Celular</span><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Por si hay que avisarte algo" value="${esc(R.phone)}"></label>
    <button class="btn primary lg block" data-act="resConfirm">${ic('check')} Confirmar reserva</button>
    <p class="foot" style="padding-bottom:0">Sin crear cuenta. Si hace falta, el local te asigna otra mesa parecida.</p>`, 'res');
}
function viewResDone() {
  const r = S.reservations.find(x => x.id === ui.res.done);
  if (!r) { ui.res = freshRes(); return viewReserve(); }
  const cancelled = r.status === 'cancelada', first = ids(r.tableId)[0];
  return `<div class="cust">${ctop('Club Jagger', cancelled ? 'Reserva cancelada' : 'Reserva confirmada')}
    <div class="ticket">
      <div class="tt"><div class="okc">${ic(cancelled ? 'x' : 'check')}</div><div><h2>${cancelled ? 'Reserva cancelada' : `¡Listo, ${esc(r.name.split(' ')[0])}!`}</h2><p>${cancelled ? 'La mesa quedó libre.' : 'Te esperamos. Guardá este código.'}</p></div></div>
      <div class="tb"><div><small>Código</small><b>${r.code}</b></div><div><small>Mesa</small><b>${tname(r.tableId)}</b></div><div><small>Día</small><b>${dateLabel(r.date)}</b></div><div><small>Horario</small><b>${r.time} h · ${r.people} pers.</b></div></div>
      ${cancelled ? '' : `<div class="cut"></div><div class="qr"><div class="code" data-qr="${esc(mesaURL(first))}"></div><div><b>Al llegar, escaneá el QR de la mesa</b><p>Abrís la carta de la ${tlow(first)} y pedís sin crear una cuenta. El mozo también te atiende.</p></div></div>`}
    </div>
    <div class="blk" style="display:grid;gap:10px">
      ${cancelled ? '' : `<a class="btn primary lg block" href="#/mesa/${first}">${ic('qr')} Ya llegué: abrir la carta</a><button class="btn danger block" data-act="resCancel" data-id="${r.id}">${ic('x')} Cancelar reserva</button>`}
      <button class="btn ghost block" data-act="resNew">${ic('calendar')} Hacer otra reserva</button>
    </div></div>`;
}

/* ===== Carta simple: categorías grandes y después productos con aire ===== */
const GROUPS = {comer:'Para comer', tomar:'Para tomar'};
const groupOf = c => DRINKS.has(c) ? 'tomar' : 'comer';
const catsOf = g => [...new Set(MENU.filter(m => m.price > 0).map(m => m.category))].filter(c => groupOf(c) === g);
function menuBrowser(mode) {
  const Mn = ui.menu, cart = ui.mesa.cart;
  if (!Mn.cat) {
    const tile = c => { const n = MENU.filter(m => m.category === c && m.price > 0).length, inCart = [...cart].filter(([i]) => MENU[i].category === c).reduce((s, [, q]) => s + q, 0), pi = MENU.findIndex(m => m.category === c && m.photo); return `<button class="cat ph" data-act="menuCat" data-v="${esc(c)}">${pi >= 0 ? `<img loading="lazy" src="${photo(pi)}" alt="">` : ''}${inCart ? `<span class="badge">${inCart}</span>` : ''}<span class="tx"><b>${esc(c)}</b><small>${n} ${n === 1 ? 'opción' : 'opciones'}</small></span></button>`; };
    return Object.entries(GROUPS).map(([g, t]) => `<h3 class="sect">${t}</h3><div class="catgrid ph">${catsOf(g).map(tile).join('')}</div>`).join('');
  }
  const sib = catsOf(groupOf(Mn.cat));
  return `<div class="mh"><button class="icon-btn" data-act="menuBack" aria-label="Volver a la carta">${ic('chevL')}</button><h2>${esc(Mn.cat)}</h2></div>
    <div class="chips-x" style="margin:0;padding:10px 16px 0">${sib.map(c => `<button class="chip ${c === Mn.cat ? 'on' : ''}" data-act="menuCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="clist">${MENU.map((m, i) => m.category !== Mn.cat || !(m.price > 0) ? '' : itemRow(m, i, cart.get(i) || 0, mode)).join('')}</div>`;
}
const itemRow = (m, i, n, mode) => `<div class="item ${n ? 'in' : ''}"><img loading="lazy" src="${photo(i)}" alt=""><div class="ib"><b>${esc(m.name)}</b>${m.description ? `<p>${esc(m.description)}</p>` : ''}<div class="if"><span class="pr">${$$(m.price)}</span>${mode !== 'order' ? '' : n ? `<div class="qtyh"><button data-act="cartSub" data-i="${i}" aria-label="Quitar ${esc(m.name)}">${ic('minus')}</button><span>${n}</span><button class="plus" data-act="cartAdd" data-i="${i}" aria-label="Agregar ${esc(m.name)}">${ic('plus')}</button></div>` : `<button class="addb" data-act="cartAdd" data-i="${i}" aria-label="Agregar ${esc(m.name)}">${ic('plus')} Agregar</button>`}</div></div></div>`;
function viewCarta() {
  return `<div class="cust">${ctop('Nuestra carta', 'Club Jagger')}${menuBrowser('view')}<p class="foot">Fotos ilustrativas. Para pedir, escaneá el QR de tu mesa.</p>
    <div class="dock"><div class="in"><a class="btn primary lg" href="#/reservar">${ic('calendar')} Reservar mesa</a></div></div></div>`;
}

/* ===== Mesa / QR ===== */
function viewMesa(id) {
  const t = tableById(id);
  if (!t) return `<div class="cust">${ctop('Club Jagger', 'Carta')}<div class="empty">${ic('alert')}<h2 style="font-size:24px;color:var(--ink)">Este QR no es válido</h2><p style="margin-top:8px">Pedile al mozo y te tomamos el pedido en la mesa.</p><a class="btn primary" style="margin-top:20px" href="#/club">Volver</a></div></div>`;
  const M = ui.mesa;
  if (M.lastTable !== id) { M.lastTable = id; M.cart = new Map(); M.notes = new Map(); M.tab = route.parts[2] === 'pedido' ? 'pedido' : route.parts[2] === 'puntos' ? 'puntos' : 'carta'; ui.menu = freshMenu(); }
  const rk = route.parts.join('/'); if (M.lastRoute !== rk) { M.lastRoute = rk; M.tab = route.parts[2] === 'pedido' ? 'pedido' : route.parts[2] === 'puntos' ? 'puntos' : 'carta'; }
  const a = acct(id), mine = a ? a.items : [];
  const r = resOf(id)[0], guest = (a && a.guest) || (r && r.name);
  const active = mine.filter(i => i.status !== 'entregado').length;
  const first = guest ? esc(guest.split(' ')[0]) : '';
  const mozo = `<button class="mozob" data-act="mozoSheet" data-id="${id}">${ic('bell')}<span>Mozo</span></button>`;
  const top = (ti, su, href) => ctop(ti, su, null, href).replace(/<\/div><\/div>$/, `</div>${mozo}</div>`);
  const tabBar = `<div class="mesa-tabs" role="tablist">
    <button class="${M.tab === 'carta' ? 'on' : ''}" data-act="mesaTab" data-v="carta">${ic('utensils')} Carta</button>
    <button class="${M.tab === 'pedido' ? 'on' : ''}" data-act="mesaTab" data-v="pedido">${ic('receipt')} Pedido${mine.length ? `<span class="dotn">${active || mine.length}</span>` : ''}</button>
    <button class="${M.tab === 'puntos' ? 'on' : ''}" data-act="mesaTab" data-v="puntos">${ic('star')} Puntos</button>
  </div>`;
  let count = 0, sum = 0; for (const [i, n] of M.cart) { count += n; sum += n * MENU[i].price; }
  const dockHTML = M.tab === 'carta' && count ? `<button class="cartbar" data-act="openCart"><span class="n">${count}</span> Ver pedido <span class="tot">${$$(sum)}</span></button>`
    : M.tab === 'carta' && mine.length ? `<button class="btn lg" data-act="mesaTab" data-v="pedido">${ic('receipt')} Tu pedido${active ? ` · ${active} en camino` : ' · todo entregado'}</button>` : '';
  if (M.tab === 'pedido') return `<div class="cust">${ctop('Tu pedido', `${tname(id)} · Club Jagger`, 'mesaBack').replace(/<\/div><\/div>$/, `</div>${mozo}</div>`)}${tabBar}${viewTrack(id)}</div>`;
  if (M.tab === 'puntos') return `<div class="cust">${ctop('Puntos Jagger', `${tname(id)} · Club Jagger`, 'mesaBack').replace(/<\/div><\/div>$/, `</div>${mozo}</div>`)}${tabBar}${viewMesaPuntos(id)}</div>`;
  return `<div class="cust">${top(first ? `Hola, ${first}` : tname(id), first ? `${tname(id)} · ${t.sector}` : `${t.sector} · Club Jagger`)}${tabBar}${menuBrowser('order')}<p class="foot">Fotos ilustrativas. Demo sin cobros reales.</p>
    ${dockHTML ? `<div class="dock"><div class="in">${dockHTML}</div></div>` : ''}</div>`;
}
function viewMesaPuntos(id) {
  const a = acct(id), total = acctTotal(a), cartSum = [...ui.mesa.cart].reduce((s, [i, n]) => s + n * MENU[i].price, 0);
  const earn = Math.floor((total + cartSum) / 1000);
  const basePts = 65; // saldo ilustrativo del cliente frecuente para mostrar el progreso
  const proj = basePts + earn;
  const M = ui.mesa;
  return `<div class="pts-box">
    <div class="pts-hero">
      <div class="pnum">${proj}</div>
      <div><b>Club de Puntos Jagger</b><p>1 punto cada $1.000 consumidos.${earn ? ` Esta mesa suma <b>+${earn} pts</b> al pagar.` : ' Pedí desde la carta para empezar a sumar.'}</p></div>
    </div>
    <div class="arca-box" style="margin-top:14px">
      <label for="ptsPhone">Sumar puntos con tu celular (opcional)</label>
      <div style="display:flex;gap:8px">
        <input id="ptsPhone" type="tel" placeholder="3489 55 0123" value="${esc(M.ptsPhone)}">
        <button class="btn primary" style="min-height:44px;padding:0 16px;white-space:nowrap" data-act="savePtsPhone">Guardar</button>
      </div>
      ${M.ptsSaved ? `<p style="font-size:12.5px;color:var(--greenInk);margin-top:6px">Listo, no hace falta crear cuenta: el mozo acredita los puntos al cerrar la mesa.</p>` : `<p style="font-size:12px;color:var(--ink3);margin-top:6px">Sin contraseña ni app. Solo tu número si querés acumular.</p>`}
    </div>
    <h4 class="sta" style="margin:20px 0 8px">Canjes disponibles</h4>
    <div class="pts-tiers">
      ${PTS_TIERS.map(t => `<div class="pts-tier ${proj >= t.pts ? 'reach' : ''}"><div class="pv">${t.pts}<small>pts</small></div><div><b>${esc(t.title)}</b><span>${esc(t.desc)}</span></div>${proj >= t.pts ? `<span class="badge-ok">Alcanzable</span>` : ''}</div>`).join('')}
    </div>
  </div>`;
}
function viewTrack(id) {
  const a = acct(id);
  if (!a || !a.items.length) return `<div class="empty">${ic('receipt')}<p>Todavía no pediste nada.<br>Elegí de la carta y lo mandamos a cocina y barra.</p><button class="btn primary" style="margin-top:16px" data-act="mesaTab" data-v="carta">${ic('utensils')} Ver la carta</button></div>`;
  const batches = [];
  for (const i of a.items) { let b = batches.find(x => x.id === i.batch); if (!b) batches.push(b = {id:i.batch, at:i.at, by:i.by, items:[]}); b.items.push(i); }
  batches.sort((x, y) => y.at - x.at);
  const stepN = {pendiente:1, preparando:2, listo:3, entregado:4};
  const bill = S.calls.find(c => c.tableId === id && c.type === 'cuenta');
  const earn = Math.floor(acctTotal(a) / 1000);
  return `<div class="track">${batches.map(b => `<div class="tcard"><div class="hd">${ic(b.by === 'QR' ? 'qr' : 'user')}<span>${b.by === 'QR' ? 'Pedido desde el QR' : 'Pedido al mozo'}</span><span class="spacer"></span><span data-since="${b.at}">${ago(b.at)}</span></div>
    ${b.items.map(i => `<div class="titem"><div class="st ${i.status}">${ic(ITEM_IC[i.status])}</div><div style="flex:1;min-width:0"><b>${i.qty} × ${esc(i.name)}</b><small>${i.station === 'barra' ? 'Barra' : 'Cocina'} · ${ITEM_TXT[i.status]}</small>${i.note ? `<span class="t-note">${ic('note')} ${esc(i.note)}</span>` : ''}<div class="bar4">${[1,2,3,4].map(k => `<i class="${stepN[i.status] >= k ? 'on' : ''}"></i>`).join('')}</div></div></div>`).join('')}</div>`).join('')}
    <div class="billbox"><div class="tot"><span>Cuenta de la mesa</span><b>${$$(acctTotal(a))}</b></div>
      <p style="font-size:13px;color:var(--violetInk);margin-top:8px;display:flex;align-items:center;gap:6px">${ic('star')} Esta cuenta suma <b>+${earn} pts Jagger</b></p>
      ${bill ? `<p class="tag bill" style="margin-top:12px;white-space:normal">${ic('bell')} Ya pediste la cuenta · ${esc(bill.method)}${bill.arca ? ` · ${esc(bill.arca)}` : ''}${bill.arcaNote ? ` (${esc(bill.arcaNote)})` : ''}</p>` : `<button class="btn primary block" style="margin-top:14px" data-act="askBill" data-id="${id}">${ic('receipt')} Pedir la cuenta</button>`}
      <p class="note">El estado lo marcan cocina y barra. Si algo no aparece, avisale al mozo.</p></div></div>`;
}

/* ===== Personal (tablet) ===== */
const SECTIONS = [{k:'salon', t:'Salón', i:'plan'}, {k:'cocina', t:'Cocina', i:'chef'}, {k:'barra', t:'Barra', i:'cocktail'}, {k:'reservas', t:'Reservas', i:'calendar'}, {k:'caja', t:'Caja', i:'cash'}];
function stationTickets(st) {
  const out = [];
  for (const [tid, a] of Object.entries(S.accounts)) for (const i of a.items) {
    if (i.station !== st || i.status === 'entregado') continue;
    const key = `${tid}|${i.batch}|${i.status}`;
    let tk = out.find(x => x.key === key);
    if (!tk) out.push(tk = {key, tableId:tid, status:i.status, at:i.at, by:i.by, items:[]});
    tk.items.push(i);
  }
  return out.sort((a, b) => a.at - b.at);
}
function viewStaff(sec) {
  if (!SECTIONS.some(s => s.k === sec)) sec = 'salon';
  const badge = {cocina: stationTickets('cocina').filter(t => t.status === 'pendiente').length, barra: stationTickets('barra').filter(t => t.status === 'pendiente').length, salon: S.calls.length};
  const cur = SECTIONS.find(s => s.k === sec), n = new Date();
  const nav = SECTIONS.map(s => `<button class="navb ${s.k === sec ? 'on' : ''}" title="${s.t} (tecla ${SECTIONS.indexOf(s) + 1})" data-act="go" data-v="#/personal/${s.k}">${ic(s.i)}${s.t}${badge[s.k] ? `<span class="badge">${badge[s.k]}</span>` : ''}</button>`).join('');
  const body = {salon:staffSalon, cocina:() => staffKDS('cocina'), barra:() => staffKDS('barra'), reservas:staffReservas, caja:staffCaja}[sec]();
  const fill = ['salon','cocina','barra'].includes(sec);
  return `<div class="staff"><nav class="rail" aria-label="Secciones"><span class="mark">${ic('chef')}</span><span class="wm">nova</span>${nav}<span class="sp"></span><button class="navb" data-act="reset">${ic('refresh')}Reiniciar</button><button class="navb" data-act="go" data-v="#/">${ic('home')}Salir</button></nav>
    <div class="main"><div class="topbar"><img class="club" src="../carta-logo.png" alt="Club Jagger"><h1>${cur.t}</h1><span class="spacer"></span>
      ${S.cash.open ? `<span class="tag ok"><span class="dot"></span>Caja abierta</span>` : `<span class="tag bad">${ic('lock')} Caja cerrada</span>`}
      <span class="nova-firma">${ic('chef')}<b>nova</b></span>
      <span class="date">${cap(DOWL[n.getDay()])} ${n.getDate()} ${MON[n.getMonth()]}</span><span class="clk" data-clock></span></div>
      <div class="content ${fill ? 'fill' : ''} ${sec === 'cocina' || sec === 'barra' ? 'kdsv' : ''}">${body}</div></div>
    <nav class="bottombar" aria-label="Secciones">${nav}</nav></div>`;
}
function alertsBar() {
  if (!S.calls.length) return '';
  return `<div class="alerts">${S.calls.map(c => c.type === 'cuenta'
    ? `<div class="alert">${ic('receipt')}<span>${tname(c.tableId)} pide la cuenta · ${esc(c.method)}${c.arca && c.arca !== 'Consumidor Final' ? ` · <b>${esc(c.arca)}</b>` : ''}${c.arcaNote ? ` (${esc(c.arcaNote)})` : ''}</span><button class="btn" data-act="selTable" data-id="${c.tableId}">Ver mesa</button></div>`
    : `<div class="alert mozo">${ic('bell')}<span>${tname(c.tableId)} llama al mozo · <span data-since="${c.at}">${ago(c.at)}</span></span><button class="btn" data-act="dismissCall" data-id="${c.id}">Voy</button></div>`).join('')}</div>`;
}
function staffSalon() {
  const cnt = {free:0, res:0, busy:0, bill:0};
  TABLES.forEach(t => cnt[tableStatus(t.id)]++);
  const sel = ui.staff.sel && tableById(ui.staff.sel);
  const sub = id => { const st = tableStatus(id); if (st === 'res') return resOf(id).filter(r => r.status === 'confirmada').sort((a, b) => tmin(a.time) - tmin(b.time))[0]?.time || ''; if (st === 'bill') return 'cuenta'; if (st === 'busy') { const a = acct(id); return a && a.items.length ? `$${Math.round(acctTotal(a)/1000)}k` : 'llegó'; } return `${tableById(id).seats}p`; };
  return `${alertsBar()}
    <div class="stats">${[['free','Libres'], ['busy','En espera'], ['bill','Por cerrar'], ['res','Reservadas']].map(([st, t]) => `<button class="stat st-${st} ${ui.staff.filtro === st ? 'on' : ''}" aria-pressed="${ui.staff.filtro === st}" data-act="filtroEstado" data-v="${st}"><i class="pto"></i><div><b>${cnt[st]}</b><span>${t}</span></div></button>`).join('')}
      <div class="vista ${ui.staff.lista ? 'en-lista' : ''}" role="group" aria-label="Cómo ver las mesas">${[[false,'Plano'],[true,'Lista']].map(([v, t]) => `<button type="button" aria-pressed="${!!ui.staff.lista === v}" data-act="vistaSalon" data-v="${v ? 'lista' : 'plano'}">${v ? '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>' : '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>'}<span>${t}</span></button>`).join('')}</div></div>
    <div class="salon ${sel ? '' : 'nosel'} ${!sel && ui.staff.lista && listaAlLado.matches ? 'lado' : ''}">${ui.staff.lista && !listaAlLado.matches ? listaMesas() : `<div class="floor">${konvaSlot('salon', id => tableStatus(id), sub, ui.staff.sel, 'light', 700, ui.staff.filtro && (id => tableStatus(id) !== ui.staff.filtro))}</div>`}
      ${sel ? tablePanel(sel) : ui.staff.lista && listaAlLado.matches ? listaMesas() : ''}</div>`;
}
/* Vista de lista: en celular reemplaza al plano; en pantallas anchas va al costado */
const listaAlLado = matchMedia('(min-width:700px) and (min-height:500px)');
listaAlLado.addEventListener('change', () => { if (route.name === 'personal') render(); });
function listaMesas() {
  const f = ui.staff.filtro, call = id => S.calls.find(c => c.tableId === id && c.type === 'cuenta');
  const prox = id => resOf(id).filter(r => r.status === 'confirmada').sort((a, b) => tmin(a.time) - tmin(b.time))[0];
  // primero lo que más espera
  const peso = {bill:id => call(id).at, busy:id => acct(id)?.openedAt || 0, res:id => tmin(prox(id).time), free:id => +id};
  const VACIO = {free:'No quedan mesas libres.', busy:'Ninguna mesa en espera.', bill:'Ninguna mesa pidió la cuenta.', res:'No hay reservas por llegar.'};
  const TIT = {free:'Libres', busy:'En espera', bill:'Por cerrar', res:'Reservadas'};
  let orden = 0; // las filas entran de a una
  const fila = (t, st) => {
    const a = acct(t.id), hay = !!a?.items.length, r = prox(t.id), aca = resOf(t.id).find(x => x.status === 'llego');
    const quien = aca?.name || a?.guest, listos = hay ? a.items.filter(i => i.status === 'listo').length : 0;
    const gente = st === 'res' ? r.people : st !== 'free' && aca ? aca.people : 0;
    const lugar = `${st === 'res' && ids(r.tableId).length > 1 ? tname(r.tableId) : t.sector} · ${gente ? `${gente} personas` : `para ${t.seats}`}`;
    const [dato, extra] = {
      free: () => [`${t.seats} lugares`, t.sector],
      busy: () => [hay ? $$(acctTotal(a)) : 'Sin pedido', [listos ? `<em>${listos} ${listos === 1 ? 'listo' : 'listos'}</em>` : a?.openedAt ? `<span data-since="${a.openedAt}">${ago(a.openedAt)}</span>` : '', quien && esc(quien)].filter(Boolean).join(' · ')],
      bill: () => [$$(acctTotal(a)), `${esc(call(t.id).method || 'Cuenta')} · <span data-since="${call(t.id).at}">${ago(call(t.id).at)}</span>`],
      res: () => [`${r.time} h`, `${esc(r.name)}`],
    }[st]();
    const [act, id, txt] = st === 'free' ? ['openPOS', t.id, 'Tomar pedido'] : st === 'res' ? ['resArrive', r.id, 'Llegó'] : st === 'bill' && hay ? ['openPay', t.id, 'Cobrar'] : ['selTable', t.id, 'Ver mesa'];
    return `<li class="lm st-${st}" style="--i:${Math.min(orden++, 9)}"><button type="button" class="lm-ver" data-act="selTable" data-id="${t.id}" aria-label="Ver ${tlow(t.id)}, ${STATUS_TXT[st]}"><span class="lm-n">${t.id}</span><span class="lm-tx"><b>${dato}</b>${extra ? `<span>${extra}</span>` : ''}${st === 'free' ? '' : `<small>${lugar}</small>`}</span></button><button type="button" class="lm-go" data-act="${act}" data-id="${id}" aria-label="${txt}, ${tlow(t.id)}">${txt}</button></li>`;
  };
  const grupo = st => {
    const l = TABLES.filter(t => tableStatus(t.id) === st).sort((x, y) => peso[st](x.id) - peso[st](y.id));
    if (!l.length) return f ? `<p class="lm-vacio">${VACIO[st]}</p>` : '';
    return `${f ? '' : `<h2 class="lm-t">${TIT[st]}</h2>`}<ul>${l.map(t => fila(t, st)).join('')}</ul>`;
  };
  return `<section class="lista-m" data-key="${f || 'todas'}" aria-label="${f ? TIT[f] : 'Todas las mesas'}">${(f ? [f] : ['bill','busy','res','free']).map(grupo).join('')}</section>`;
}
function tablePanel(t) {
  const st = tableStatus(t.id), a = acct(t.id), items = a ? a.items : [];
  const r = resOf(t.id)[0], ready = items.filter(i => i.status === 'listo').length;
  const col = {free:'#c9c4dc', res:'var(--amber)', busy:'var(--violet)', bill:'var(--green)'}[st];
  const toda = ui.staff.hojaToda;
  return `<aside class="panel ${toda ? 'toda' : ''} ${items.length ? '' : r ? 'corta' : 'corta libre'}"><button type="button" class="asa" data-act="hojaMesa" aria-expanded="${!!toda}" aria-label="Ver la mesa completa"></button><div class="ph"><div class="badge-n" style="background:${st === 'free' ? 'var(--surface2)' : col};color:${st === 'free' || st === 'res' ? 'var(--ink)' : st === 'bill' ? '#082018' : '#fff'}">${t.id}</div><div class="who"><div class="tl"><h2>${tname(t.id)}</h2><span class="tag ${st}">${STATUS_TXT[st]}</span></div><span class="muted">${t.sector} · ${t.seats} personas</span></div><span class="spacer"></span><button class="icon-btn" data-act="selTable" data-id="" aria-label="Cerrar">${ic('x')}</button></div>
    <div class="pb">
      ${r ? `<div class="resbox">${ic('calendar')}<div><b>${esc(r.name)} · ${r.time} h</b><div style="font-size:13px">${r.people} personas · ${tname(r.tableId)} · ${r.status === 'llego' ? 'ya llegaron' : r.code}</div></div></div>` : ''}
      ${items.length ? ['cocina', 'barra'].map(sta => { const g = items.filter(i => i.station === sta); return g.length ? `<h4 class="sta">${sta === 'barra' ? 'Barra' : 'Cocina'}</h4>` + g.map(i => `<div class="oi"><img src="${photo(i.idx)}" alt=""><div style="min-width:0;flex:1"><b><span class="q">${i.qty}×</span> ${esc(i.name)}</b><small><span class="tag ${i.status === 'listo' ? 'ok' : i.status === 'preparando' ? 'res' : 'free'}" style="padding:2px 8px">${ic(ITEM_IC[i.status])} ${ITEM_TXT[i.status]}</span>${i.by}</small>${i.note ? `<span class="oi-note">Nota: ${esc(i.note)}</span>` : ''}<div class="oi-ctrl"><button data-act="itemSub" data-id="${t.id}" data-uid="${i.uid}" aria-label="Restar 1">${ic('minus')}</button><span>${i.qty}</span><button data-act="itemAdd" data-id="${t.id}" data-uid="${i.uid}" aria-label="Sumar 1">${ic('plus')}</button><button class="del" data-act="itemDel" data-id="${t.id}" data-uid="${i.uid}" aria-label="Eliminar ítem">${ic('x')}</button></div></div><span class="amt">${$$(i.price * i.qty)}</span></div>`).join('') : ''; }).join('')
        : `<div class="empty">${ic(st === 'res' ? 'calendar' : 'utensils')}<p>${st === 'res' ? 'Esperando que lleguen.' : 'Sin consumos todavía.'}</p></div>`}
      ${items.length ? `<div class="ptotal"><span class="muted">Total</span><b>${$$(acctTotal(a))}</b></div>` : ''}
    </div>
    <div class="pf">
      ${r && r.status === 'confirmada' ? `<button class="btn soft lg" data-act="resArrive" data-id="${r.id}">${ic('door')} Llegaron</button>` : ''}
      <div class="row"><button class="btn lg" style="flex:1" data-act="openPOS" data-id="${t.id}">${ic('plus')} ${items.length ? 'Agregar' : 'Tomar pedido'}</button><button class="icon-btn" style="width:62px;height:62px;border-radius:16px" data-act="showQR" data-id="${t.id}" aria-label="QR de la mesa">${ic('qr')}</button></div>
      ${ready ? `<button class="btn soft" data-act="deliverReady" data-id="${t.id}">${ic('check')} Entregar ${ready} ${ready === 1 ? 'listo' : 'listos'}</button>` : ''}
      ${items.length ? `<button class="btn primary lg" data-act="openPay" data-id="${t.id}">${ic('cash')} Cobrar ${$$(acctTotal(a))}</button>` : ''}
    </div></aside>`;
}
/* Teléfono en vertical: la mesa abierta es una hoja a media altura y el plano se desliza hasta esa mesa.
   La altura de reposo es el min-height del panel (--media en app.css).
   Se arrastra desde la manija o la cabecera: arriba muestra todo, abajo vuelve a la mitad o cierra.
   No usa la clase .sheet, así touch.js (arrastrar para cerrar) no la toca. */
const hojaCelu = matchMedia('(max-width:699px) and (orientation:portrait)');
let hoja = null, hojaMovida = 0;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const deslizar = (el, top) => el.scrollTo({top, behavior: quieto.matches ? 'auto' : 'smooth'});
let planoAntes = null; // dónde estaba la pantalla antes de abrir la mesa
function mostrarMesa() { // deja la mesa elegida en el centro de lo que la hoja no tapa
  const cont = $('.staff .content'), slot = $('.staff .floor .konva-slot'), panel = $('.staff .panel');
  const y = slot && window.JaggerFloorPlan?.centro(slot);
  if (!panel || y == null) return;
  planoAntes ??= cont.scrollTop;
  const c = cont.getBoundingClientRect(), libre = innerHeight - parseFloat(getComputedStyle(panel).minHeight) - c.top;
  deslizar(cont, cont.scrollTop + slot.getBoundingClientRect().top - c.top + y - libre / 2);
}
function volverPlano() {
  if (planoAntes != null) deslizar($('.staff .content'), planoAntes);
  planoAntes = null;
}
// con reloj y no con onfinish: en un equipo exigido ese aviso llega tarde
function sacarHoja(el, ms) { setTimeout(() => { if (el.isConnected && el.dataset.sale) A.selTable({ya: true}); }, quieto.matches ? 0 : ms); }
function ponerHoja(toda) { // sin render(): redibujar el plano frenaría la animación
  ui.staff.hojaToda = toda;
  $('.staff .panel')?.classList.toggle('toda', toda);
  $('.staff .panel .asa')?.setAttribute('aria-expanded', toda);
}
document.addEventListener('pointerdown', e => {
  if (hoja || !e.isPrimary || e.button || !hojaCelu.matches || e.target.closest('.icon-btn')) return;
  const el = e.target.closest('.staff .panel .asa,.staff .panel .ph')?.closest('.panel');
  if (!el) return;
  const alto = el.offsetHeight, techo = innerHeight - 64;
  hoja = {el, id: e.pointerId, y: e.clientY, alto, techo, media: parseFloat(getComputedStyle(el).minHeight) || alto, h: alto, v: 0, uy: e.clientY, ut: e.timeStamp, activo: false};
});
document.addEventListener('pointermove', e => {
  if (!hoja || e.pointerId !== hoja.id) return;
  const {el} = hoja, dy = e.clientY - hoja.y;
  if (!hoja.activo) {
    if (Math.abs(dy) < 6) return;
    hoja.activo = true;
    el.setPointerCapture(hoja.id);
  }
  const dt = e.timeStamp - hoja.ut;
  if (dt > 0) { hoja.v = (e.clientY - hoja.uy) / dt; hoja.uy = e.clientY; hoja.ut = e.timeStamp; }
  hoja.h = Math.min(hoja.techo, hoja.alto - dy);
  el.classList.add('arrastra');
  el.style.height = `${Math.max(hoja.media, hoja.h)}px`;
  el.style.translate = `0 ${Math.max(0, hoja.media - hoja.h)}px`;
});
function soltarHoja(e) {
  if (!hoja || e.pointerId !== hoja.id) return;
  const {el, h, media, techo, alto, activo} = hoja, v = e.timeStamp - hoja.ut > 100 ? 0 : hoja.v; hoja = null;
  if (!activo) return;
  hojaMovida = e.timeStamp;
  const cancelado = e.type === 'pointercancel', desdeMedia = alto < (media + techo) / 2;
  if (!cancelado && (h < media * .65 || (v > .5 && desdeMedia && h < media))) {
    el.dataset.sale = 1;
    el.animate([{translate: el.style.translate}, {translate: '0 100%'}], {duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200, easing: 'ease-out', fill: 'forwards'});
    sacarHoja(el, 200);
    volverPlano();
    return;
  }
  el.classList.remove('arrastra');
  el.offsetHeight; // parte desde donde quedó el dedo
  el.style.height = el.style.translate = '';
  ponerHoja(cancelado ? ui.staff.hojaToda : v < -.4 || (v <= .4 && h > (media + techo) / 2));
}
document.addEventListener('pointerup', soltarHoja);
document.addEventListener('pointercancel', soltarHoja);
// soltar la manija después de arrastrarla no cuenta como toque
document.addEventListener('click', e => { if (hojaMovida && e.timeStamp - hojaMovida < 80 && e.target.closest('.staff .panel')) { e.stopPropagation(); e.preventDefault(); } hojaMovida = 0; }, true);

/* En teléfonos en vertical las columnas de Cocina y Barra son secciones desplegables.
   ui.staff.kds guarda solo lo que se tocó a mano; el resto: abiertas las que tienen comandas. */
const kdsPlegable = matchMedia('(max-width:699px) and (orientation:portrait)');
kdsPlegable.addEventListener('change', () => { if (route.name === 'personal') render(); });
function staffKDS(st) {
  const tk = stationTickets(st);
  const cols = [
    {s:'pendiente', t:'Nuevos', dot:'blue', next:'Empezar', ni:'flame', b:'kbtn-start'},
    {s:'preparando', t:'En preparación', dot:'amber', next:'Listo', ni:'checkCircle', b:'kbtn-ready'},
    {s:'listo', t:'Para servir', dot:'green', next:'Entregado', ni:'check', b:'kbtn-done'},
  ];
  return `<div class="kds">${cols.map(c => {
      const list = tk.filter(x => x.status === c.s);
      const pleg = kdsPlegable.matches, abierta = ui.staff.kds[`${st}-${c.s}`] ?? list.length > 0, idc = `kds-${st}-${c.s}`;
      const cab = `<span class="kdot ${c.dot}"></span><span>${c.t}</span><span class="n">${list.length}</span>`;
      return `<section class="kcol k-${c.s} ${list.length ? '' : 'vacia'} ${pleg ? `pleg ${abierta ? '' : 'cerrada'}` : ''}">
        ${pleg ? `<button type="button" class="kh" data-act="kdsFold" data-col="${st}-${c.s}" aria-expanded="${abierta}" aria-controls="${idc}">${cab}${ic('chevL')}</button><div class="kfold" id="${idc}">` : `<header class="kh">${cab}</header>`}
        <div class="kb">${list.length ? list.map(x => `<article class="kt ${c.s}" data-key="${esc(x.key)}">
          <div class="kth">
            <span class="mpill">${tname(x.tableId)}</span>
            <span class="ksrc ${x.by === 'QR' ? 'qr' : ''}">${x.by === 'QR' ? 'QR' : 'Mozo'}</span>
            <span class="tm" data-since="${x.at}" data-kds>${ic('timer')}<span>${ago(x.at)}</span></span>
          </div>
          <ul>${x.items.map(i => `<li><span class="q">${i.qty}×</span><div class="ki"><b>${esc(i.name)}</b>${i.note ? `<span class="k-note">${esc(i.note)}</span>` : ''}</div></li>`).join('')}</ul>
          <div class="ka"><button class="kbtn ${c.b}" data-act="advance" data-st="${st}" data-key="${esc(x.key)}">${ic(c.ni)} ${c.next}</button></div>
        </article>`).join('')
        : `<p class="kvacio">Sin pedidos</p>`}</div>${pleg ? '</div>' : ''}
      </section>`;
    }).join('')}</div>`;
}
const WA_ICO = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
// número para wa.me: 549 + característica y número, sin repetir el 54, el 9, el 0 ni el 15 si ya vinieron escritos
function waNum(phone) {
  const txt = String(phone || '').trim();
  let n = txt.replace(/\D/g, '').replace(/^00/, '');
  if (!n || (txt.startsWith('+') && !n.startsWith('54'))) return n;
  n = n.replace(/^54/, '').replace(/^9/, '').replace(/^0/, '');
  if (n.length === 12) n = n.replace(/^(11|[23]\d{2,3}?)15/, '$1');
  return n && '549' + n;
}
const waBtn = r => { const n = waNum(r.phone); return n ? `<a class="rwa" href="https://wa.me/${n}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp a ${esc(r.name)}">${WA_ICO}</a>` : ''; };
// reserva ya sentada: abre su mesa (si son varias, la que tiene la cuenta)
const verMesa = r => { const m = ids(r.tableId), id = m.find(acct) || m[0]; return `<button type="button" class="rver" data-act="selTable" data-id="${id}" aria-label="Ver ${tlow(id)}">En mesa ${ic('chevL')}</button>`; };
function staffReservas() {
  const d = ui.staff.resDate, days = Array.from({length:7}, (_, i) => ymd(addDays(new Date(), i)));
  const list = S.reservations.filter(r => r.date === d).sort((a, b) => tmin(a.time) - tmin(b.time));
  const active = list.filter(r => r.status !== 'cancelada');
  const people = active.reduce((s, r) => s + r.people, 0);
  const stTxt = {confirmada:['Confirmada','res'], llego:['En mesa','busy'], cancelada:['Cancelada','free'], finalizada:['Finalizada','free']};
  const evs = (S.events || []).slice().sort((a, b) => b.at - a.at);
  return `<div class="res-layout">
      <section class="res-main">
        <div class="res-head">
          <div class="res-days">${days.map(k => `<button class="rday ${k === d ? 'on' : ''}" data-act="staffResDate" data-v="${k}" aria-pressed="${k === d}">${dateLabel(k).replace(/^(\S+) (.+)$/, '<b>$1</b><span>$2</span>')}</button>`).join('')}</div>
          <div class="res-kpis"><span>${ic('calendar')} <b>${active.length}</b> ${active.length === 1 ? 'reserva' : 'reservas'}</span><span>${ic('users')} <b>${people}</b> ${people === 1 ? 'persona' : 'personas'}</span></div>
        </div>
        <div class="rlist">${list.length ? list.map(r => `<article class="rrow ${r.status === 'cancelada' ? 'cancel' : r.status === 'finalizada' ? 'fin' : ''} ${r.status === 'llego' ? 'arrived' : ''} ${ui.staff.resMas === r.id ? 'abierta' : ''}" data-key="${d}-${r.id}">
          <div class="rtime"><b>${r.time}</b></div>
          <div class="rmesa">${ids(r.tableId).join('+<wbr>')}</div>
          <div class="rinfo">
            <div class="rtop"><b>${esc(r.name)}</b>${r.status === 'confirmada' || r.status === 'llego' ? '' : `<span class="tag ${stTxt[r.status][1]}">${stTxt[r.status][0]}</span>`}</div>
            <div class="rmeta"><span class="rnum">Mesa <b>${ids(r.tableId).join('+')}</b></span><span>${ic('users')} ${r.people}<span class="rpers">pers.</span></span><span class="rtel">${ic('phone')} ${esc(r.phone || '—')}</span></div>
          </div>
          ${r.status === 'confirmada' ? `<div class="acts">${d === today() ? `<button class="sbtn primary" data-act="resArrive" data-id="${r.id}">${ic('door')} Llegó</button>` : ''}<button class="sbtn rmas" data-act="resMas" data-id="${r.id}" aria-expanded="${ui.staff.resMas === r.id}" aria-controls="mas-${r.id}" aria-label="Más opciones para ${esc(r.name)}">${ic('chevL')}</button></div>
          <div class="rextra" id="mas-${r.id}"><div><div class="rpie"><span class="rtel2">${esc(r.phone || 'Sin teléfono')}</span><button class="sbtn" data-act="openReassign" data-id="${r.id}">${ic('transfer')} Mover</button><button class="sbtn danger" data-act="staffCancel" data-id="${r.id}">${ic('x')} Cancelar</button>${waBtn(r)}</div></div></div>` : r.status === 'llego' ? verMesa(r) : waBtn(r)}
        </article>`).join('')
        : `<div class="kempty"><p>Sin reservas</p></div>`}</div>
      </section>
      <aside class="ev-panel">
        <header class="ev-hd"><h3>${ic('sparkles')} Eventos (+8)</h3><span class="ev-cnt">${evs.length}</span></header>
        <div class="ev-list">${evs.length ? evs.map(ev => `<article class="ev-card ${ev.status === 'contactado' ? 'done' : ''}" data-key="${ev.id}">
          <div class="ev-top"><span class="ev-pill">${ic('users')} ${ev.people}</span><b>${esc(ev.name)}</b><span class="tag ${ev.status === 'contactado' ? 'ok' : 'res'}" style="margin-left:auto">${ev.status === 'contactado' ? 'Listo' : 'Nueva'}</span></div>
          <div class="ev-meta"><span>${ic('calendar')} ${dateLabel(ev.date)}</span><span>${esc(ev.sector)}</span><span>${esc(ev.phone || '—')}</span></div>
          ${ev.notes ? `<p class="ev-note">${esc(ev.notes)}</p>` : ''}
          <div class="ev-acts">${ev.status !== 'contactado' ? `<button class="sbtn primary" data-act="evMark" data-id="${ev.id}">${ic('check')} Contactado</button>` : ''}<button class="sbtn danger" data-act="evDel" data-id="${ev.id}">${ic('x')} Eliminar</button></div>
        </article>`).join('') : `<div class="kempty"><p>Sin consultas</p></div>`}</div>
      </aside>
    </div>`;
}
const METHODS = [['Efectivo','cash'], ['Tarjeta','card'], ['Mercado Pago','qr'], ['Transferencia','transfer']];
const ARCA_TYPES = ['Consumidor Final', 'Factura B (DNI)', 'Factura A (CUIT)'];
function makeArca(type) {
  const isA = String(type || '').includes('Factura A');
  const seq = 4820 + (S.closed ? S.closed.length : 0);
  const num = `${isA ? 'A' : 'B'} 0003-${String(seq).padStart(8, '0')}`;
  const cae = `7651${String(Math.floor(1000000000 + Math.random() * 8999999999))}`;
  return { arcaNum: num, arcaCae: cae };
}
function staffCaja() {
  const c = S.closed, total = c.reduce((s, x) => s + x.total, 0);
  const by = Object.fromEntries(METHODS.map(([m]) => [m, c.filter(x => x.method === m).reduce((s, x) => s + x.total, 0)]));
  const max = Math.max(1, ...Object.values(by));
  const coc = c.reduce((s, x) => s + (x.cocina || 0), 0), bar = c.reduce((s, x) => s + (x.barra || 0), 0);
  const stTot = Math.max(1, coc + bar);
  const open = Object.values(S.accounts).reduce((s, a) => s + acctTotal(a), 0), last = S.cash.lastClose;
  const nCF = c.filter(x => !x.arca || x.arca.includes('Consumidor')).length;
  const nFB = c.filter(x => x.arca && x.arca.includes('Factura B')).length;
  const nFA = c.filter(x => x.arca && x.arca.includes('Factura A')).length;
  return `${!S.cash.open ? `<div class="resbox" style="margin:0 0 14px">${ic('lock')}<div style="flex:1"><b>Caja cerrada${last ? ` · ${hhmm(last.at)} · ${$$(last.total)}` : ''}</b></div><button class="sbtn primary" data-act="openCash">${ic('unlock')} Abrir</button></div>` : ''}
    <div class="caja-kpis">
      <div class="ckpi hero"><span>${ic('cash')} Cobrado</span><b>${$$(total)}</b></div>
      <div class="ckpi"><span>${ic('receipt')} Mesas</span><b>${c.length}</b></div>
      <div class="ckpi"><span>${ic('trend')} Promedio</span><b>${$$(c.length ? Math.round(total / c.length) : 0)}</b></div>
      <div class="ckpi"><span>${ic('utensils')} En salón</span><b>${$$(open)}</b></div>
    </div>
    <div class="caja-grid">
      <div class="caja-col">
        <section class="ccard">
          <header class="ccard-hd"><h3>${ic('card')} Medios de pago</h3><span class="muted">${$$(total)}</span></header>
          <div class="mbars">${METHODS.map(([m, i]) => `<div class="mbar2"><span class="t">${ic(i)} ${m}</span><span class="tr"><i style="width:${(by[m] / max * 100).toFixed(0)}%"></i></span><b>${$$(by[m])}</b></div>`).join('')}</div>
          <div class="cdiv"></div>
          <div class="mbars">
            <div class="mbar2"><span class="t">${ic('chef')} Cocina</span><span class="tr"><i style="width:${(coc / stTot * 100).toFixed(0)}%"></i></span><b>${$$(coc)}</b></div>
            <div class="mbar2"><span class="t">${ic('cocktail')} Barra</span><span class="tr"><i style="width:${(bar / stTot * 100).toFixed(0)}%"></i></span><b>${$$(bar)}</b></div>
          </div>
        </section>
        <section class="ccard">
          <header class="ccard-hd"><h3>${ic('checkCircle')} ARCA</h3><span class="tag ok">Odoo 19</span></header>
          <div class="arca-pills"><div class="arca-pill"><small>Cons. Final</small><b>${nCF}</b></div><div class="arca-pill"><small>Factura B</small><b>${nFB}</b></div><div class="arca-pill"><small>Factura A</small><b>${nFA}</b></div></div>
        </section>
      </div>
      <section class="ccard caja-hist">
        <header class="ccard-hd"><h3>${ic('receipt')} Cobros</h3><span class="muted">${c.length}</span></header>
        <div class="ctable">${c.length ? c.slice().reverse().slice(0, 8).map(x => `<div class="crow2" data-key="${x.id}">
          <span class="ctb">${x.tableId}</span>
          <div class="cinfo">
            <div class="ctop2"><b>${tname(x.tableId)}</b><span class="arca-tag">${esc((x.arca || 'Consumidor Final').startsWith('Factura') ? x.arca.slice(0, 9) : 'Cons. Final')}</span></div>
            <small class="muted">${hhmm(x.at)} · ${x.method}</small>
          </div>
          <b class="camt">${$$(x.total)}</b>
          <button class="sbtn" data-act="viewArca" data-id="${x.id}" aria-label="Ver comprobante ARCA">${ic('receipt')}<span>Ver</span></button>
        </div>`).join('') : `<div class="kempty"><p>Sin cobros</p></div>`}</div>
        ${S.cash.open ? `<div class="cfoot"><button class="btn primary block" style="min-height:46px" data-act="openCloseCash">${ic('lock')} Cerrar caja</button></div>` : ''}
      </section>
    </div>`;
}

/* ===== Presentación ===== */
function viewPresent() {
  const p = route.parts[1] || 'reservar';
  const src = p === 'web' ? 'index.html#/club' : p === 'reservar' ? 'index.html#/reservar' : `index.html#/mesa/${encodeURIComponent(p)}`;
  return `<div class="present"><header><a class="icon-btn" href="#/" aria-label="Inicio">${ic('home')}</a>${novaMark('Club Jagger')}
    <div class="sw"><a class="chip ${p === 'web' ? 'on' : ''}" href="#/presentacion/web">${ic('home')} Web</a><a class="chip ${p === 'reservar' ? 'on' : ''}" href="#/presentacion/reservar">${ic('calendar')} Reserva</a><a class="chip ${p === '5' ? 'on' : ''}" href="#/presentacion/5">${ic('qr')} Mesa 5</a><a class="chip ${p === '9' ? 'on' : ''}" href="#/presentacion/9">${ic('qr')} Mesa 9</a><button class="chip" data-act="reset">${ic('refresh')} Reiniciar</button></div></header>
    <div class="stage"><div class="device"><span class="cap">${ic('phone')} Celular del cliente</span><div class="frame phone"><iframe src="${src}" title="Celular del cliente"></iframe></div></div>
      <div class="device"><span class="cap">${ic('tablet')} Tablet del personal</span><div class="frame tablet"><iframe src="index.html#/personal/salon" title="Tablet del personal"></iframe></div></div></div></div>`;
}

/* ---------- Capas: modal, hoja, pantalla de pedido ---------- */
// las hojas salen como entran; "ya" las saca sin animar (cambio de pantalla u otra hoja encima)
function closeAll(ya) {
  ['#modal', '#sheet', '#pos'].forEach(q => {
    const el = $(q); if (!el) return;
    if (ya === true) return el.remove();
    el.removeAttribute('id'); el.classList.add('sale'); setTimeout(() => el.remove(), 220);
  });
  ui.modal = null;
}
function openModal(html, wide, type = 'modal') {
  closeAll(true);
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modal';
  bg.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) { closeAll(); render(); } });
  document.body.append(bg); ui.modal = {type};
  bg.querySelectorAll('[data-qr]').forEach(el => { el.innerHTML = qrSVG(el.dataset.qr); });
  mountKonvaPlans(bg);
}
function openSheet(html, type = 'sheet') {
  const abierta = $('#sheet .sheet'), titulo = h => h?.querySelector('h2')?.textContent;
  const nueva = document.createElement('div'); nueva.innerHTML = html;
  if (abierta && titulo(abierta) === titulo(nueva)) { morph(abierta, `<div class="grab"></div>${html}`); ui.modal = {type}; return; }
  closeAll(true);
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) closeAll(); });
  document.body.append(bg); ui.modal = {type};
}
const mhead = (title, sub) => `<div class="mhead"><div style="flex:1"><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</div><button class="icon-btn" data-act="closeModal" aria-label="Cerrar">${ic('x')}</button></div>`;

function cartSheet() {
  const M = ui.mesa, id = route.parts[1];
  let sum = 0, coc = 0, bar = 0;
  const rows = [...M.cart].map(([i, n]) => {
    sum += n * MENU[i].price; stationOf(i) === 'barra' ? bar += n : coc += n;
    const nt = M.notes.get(i) || '';
    return `<div class="cline-wrap"><div class="cline"><img src="${photo(i)}" alt=""><div><b>${esc(MENU[i].name)}</b><small>${$$(MENU[i].price * n)} · ${stationOf(i) === 'barra' ? 'Barra' : 'Cocina'}</small></div><div class="qtyh"><button data-act="cartSub" data-i="${i}" data-sheet="1" aria-label="Quitar">${ic('minus')}</button><span>${n}</span><button class="plus" data-act="cartAdd" data-i="${i}" data-sheet="1" aria-label="Agregar">${ic('plus')}</button></div></div>
      <input class="note-inp" data-note-i="${i}" placeholder="Aclaración opcional (ej. sin cebolla, punto jugoso, poco hielo)" value="${esc(nt)}"></div>`;
  }).join('');
  openSheet(`<h2>Tu pedido</h2><p class="muted">${tname(id)} · se suma a la cuenta de la mesa</p>${rows}
    <div class="route"><div>${ic('chef')}<span><b>${coc} a cocina</b><small class="muted">comida</small></span></div><div>${ic('cocktail')}<span><b>${bar} a barra</b><small class="muted">bebida</small></span></div></div>
    <div class="totline"><span>Total</span><span>${$$(sum)}</span></div>
    ${S.cash.open ? `<button class="btn primary lg block" data-act="sendOrder">${ic('send')} Enviar pedido</button>` : `<div class="err" style="margin:0 0 10px">${ic('lock')}<span>La caja está cerrada en este momento. Llamá al mozo y te toma el pedido.</span></div><button class="btn lg block" data-act="callWaiter" data-id="${id}">${ic('bell')} Llamar al mozo</button>`}
    <p class="foot" style="padding-bottom:0">Sin crear cuenta. Pagás al final, en la mesa.</p>`);
}
function billSheet(id) {
  const M = ui.mesa;
  const arcaTypes = ['Consumidor Final', 'Factura B (DNI)', 'Factura A (CUIT)'];
  openSheet(`<h2>Pedir la cuenta</h2><p class="muted">${tname(id)} · total ${$$(acctTotal(acct(id)))}</p>
    <div class="paysec" role="group" aria-labelledby="billLblArca">
      <h3 id="billLblArca">Comprobante fiscal ARCA (opcional)</h3>
      <div class="payopts tres">${arcaTypes.map(t => `<button type="button" class="${M.arca === t ? 'on' : ''}" aria-pressed="${M.arca === t}" data-act="pickArca" data-id="${id}" data-v="${t}">${t}</button>`).join('')}</div>
      ${M.arca !== 'Consumidor Final' ? `<input id="arcaNote" aria-label="DNI / CUIT y razón social" placeholder="Ingresá DNI / CUIT y razón social (opcional)" value="${esc(M.arcaNote)}">` : ''}
    </div>
    <div class="paysec" role="group" aria-labelledby="billLblMedio">
      <h3 id="billLblMedio">¿Cómo vas a pagar?</h3>
      <div class="payopts">${METHODS.map(([m, i]) => `<button type="button" data-act="sendBill" data-id="${id}" data-m="${m}">${ic(i)}<span>${m}</span></button>`).join('')}</div>
    </div>
    <p class="foot">El mozo se acerca con la cuenta. Demo sin cobros reales.</p>`);
}

/* pantalla de pedido del mozo */
let pos = {table:null, cat:null, q:'', draft:new Map()};
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function posHTML() {
  const q = norm(pos.q.trim());
  if (!pos.cat) pos.cat = catsOf('comer')[0];
  let n = 0, sum = 0; for (const [i, c] of pos.draft) { n += c; sum += c * MENU[i].price; }
  const a = acct(pos.table);
  const inCat = c => [...pos.draft].filter(([i]) => MENU[i].category === c).reduce((s, [, x]) => s + x, 0);
  const nav = Object.entries(GROUPS).map(([g, t]) => `<h4>${g === 'comer' ? 'Cocina' : 'Barra'}</h4>${catsOf(g).map(c => { const k = inCat(c); return `<button class="${!q && c === pos.cat ? 'on' : ''}" data-act="posCat" data-v="${esc(c)}"><span>${esc(c)}</span>${k ? `<em>${k}</em>` : ''}</button>`; }).join('')}`).join('');
  const list = MENU.map((m, i) => [m, i]).filter(([m]) => m.price > 0 && (q ? norm(m.name + ' ' + m.category).includes(q) : m.category === pos.cat));
  return `<nav class="pnav" aria-label="Categorías">${nav}</nav>
    <div class="left"><div class="lt"><button class="icon-btn" data-act="closePOS" aria-label="Cerrar">${ic('x')}</button><h2>${q ? `Resultados para “${esc(pos.q.trim())}”` : esc(pos.cat)}</h2><div class="search">${ic('search')}<input id="posQ" placeholder="Buscar en toda la carta" value="${esc(pos.q)}" autocomplete="off"></div></div>
      <div class="pgrid">${list.map(([m, i]) => { const c = pos.draft.get(i) || 0; return `<button class="pt ${c ? 'in' : ''}" data-act="posAdd" data-i="${i}"><img loading="lazy" src="${photo(i)}" alt=""><div class="tx"><b>${esc(m.name)}</b>${m.description ? `<small>${esc(m.description)}</small>` : ''}<span>${$$(m.price)}${q ? ` · ${esc(m.category)}` : ''}</span></div>${c ? `<span class="ct">${c}</span>` : ''}</button>`; }).join('') || `<p class="muted" style="padding:8px 2px">No hay productos con ese nombre.</p>`}</div></div>
    <div class="right"><div class="rh"><div><h3>${tname(pos.table)}</h3><small class="muted">${a && a.items.length ? `Ya consumió ${$$(acctTotal(a))}` : 'Mesa sin consumos'}</small></div></div>
      <div class="rb">${n ? ['cocina', 'barra'].map(st => { const g = [...pos.draft].filter(([i]) => (stationOf(i) === 'barra' ? 'barra' : 'cocina') === st); return g.length ? `<h4 class="sta">${st === 'barra' ? 'Barra' : 'Cocina'}</h4>` + g.map(([i, c]) => `<div class="pline"><div style="flex:1;min-width:0"><b>${esc(MENU[i].name)}</b><small>${$$(MENU[i].price * c)}</small></div><div class="qtyh"><button data-act="posSub" data-i="${i}" aria-label="Quitar">${ic('minus')}</button><span>${c}</span><button class="plus" data-act="posAdd" data-i="${i}" aria-label="Agregar">${ic('plus')}</button></div></div>`).join('') : ''; }).join('') : ''}</div>
      <div class="rf"><div class="totline" style="padding:0"><span>Total nuevo</span><span>${$$(sum)}</span></div><button class="btn primary lg block" data-act="posSend" ${n ? '' : 'disabled'}>${ic('send')} Enviar a cocina y barra</button></div></div>`;
}
function openPOS(id) {
  closeAll(); pos = {table:id, cat:null, q:'', draft:new Map()};
  const bg = document.createElement('div'); bg.className = 'pos-bg'; bg.id = 'pos';
  bg.innerHTML = `<div class="pos" role="dialog" aria-modal="true">${posHTML()}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) closeAll(); });
  document.body.append(bg); ui.modal = {type:'pos'};
}
function refreshPOS(keepScroll = true) {
  const box = $('#pos .pos'); if (!box) return;
  const sc = box.querySelector('.pgrid'), st = sc && keepScroll ? sc.scrollTop : 0, rb = box.querySelector('.rb'), rst = rb ? rb.scrollTop : 0;
  const focus = document.activeElement && document.activeElement.id === 'posQ';
  morph(box, posHTML());
  const sc2 = box.querySelector('.pgrid'); if (sc2) sc2.scrollTop = st; box.querySelector('.rb').scrollTop = rst;
  if (focus) { const inp = $('#posQ'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}

let pay = {table:null, method:null, arca:'Consumidor Final', arcaNote:'', done:null};
function payHTML() {
  if (pay.done) { const d = pay.done; return `${mhead('Mesa cobrada y facturada', `${tname(d.tableId)} · ${d.method}`)}<div class="receipt">${d.lines.map(l => `<div class="r"><span>${l.qty} × ${esc(l.name)}</span><span>${$$(l.price * l.qty)}</span></div>`).join('')}<div class="r t"><span>Total</span><span>${$$(d.total)}</span></div></div>
    <div class="resbox" style="background:var(--violetSoft);color:var(--violetInk);margin:12px 0 0">${ic('receipt')}<div><b>Comprobante ARCA (demo): ${esc(d.arca)} · ${esc(d.arcaNum)}</b><div style="font-size:13px">CAE simulado: ${esc(d.arcaCae)}${d.arcaNote ? ` · ${esc(d.arcaNote)}` : ''}</div></div></div>
    <div class="resbox" style="background:var(--violetSoft);color:var(--violetInk)">${ic('star')}<div><b>+${d.points} puntos Jagger</b><div style="font-size:13px">Se suman si el cliente deja su celular.</div></div></div>
    <button class="btn primary lg block" data-act="closeModal">${ic('check')} Listo, mesa libre</button>`; }
  const a = acct(pay.table);
  if (!a) return `${mhead('Sin cuenta abierta')}<button class="btn block" data-act="closeModal">Cerrar</button>`;
  const total = acctTotal(a), pending = a.items.filter(i => i.status === 'pendiente' || i.status === 'preparando').length;
  return `${mhead(`Cobrar ${tlow(pay.table)}`, `${a.items.reduce((s, i) => s + i.qty, 0)} consumos${a.guest ? ` · ${esc(a.guest)}` : ''}`)}
    <div class="billbox paytot" style="margin:0"><div class="tot"><span>Total</span><b>${$$(total)}</b></div></div>
    <div class="paysec" role="group" aria-labelledby="payLblArca">
      <h3 id="payLblArca">Comprobante fiscal ARCA (ex AFIP)</h3>
      <div class="payopts tres">${ARCA_TYPES.map(t => `<button type="button" class="${pay.arca === t ? 'on' : ''}" aria-pressed="${pay.arca === t}" data-act="payArca" data-v="${t}">${t}</button>`).join('')}</div>
      ${pay.arca !== 'Consumidor Final' ? `<input id="payArcaNote" aria-label="DNI / CUIT y razón social" placeholder="DNI / CUIT y razón social" value="${esc(pay.arcaNote)}">` : ''}
    </div>
    ${pending ? `<div class="err" style="margin:12px 0 0">${ic('alert')}<span>Hay ${pending} ${pending === 1 ? 'consumo' : 'consumos'} todavía en preparación.</span></div>` : ''}
    <div class="paysec" role="group" aria-labelledby="payLblMedio">
      <h3 id="payLblMedio">Medio de pago</h3>
      <div class="payopts">${METHODS.map(([m, i]) => `<button type="button" class="${pay.method === m ? 'on' : ''}" aria-pressed="${pay.method === m}" data-act="payMethod" data-m="${m}">${ic(i)}<span>${m}</span></button>`).join('')}</div>
    </div>
    <button class="btn primary lg block" style="margin-top:16px" data-act="payConfirm" ${pay.method ? '' : 'disabled'}>${ic('check')} Cobrar y emitir ARCA · ${$$(total)}</button>
    <p class="foot">Demo interactiva: genera comprobante y CAE de muestra. En local se conecta a ARCA vía Odoo (l10n_ar_afipws).</p>`;
}

/* ---------- Acciones ---------- */
function commit() { save(); render(); }
function sendItems(tableId, entries, by, notesMap = null) {
  if (!S.accounts[tableId]) S.accounts[tableId] = {openedAt:Date.now(), guest:null, items:[]};
  const a = S.accounts[tableId], batch = uid(), now = Date.now();
  const r = resOf(tableId)[0];
  if (r) { if (r.status === 'confirmada') r.status = 'llego'; if (!a.guest) a.guest = r.name; }
  for (const [idx, qty] of entries) {
    const note = notesMap ? (notesMap.get(idx) || '').trim() : '';
    a.items.push({uid:uid(), idx, name:MENU[idx].name, price:MENU[idx].price, qty, station:stationOf(idx), status:'pendiente', at:now, by, batch, note});
  }
}
function readForm() { const n = $('#fName'), p = $('#fPhone'); if (n) ui.res.name = n.value; if (p) ui.res.phone = p.value; }
function readEvForm() {
  const g = id => $(id);
  if (g('#evName')) ui.ev.name = g('#evName').value;
  if (g('#evPhone')) ui.ev.phone = g('#evPhone').value;
  if (g('#evDate')) ui.ev.date = g('#evDate').value;
  if (g('#evPeople')) ui.ev.people = Math.max(9, Math.min(80, +g('#evPeople').value || 12));
  if (g('#evSector')) ui.ev.sector = g('#evSector').value;
  if (g('#evNotes')) ui.ev.notes = g('#evNotes').value;
}

// anima la salida de una capa y recién después la saca
function salida(capas, listo) {
  const vivas = capas.filter(([el]) => el && !el.dataset.saliendo);
  if (!vivas.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return listo();
  const anims = vivas.map(([el, hasta]) => { el.dataset.saliendo = '1'; el.style.pointerEvents = 'none'; return el.animate([hasta], {duration:220, easing:'cubic-bezier(.4,0,1,1)', fill:'forwards'}); });
  anims[0].onfinish = () => { listo(); anims.forEach(a => a.cancel()); };
}

const A = {
  go: d => { location.hash = d.v; },
  goEventos: () => { location.hash = '#/club'; setTimeout(() => document.getElementById('eventos')?.scrollIntoView({behavior:'smooth'}), 180); },
  clubScroll: d => { ui.drawer = false; if (route.name !== 'club') { location.hash = '#/club'; setTimeout(() => document.getElementById(d.v)?.scrollIntoView({behavior:'smooth'}), 160); } else { render(); document.getElementById(d.v)?.scrollIntoView({behavior:'smooth'}); } },
  clubDrawer: d => {
    const panel = $('.gc-drawer');
    // si ya se arrastró afuera, no se vuelve a animar
    if (d.v === '1' || !panel || panel.getBoundingClientRect().right <= 1) { ui.drawer = d.v === '1'; render(); return; }
    salida([[panel, {translate:'-100% 0'}], [$('.gc-drawer-bg'), {opacity:0}]], () => { ui.drawer = false; render(); });
  },
  clubLB: d => { ui.lightbox = {src:d.src, cap:d.cap || ''}; render(); },
  clubLBClose: () => salida([[$('.gc-lightbox'), {opacity:0}]], () => { ui.lightbox = null; render(); }),
  evMark: d => { const ev = (S.events || []).find(x => x.id === d.id); if (ev) ev.status = 'contactado'; commit(); toast('Consulta marcada como contactada'); },
  evDel: d => { if (!confirm('¿Eliminar esta consulta de evento?')) return; S.events = (S.events || []).filter(x => x.id !== d.id); commit(); toast('Consulta eliminada', 'x'); },
  savePtsPhone: () => { const inp = $('#ptsPhone'); if (inp) ui.mesa.ptsPhone = inp.value.trim(); if (ui.mesa.ptsPhone.replace(/\D/g, '').length < 6) { toast('Ingresá un celular válido', 'alert'); return; } ui.mesa.ptsSaved = true; render(); toast('Celular guardado para sumar puntos', 'star'); },
  pickArca: d => { const inp = $('#arcaNote'); if (inp) ui.mesa.arcaNote = inp.value; ui.mesa.arca = d.v; billSheet(d.id); },
  reset: () => { if (!confirm('¿Reiniciar la demo con los datos de prueba?')) return; A.hardReset(); toast('Demo reiniciada', 'refresh'); },
  hardReset: () => { reset(); ui.res = freshRes(); ui.menu = freshMenu(); ui.mesa.cart = new Map(); ui.mesa.notes = new Map(); ui.mesa.lastTable = null; ui.staff.sel = null; ui.ev = freshEv(); closeAll(); render(true); },
  closeModal: () => { closeAll(); render(); },
  resDate: d => { ui.res.date = d.v; ui.res.error = ''; render(); },
  resPeople: d => { ui.res.people = Math.min(8, Math.max(1, ui.res.people + (+d.d))); ui.res.error = ''; render(); },
  resTime: d => { ui.res.time = d.v; ui.res.error = ''; render(); },
  resOpen: () => { syncRes(); if (ui.res.table) resSheet(); },
  pickTable: d => {
    if (route.name === 'reservar') {
      const R = ui.res, opts = freeUnits(R.date, R.time, R.people).filter(u => u.ids.includes(d.id)).sort((a, b) => a.ids.length - b.ids.length || a.seats - b.seats);
      if (!opts.length) { toast(tableById(d.id) && R.people > 4 && !tableById(d.id).pair ? 'Esa mesa es chica para tu grupo' : 'Esa mesa no está libre en ese horario', 'alert'); return; }
      R.table = opts[0].id; R.error = ''; render();
      if (window.innerWidth < 900) document.querySelector('.pick')?.scrollIntoView({behavior:'smooth', block:'center'});
    } else if (route.name === 'personal') A.selTable({id: ui.staff.sel === d.id ? '' : d.id});
  },
  resConfirm: () => {
    readForm(); const R = ui.res;
    if (R.name.trim().length < 2) { resSheet('Poné un nombre para la reserva.'); $('#fName')?.focus(); return; }
    if (R.phone.replace(/\D/g, '').length < 8) { resSheet('Dejanos un celular válido por si hay que avisarte algo.'); $('#fPhone')?.focus(); return; }
    S = load() || S; // otra pestaña pudo reservar la misma mesa recién
    if (!R.table || conflicts(S, R.table, R.date, R.time)) { closeAll(); R.error = `Alguien acaba de reservar la ${tlow(R.table || '')} en ese horario. Elegí otra; tu reserva no se duplicó.`; R.table = null; render(true); return; }
    const r = {id:uid(), code:'JG-' + String(1000 + Math.floor(Math.random() * 9000)), tableId:R.table, date:R.date, time:R.time, people:R.people, name:R.name.trim(), phone:R.phone.trim(), status:'confirmada', at:Date.now()};
    S.reservations.push(r); save(); R.done = r.id; R.error = ''; closeAll(); render(true); toast('Reserva confirmada');
  },
  resCancel: d => { if (!confirm('¿Cancelar la reserva?')) return; const r = S.reservations.find(x => x.id === d.id); if (r) r.status = 'cancelada'; commit(); toast('Reserva cancelada', 'x'); },
  resNew: () => { ui.res = freshRes(); render(true); },
  mesaBack: () => { closeAll(); ui.mesa.tab = 'carta'; render(true); },
  mesaTab: d => { closeAll(); ui.mesa.tab = d.v; render(true); },
  mozoSheet: d => { const a = acct(d.id), has = a && a.items.length; openSheet(`<h2>¿Qué necesitás?</h2><p class="muted">${tname(d.id)}</p><div class="mlist"><button data-act="callWaiter" data-id="${d.id}">${ic('bell')}<span><b>Llamar al mozo</b><small>Se acerca a la mesa.</small></span></button>${has ? `<button data-act="askBill" data-id="${d.id}">${ic('receipt')}<span><b>Pedir la cuenta</b><small>Elegís cómo pagás y te la traen.</small></span></button><button data-act="mesaTab" data-v="pedido">${ic('clock')}<span><b>Ver mi pedido</b><small>Qué está en cocina y barra.</small></span></button>` : ''}</div>`); },
  menuGroup: d => { ui.menu.group = d.v; render(); },
  menuCat: d => { ui.menu.cat = d.v; ui.menu.group = groupOf(d.v); render(); const el = document.querySelector('.mh'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView(); },
  menuBack: () => { ui.menu.cat = null; render(); },
  cartAdd: d => { const i = +d.i; ui.mesa.cart.set(i, (ui.mesa.cart.get(i) || 0) + 1); if (d.sheet) cartSheet(); render(); },
  cartSub: d => { const i = +d.i, n = ui.mesa.cart.get(i) || 0; if (n > 1) ui.mesa.cart.set(i, n - 1); else { ui.mesa.cart.delete(i); ui.mesa.notes.delete(i); } if (d.sheet) { ui.mesa.cart.size ? cartSheet() : closeAll(); } render(); },
  openCart: () => cartSheet(),
  sendOrder: () => {
    const id = route.parts[1]; if (!ui.mesa.cart.size) return;
    S = load() || S; if (!S.cash.open) { cartSheet(); return; }
    sendItems(id, [...ui.mesa.cart], 'QR', ui.mesa.notes); ui.mesa.cart = new Map(); ui.mesa.notes = new Map(); ui.mesa.tab = 'pedido'; closeAll(); commit(); window.scrollTo(0, 0);
    toast('Pedido enviado a cocina y barra', 'send');
  },
  callWaiter: d => { S.calls.push({id:uid(), tableId:d.id, type:'mozo', at:Date.now()}); closeAll(); commit(); toast('Listo, el mozo ya viene', 'bell'); },
  askBill: d => { if (acct(d.id)?.items.length) billSheet(d.id); },
  sendBill: d => { const inp = $('#arcaNote'); if (inp) ui.mesa.arcaNote = inp.value.trim(); S.calls = S.calls.filter(c => !(c.tableId === d.id && c.type === 'cuenta')); S.calls.push({id:uid(), tableId:d.id, type:'cuenta', method:d.m, arca:ui.mesa.arca, arcaNote:ui.mesa.arca === 'Consumidor Final' ? '' : ui.mesa.arcaNote, at:Date.now()}); closeAll(); ui.mesa.tab = 'pedido'; commit(); toast('Le avisamos al mozo', 'receipt'); },
  filtroEstado: d => { const s = ui.staff, otra = s.filtro !== d.v; s.filtro = otra ? d.v : null; s.lista = otra; s.sel = null; render(); if (hojaCelu.matches) $('.staff .content').scrollTop = 0; },
  vistaSalon: d => { ui.staff.lista = d.v === 'lista'; if (!ui.staff.lista) ui.staff.filtro = null; ui.staff.sel = null; render(); if (hojaCelu.matches) $('.staff .content').scrollTop = 0; },
  hojaMesa: () => ponerHoja(!ui.staff.hojaToda),
  selTable: d => {
    const panel = $('.staff .panel');
    if (!d.id && !d.ya && panel && hojaCelu.matches && !quieto.matches) { // la hoja baja antes de irse
      if (panel.dataset.sale) return;
      panel.dataset.sale = 1;
      panel.animate([{translate: '0 0'}, {translate: '0 100%'}], {duration: 220, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'});
      sacarHoja(panel, 220);
      return volverPlano();
    }
    if (panel?.dataset.sale) panel.getAnimations().forEach(x => x.cancel()); // eligió otra mesa mientras bajaba
    if ((d.id || null) !== ui.staff.sel) ui.staff.hojaToda = false;
    ui.staff.sel = d.id || null;
    if (d.id && route.parts[1] !== 'salon') location.hash = '#/personal/salon'; else render();
    if (hojaCelu.matches) d.id ? mostrarMesa() : volverPlano();
  },
  dismissCall: d => { S.calls = S.calls.filter(c => c.id !== d.id); commit(); },
  kdsFold: (d, el) => { ui.staff.kds[d.col] = el.getAttribute('aria-expanded') !== 'true'; render(); },
  advance: (d, el) => {
    const [tid, batch, status] = d.key.split('|'), next = {pendiente:'preparando', preparando:'listo', listo:'entregado'}[status];
    const a = S.accounts[tid]; if (!a) return;
    a.items.forEach(i => { if (i.batch === batch && i.station === d.st && i.status === status) i.status = next; });
    save(); sacarFila(el?.closest('.kt'), () => { render(); if (next === 'listo') toast(`${tname(tid)}: listo para servir`); });
  },
  deliverReady: d => { S.accounts[d.id].items.forEach(i => { if (i.status === 'listo') i.status = 'entregado'; }); commit(); toast('Entregado en la mesa', 'check'); },
  itemAdd: d => { const a = S.accounts[d.id]; const it = a && a.items.find(x => x.uid === d.uid); if (!it) return; it.qty += 1; commit(); },
  itemSub: d => { const a = S.accounts[d.id]; if (!a) return; const it = a.items.find(x => x.uid === d.uid); if (!it) return; if (it.qty > 1) it.qty -= 1; else a.items = a.items.filter(x => x.uid !== d.uid); if (!a.items.length) delete S.accounts[d.id]; commit(); },
  itemDel: d => { const a = S.accounts[d.id]; if (!a) return; a.items = a.items.filter(x => x.uid !== d.uid); if (!a.items.length) delete S.accounts[d.id]; commit(); toast('Ítem quitado del pedido', 'x'); },
  resArrive: d => { const r = S.reservations.find(x => x.id === d.id); if (!r) return; r.status = 'llego'; const f = ids(r.tableId)[0]; if (!S.accounts[f]) S.accounts[f] = {openedAt:Date.now(), guest:r.name, items:[]}; else S.accounts[f].guest ||= r.name; commit(); toast(`${esc(r.name)} en la ${tlow(r.tableId)}`, 'door'); },
  resMas: d => { ui.staff.resMas = ui.staff.resMas === d.id ? null : d.id; render(); },
  staffResDate: d => { ui.staff.resDate = d.v; render(); },
  staffCancel: d => { if (!confirm('¿Cancelar esta reserva?')) return; const r = S.reservations.find(x => x.id === d.id); if (r) r.status = 'cancelada'; commit(); },
  openReassign: d => {
    const r = S.reservations.find(x => x.id === d.id); if (!r) return;
    const ok = UNITS.filter(u => u.seats >= r.people && !conflicts(S, u.id, r.date, r.time, r.id));
    const okIds = new Set(ok.flatMap(u => u.ids)), cur = ids(r.tableId);
    openModal(`${mhead('Mover reserva', `${esc(r.name)} · ${r.time} h · ${r.people} personas · hoy en ${tlow(r.tableId)}`)}<div class="planbox" style="margin:0">${konvaSlot('reassign', id => cur.includes(id) ? 'sel' : okIds.has(id) ? 'ok' : 'no', null, null, 'light', 520)}</div><p class="note">Tocá una mesa disponible. El cliente conserva su código.</p>`, true, 'reassign');
    ui.modal.res = r.id; ui.modal.ok = ok;
  },
  showQR: d => openModal(`${mhead(`QR de la ${tlow(d.id)}`, 'Para imprimir y pegar en la mesa. Abre la carta sin crear una cuenta.')}<div style="display:grid;place-items:center;gap:14px"><div style="background:#fff;padding:16px;border-radius:18px;width:250px;height:250px;border:1.5px solid var(--line)" data-qr="${esc(mesaURL(d.id))}"></div><a class="btn soft" href="#/mesa/${d.id}" target="_blank" rel="noopener">${ic('phone')} Abrir como cliente</a></div>`),
  openPOS: d => openPOS(d.id),
  closePOS: () => closeAll(),
  posCat: d => { pos.cat = d.v; pos.q = ''; refreshPOS(false); },
  posBack: () => { pos.cat = null; pos.q = ''; refreshPOS(false); },
  posAdd: d => { const i = +d.i; pos.draft.set(i, (pos.draft.get(i) || 0) + 1); refreshPOS(); },
  posSub: d => { const i = +d.i, n = pos.draft.get(i) || 0; n > 1 ? pos.draft.set(i, n - 1) : pos.draft.delete(i); refreshPOS(); },
  posSend: () => {
    if (!pos.draft.size) return;
    if (!S.cash.open) { toast('Abrí la caja para cargar pedidos', 'lock'); return; }
    sendItems(pos.table, [...pos.draft], 'Mozo'); const t = pos.table; closeAll(); ui.staff.sel = t; commit(); toast(`Comanda enviada · ${tlow(t)}`, 'send');
  },
  openPay: d => {
    const bc = S.calls.find(c => c.tableId === d.id && c.type === 'cuenta');
    pay = {table:d.id, method:bc ? bc.method : null, arca:(bc && bc.arca) || 'Consumidor Final', arcaNote:(bc && bc.arcaNote) || '', done:null};
    openModal(payHTML(), false, 'pay');
  },
  payArca: d => { const inp = $('#payArcaNote'); if (inp) pay.arcaNote = inp.value; pay.arca = d.v; if ($('#modal .modal')) $('#modal .modal').innerHTML = payHTML(); },
  payMethod: d => { const inp = $('#payArcaNote'); if (inp) pay.arcaNote = inp.value; pay.method = d.m; $('#modal .modal').innerHTML = payHTML(); },
  payConfirm: () => {
    const a = S.accounts[pay.table]; if (!a || !pay.method) return;
    const inp = $('#payArcaNote'); if (inp) pay.arcaNote = inp.value.trim();
    const total = acctTotal(a), cocina = a.items.filter(i => i.station === 'cocina').reduce((s, i) => s + i.price * i.qty, 0), points = Math.floor(total / 1000);
    const { arcaNum, arcaCae } = makeArca(pay.arca);
    const arcaNote = pay.arca === 'Consumidor Final' ? '' : pay.arcaNote;
    S.closed.push({id:uid(), tableId:pay.table, total, method:pay.method, arca:pay.arca, arcaNote, arcaNum, arcaCae, at:Date.now(), cocina, barra:total - cocina, points});
    S.reservations.forEach(r => { if (r.date === today() && r.status === 'llego' && ids(r.tableId).includes(pay.table)) r.status = 'finalizada'; });
    S.calls = S.calls.filter(c => c.tableId !== pay.table);
    pay.done = {tableId:pay.table, method:pay.method, arca:pay.arca, arcaNote, arcaNum, arcaCae, total, points, lines:a.items.map(i => ({name:i.name, qty:i.qty, price:i.price}))};
    delete S.accounts[pay.table]; save(); render(); $('#modal .modal').innerHTML = payHTML(); toast('Cobro y comprobante ARCA registrados', 'cash');
  },
  viewArca: d => {
    const x = S.closed.find(i => i.id === d.id); if (!x) return;
    openModal(`${mhead(`Comprobante ARCA · ${x.arcaNum || 'B 0003-00004800'}`, `${tname(x.tableId)} · ${hhmm(x.at)} · ${x.method}`)}
      <div class="receipt">
        <div class="r"><span>Emisor</span><span>Club Jagger (Campana, BA)</span></div>
        <div class="r"><span>Tipo</span><span>${esc(x.arca || 'Consumidor Final')}</span></div>
        ${x.arcaNote ? `<div class="r"><span>Receptor</span><span>${esc(x.arcaNote)}</span></div>` : ''}
        <div class="r"><span>Cocina / Barra</span><span>${$$(x.cocina || 0)} / ${$$(x.barra || 0)}</span></div>
        <div class="r"><span>CAE (demo)</span><span>${esc(x.arcaCae || '76514820193400')}</span></div>
        <div class="r t"><span>Importe total</span><span>${$$(x.total)}</span></div>
      </div>
      <p class="foot">Vista previa de comprobante fiscal. En producción se emite automáticamente desde Odoo Community 19 + l10n_ar_afipws.</p>
      <button class="btn primary lg block" data-act="closeModal">Cerrar</button>`);
  },
  openCloseCash: () => {
    const c = S.closed, total = c.reduce((s, x) => s + x.total, 0), open = Object.keys(S.accounts).filter(k => S.accounts[k].items.length);
    openModal(`${mhead('Cerrar caja', 'Resumen del turno con datos de prueba')}<div class="receipt">${METHODS.map(([m]) => `<div class="r"><span>${m}</span><span>${$$(c.filter(x => x.method === m).reduce((s, x) => s + x.total, 0))}</span></div>`).join('')}<div class="r"><span>Mesas cobradas</span><span>${c.length}</span></div><div class="r t"><span>Total del turno</span><span>${$$(total)}</span></div></div>
      ${open.length ? `<div class="err" style="margin:14px 0 0">${ic('alert')}<span>Quedan ${open.length} mesas con cuenta abierta (${open.join(', ')}). Podés cerrar igual: siguen abiertas para el próximo turno.</span></div>` : ''}
      <div class="row" style="margin-top:16px"><button class="btn" data-act="closeModal">Volver</button><span class="spacer"></span><button class="btn primary lg" data-act="confirmCloseCash">${ic('lock')} Confirmar cierre</button></div>`);
  },
  confirmCloseCash: () => { const c = S.closed; S.cash = {open:false, openedAt:S.cash.openedAt, lastClose:{at:Date.now(), total:c.reduce((s, x) => s + x.total, 0), count:c.length}}; S.closed = []; closeAll(); commit(); toast('Caja cerrada', 'lock'); },
  openCash: () => { S.cash.open = true; S.cash.openedAt = Date.now(); commit(); toast('Caja abierta', 'unlock'); },
};
document.addEventListener('change', e => {
  const el = e.target.closest('select[data-ch],input[data-ch]'); if (!el) return;
  const R = ui.res, v = el.value;
  if (el.dataset.ch === 'people') R.people = Math.max(1, Math.min(8, +v || 2));
  else if (el.dataset.ch === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v)) { R.date = v; R.time = null; R.table = null; }
  else if (el.dataset.ch === 'time') R.time = SLOTS.includes(v) ? v : null;
  R.error = null; render();
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (ui.modal && ui.modal.type === 'reassign' && el.dataset.act === 'pickTable' && el.closest('#modal')) {
    const r = S.reservations.find(x => x.id === ui.modal.res); if (!r) return;
    const opts = ui.modal.ok.filter(u => u.ids.includes(el.dataset.id)).sort((a, b) => a.ids.length - b.ids.length || a.seats - b.seats);
    if (!opts.length) { toast('Esa mesa no está libre en ese horario', 'alert'); return; }
    const from = r.tableId; r.tableId = opts[0].id; closeAll(); commit(); toast(`${esc(r.name)}: ${tname(from)} → ${tname(r.tableId)}`, 'transfer'); return;
  }
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'A') e.preventDefault();
  fn(el.dataset, el);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); if (ui.lightbox) { ui.lightbox = null; render(); } if (ui.drawer) { ui.drawer = false; render(); } } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g.t')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', {bubbles:true})); } });
/* Computadora: 1-5 cambia de sección, / busca en la carta del mozo, flechas pasan de foto */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select')) return;
  if (ui.lightbox && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const i = CLUB_GALLERY.findIndex(g => g.src === ui.lightbox.src), g = CLUB_GALLERY[(i + (e.key === 'ArrowRight' ? 1 : -1) + CLUB_GALLERY.length) % CLUB_GALLERY.length];
    ui.lightbox = {src:g.src, cap:`${g.title} · ${g.tag}`}; render(); return;
  }
  if (e.key === '/' && $('#posQ')) { e.preventDefault(); $('#posQ').focus(); return; }
  if (route.name === 'personal' && !ui.modal && SECTIONS[+e.key - 1]) location.hash = '#/personal/' + SECTIONS[+e.key - 1].k;
});
document.addEventListener('input', e => {
  if (e.target.id === 'posQ') { pos.q = e.target.value; refreshPOS(); }
  else if (e.target.dataset && e.target.dataset.noteI !== undefined) { ui.mesa.notes.set(+e.target.dataset.noteI, e.target.value); }
  else if (e.target.id === 'arcaNote') { ui.mesa.arcaNote = e.target.value; }
  else if (e.target.id === 'payArcaNote') { pay.arcaNote = e.target.value; }
  else if (e.target.id === 'ptsPhone') { ui.mesa.ptsPhone = e.target.value; }
  else if (e.target.closest('form[data-submit="evSubmit"]')) readEvForm();
});
document.addEventListener('submit', async e => {
  const form = e.target.closest('form[data-submit="evSubmit"]');
  if (!form) return;
  e.preventDefault();
  readEvForm();
  const E = ui.ev;
  if (E.name.trim().length < 2) { E.err = 'Poné tu nombre para que podamos responderte.'; E.ok = ''; render(); $('#evName')?.focus(); return; }
  if (E.phone.replace(/\D/g, '').length < 7) { E.err = 'Dejanos un WhatsApp o teléfono válido.'; E.ok = ''; render(); $('#evPhone')?.focus(); return; }
  const api = /^(localhost|127\.0\.0\.1|192\.168\.)/.test(location.hostname) ? 'http://' + location.hostname + ':18100' : '';
  try {
    const r = await fetch(api + '/jagger/evento', {method:'POST', body:JSON.stringify({name:E.name, phone:E.phone, date:E.date || today(), people:E.people, sector:E.sector, notes:E.notes}), signal:AbortSignal.timeout(12000)});
    const j = await r.json();
    if (!r.ok) { E.err = j.error; E.ok = ''; render(); return; }
  } catch { E.err = 'No pudimos conectar. Escribinos por WhatsApp.'; E.ok = ''; render(); return; }
  ui.ev = {...freshEv(), ok:`¡Gracias, ${E.name.trim().split(' ')[0]}! Recibimos tu consulta.`};
  render();
});

/* ---------- Galería: deslizar de costado pasa de foto, hacia abajo cierra ---------- */
let gesto = null;
document.addEventListener('touchstart', e => { gesto = e.touches.length === 1 && e.target.closest('.gc-lightbox') ? {x:e.touches[0].clientX, y:e.touches[0].clientY} : null; }, {passive:true});
document.addEventListener('touchend', e => {
  if (!gesto || !ui.lightbox || window.visualViewport?.scale > 1) return;
  const dx = e.changedTouches[0].clientX - gesto.x, dy = e.changedTouches[0].clientY - gesto.y; gesto = null;
  if (dy > 80 && dy > Math.abs(dx)) return A.clubLBClose();
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
  const i = CLUB_GALLERY.findIndex(g => g.src === ui.lightbox.src); if (i < 0) return;
  const paso = dx < 0 ? 1 : -1, g = CLUB_GALLERY[(i + paso + CLUB_GALLERY.length) % CLUB_GALLERY.length];
  ui.lightbox = {src:g.src, cap:`${g.title} · ${g.tag}`}; render();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.gc-lightbox img')?.animate([{translate:`${paso * 60}px 0`, opacity:0}, {translate:'0 0', opacity:1}], {duration:240, easing:'cubic-bezier(.2,.8,.2,1)'});
});

/* ---------- Sincronización entre pestañas y marcos ---------- */
window.addEventListener('storage', e => {
  if (e.key !== KEY) return;
  const prev = S, next = load(); if (!next || !prev) return; S = next;
  if (route.name === 'personal') {
    const cnt = st => Object.values(st.accounts).reduce((s, a) => s + a.items.length, 0);
    if (cnt(S) > cnt(prev)) { const t = Object.entries(S.accounts).find(([k, a]) => a.items.length > (prev.accounts[k]?.items.length || 0)); toast(`Pedido nuevo · ${t ? tname(t[0]) : ''}`, 'bell'); }
    else if (S.calls.length > prev.calls.length) { const c = S.calls[S.calls.length - 1]; toast(`${tname(c.tableId)} ${c.type === 'cuenta' ? 'pide la cuenta' : 'llama al mozo'}`, 'bell'); }
    else if (S.reservations.length > prev.reservations.length) { const r = S.reservations[S.reservations.length - 1]; toast(`Reserva nueva · ${esc(r.name)} · ${r.time} h`, 'calendar'); }
    else if ((S.events || []).length > (prev.events || []).length) { const ev = S.events[S.events.length - 1]; toast(`Consulta evento · ${esc(ev.name)} (${ev.people}p)`, 'sparkles'); }
  }
  if (route.name === 'mesa') {
    const id = route.parts[1], pa = prev.accounts[id], na = S.accounts[id];
    if (pa && na) { const ready = na.items.filter(i => i.status === 'listo' && pa.items.find(p => p.uid === i.uid)?.status !== 'listo'); if (ready.length) toast(`¡Listo! ${esc(ready[0].name)} ya sale`); }
  }
  if (ui.modal && ui.modal.type === 'pos') { render(); refreshPOS(); return; }
  if (ui.modal && ui.modal.type === 'pay') { render(); if (!pay.done && $('#modal .modal')) $('#modal .modal').innerHTML = payHTML(); return; }
  render();
});

/* ---------- Reloj y tiempos ---------- */
function tick() {
  const n = new Date();
  document.querySelectorAll('[data-clock]').forEach(el => el.textContent = `${pad(n.getHours())}:${pad(n.getMinutes())}`);
  document.querySelectorAll('[data-since]').forEach(el => {
    const ts = +el.dataset.since, span = el.querySelector('span');
    (span || el).textContent = ago(ts);
    if (el.hasAttribute('data-kds')) { const m = (Date.now() - ts) / 60000; el.classList.toggle('warn', m >= 10 && m < 20); el.classList.toggle('late', m >= 20); }
  });
}
setInterval(tick, 15000);

/* ---------- Arranque ---------- */
/* Foto que no carga: se oculta y queda el fondo, sin ícono roto */
document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG' && !e.target.classList.contains('noimg')) e.target.classList.add('noimg'); }, true);
function boot(d) {
  MENU = d.map(m => ({...m, category: ({'Menú Kids':'Menú infantil', 'Mocktails':'Tragos sin alcohol'})[m.category] || m.category}));
  S = load();
  if (!S || S.seededAt < Date.now() - 18 * 3600e3) reset();
  route = parseHash(); render(true);
  fetch('../cerrado.json').then(r => r.json()).then(j => { cerrado = j; if (route.name === 'club') render(); }).catch(() => {});
}
// La carta viene embebida (menu-data.js) para no depender de la red; si faltara, se pide el JSON.
if (Array.isArray(window.JAGGER_MENU) && window.JAGGER_MENU.length) boot(window.JAGGER_MENU);
else fetch('../menu.json').then(r => r.json()).then(boot).catch(() => { app.innerHTML = '<div class="fatal"><h2>No pudimos cargar la carta</h2><p class="muted">Recargá la página.</p></div>'; });
})();
