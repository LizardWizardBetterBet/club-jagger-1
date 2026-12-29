// Buzón entre la web y la PC del local. La PC no recibe conexiones: pregunta cada pocos segundos,
// se lleva los pedidos y devuelve la respuesta. Lo que llega con la PC apagada queda guardado.
import { DurableObject } from 'cloudflare:workers';
import { estaCerrado } from './cerrado.js';

const ESPERA_MS = 9000; // la web corta a los 12 s
const PC_VIVA_MS = 30000;
const HORA_MS = 3600000;
const MAX_POR_HORA = 15;
const MAX_PENDIENTES = 200;
// La web reserva desde 5 personas; hasta 8 entran en una mesa o en dos juntas, y más van como consulta al local.
const PERSONAS = { '/jagger/reservar': [5, 8], '/jagger/evento': [9, 80] };
const SECTORES = ['Salón', 'Vereda'];
const ULTIMA_HORA = '21:30'; // la última hora que se puede pedir por la web

const error = (estado, texto) => ({ estado, cuerpo: { error: texto } });

export class Buzon extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS pedidos (id TEXT PRIMARY KEY, ruta TEXT, datos TEXT, creado INTEGER, demorado INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS copias (nombre TEXT PRIMARY KEY, valor TEXT);
      CREATE TABLE IF NOT EXISTS intentos (ip TEXT, creado INTEGER);`);
    this.esperando = new Map();
    this.ultimaPc = 0;
  }

  copia(nombre) {
    const [fila] = this.sql.exec('SELECT valor FROM copias WHERE nombre = ?', nombre).toArray();
    return fila && JSON.parse(fila.valor);
  }

  carta() {
    const carta = this.copia('carta');
    return carta ? { estado: 200, cuerpo: carta } : error(503, 'Sistema no disponible');
  }

  // La PC manda, por día y hora, el grupo más grande que entra en cada sector.
  horarios(fecha, personas) {
    const dia = this.copia('lugares')?.[fecha];
    if (!dia || !(personas >= 1)) return error(503, 'Sistema no disponible');
    const horarios = {};
    for (const [hora, maximos] of Object.entries(dia)) {
      horarios[hora] = SECTORES.filter((s) => !estaCerrado(fecha) && (maximos[s] ?? 0) >= personas);
    }
    return { estado: 200, cuerpo: { horarios } };
  }

  async recibir(ruta, datos, ip) {
    const ahora = Date.now();
    if (!String(datos.name ?? '').trim() || String(datos.phone ?? '').trim().length < 6
        || !/^\d{4}-\d\d-\d\d$/.test(datos.date) || !Number.isInteger(Number(datos.people))) {
      return error(400, 'Revisá los datos.');
    }
    if (estaCerrado(datos.date)) return error(400, 'Ese día el local está cerrado. Elegí otro.');
    if (ruta === '/jagger/reservar' && String(datos.time) > ULTIMA_HORA) {
      return error(400, `Por la web se reserva hasta las ${ULTIMA_HORA}.`);
    }
    const [minimo, maximo] = PERSONAS[ruta];
    if (Number(datos.people) < minimo) return error(400, `Es a partir de ${minimo} personas.`);
    if (Number(datos.people) > maximo) return error(400, `Es hasta ${maximo} personas.`);
    this.sql.exec('DELETE FROM intentos WHERE creado < ?', ahora - HORA_MS);
    if (this.sql.exec('SELECT count(*) n FROM intentos WHERE ip = ?', ip).one().n >= MAX_POR_HORA
        || this.sql.exec('SELECT count(*) n FROM pedidos').one().n >= MAX_PENDIENTES) {
      return error(429, 'Hay demasiados pedidos. Probá en un rato o escribinos por WhatsApp.');
    }
    const pcViva = ahora - this.ultimaPc < PC_VIVA_MS;
    // Hasta que la PC se conecte por primera vez no se junta nada: nadie lo vería.
    if (!pcViva && !this.copia('lugares')) return error(503, 'No pudimos conectar. Escribinos por WhatsApp.');
    if (!pcViva && ruta === '/jagger/reservar') {
      const libres = this.horarios(datos.date, Number(datos.people)).cuerpo.horarios?.[datos.time];
      if (libres && !(SECTORES.includes(datos.room) ? libres.includes(datos.room) : libres.length)) {
        return error(409, 'Ese horario está completo.');
      }
    }
    const id = crypto.randomUUID();
    this.sql.exec('INSERT INTO intentos VALUES (?, ?)', ip, ahora);
    this.sql.exec('INSERT INTO pedidos (id, ruta, datos, creado, demorado) VALUES (?, ?, ?, ?, ?)',
      id, ruta, JSON.stringify(datos), ahora, pcViva ? 0 : 1);
    if (pcViva) {
      let reloj;
      const respuesta = await new Promise((listo) => {
        this.esperando.set(id, listo);
        reloj = setTimeout(listo, ESPERA_MS);
      });
      clearTimeout(reloj);
      this.esperando.delete(id);
      if (respuesta) return respuesta;
      this.sql.exec('UPDATE pedidos SET demorado = 1 WHERE id = ?', id);
    }
    return { estado: 202, cuerpo: { pendiente: true } };
  }

  pc({ respuestas = [], copias = {} }) {
    this.ultimaPc = Date.now();
    for (const { id, estado, cuerpo, demorado } of respuestas) {
      // Rechazado cuando al cliente ya se le dijo "recibida": vuelve a la PC como demorado para que avise al local.
      if (estado !== 200 && !demorado && !this.esperando.has(id)) {
        this.sql.exec('UPDATE pedidos SET demorado = 1 WHERE id = ?', id);
        continue;
      }
      this.sql.exec('DELETE FROM pedidos WHERE id = ?', id);
      this.esperando.get(id)?.({ estado, cuerpo });
    }
    for (const nombre of ['carta', 'lugares']) {
      if (copias[nombre]) this.sql.exec('INSERT OR REPLACE INTO copias VALUES (?, ?)', nombre, JSON.stringify(copias[nombre]));
    }
    // Se entregan hasta que la PC contesta: si se corta en el medio, no se pierde ninguno.
    const pedidos = this.sql.exec('SELECT id, ruta, datos, demorado FROM pedidos ORDER BY creado LIMIT 20').toArray()
      .map((p) => ({ id: p.id, ruta: p.ruta, datos: JSON.parse(p.datos), demorado: !!p.demorado }));
    return { estado: 200, cuerpo: { pedidos } };
  }
}
