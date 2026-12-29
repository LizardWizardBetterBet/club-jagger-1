// Corre el Worker de verdad (workerd) con un buzón vacío y hace de web y de PC.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { unstable_startWorker } from 'wrangler';
import { estaCerrado } from '../src/cerrado.js';

const CODIGO = 'PRUEBA';
let w;
before(async () => {
  w = await unstable_startWorker({
    config: 'wrangler.jsonc',
    bindings: { HUELLA_PC: { type: 'plain_text', value: createHash('sha256').update(CODIGO).digest('hex') } },
    dev: { persist: false, server: { port: 0 }, inspector: false, logLevel: 'error' },
  });
  await w.ready;
});
after(() => w.dispose());

let visitante = 0;
const post = (ruta, datos, headers = { 'cf-connecting-ip': `10.0.0.${++visitante}` }) =>
  w.fetch('http://web.example' + ruta, { method: 'POST', body: typeof datos === 'string' ? datos : JSON.stringify(datos), headers });
const get = (ruta) => w.fetch('http://web.example' + ruta);
const pc = async (datos = {}) => (await post('/jagger/pc', datos, { authorization: `Bearer ${CODIGO}` })).json();
const reserva = { name: 'Prueba', phone: '3489000000', date: '2027-01-08', time: '21:30', people: 5, room: 'Vereda' };
async function recoger() {
  for (let i = 0; i < 50; i++) {
    const { pedidos } = await pc();
    if (pedidos.length) return pedidos;
    await new Promise((r) => setTimeout(r, 50));
  }
  assert.fail('no llegó ningún pedido');
}

test('antes de conectar la PC por primera vez no se acepta nada', async () => {
  assert.equal((await post('/jagger/reservar', reserva)).status, 503);
  assert.equal((await pc()).pedidos.length, 0);
});

test('con la PC apagada la reserva queda guardada y se entrega después', async () => {
  await pc({ copias: { lugares: { '2027-01-08': { '21:30': { Salón: 8, Vereda: 5 } } } } });
  assert.equal((await get('/jagger/carta')).status, 503);
  await new Promise((r) => setTimeout(r, 30500)); // pasado este rato el buzón da la PC por apagada
  assert.equal((await post('/jagger/reservar', { ...reserva, people: 6 })).status, 409, 'la copia ya dice que no entra');
  const r = await post('/jagger/reservar', reserva);
  assert.equal(r.status, 202);
  assert.deepEqual(await r.json(), { pendiente: true });
  const [p] = (await pc()).pedidos;
  assert.deepEqual([p.ruta, p.datos, p.demorado], ['/jagger/reservar', reserva, true]);
  assert.equal((await pc()).pedidos.length, 1, 'se repite hasta que la PC contesta');
  assert.equal((await pc({ respuestas: [{ id: p.id, estado: 200, cuerpo: {}, demorado: true }] })).pedidos.length, 0);
});

test('con PC: la web recibe la mesa en el momento', async () => {
  await pc();
  const pedido = post('/jagger/reservar', reserva);
  const [p] = await recoger();
  assert.equal(p.demorado, false);
  await pc({ respuestas: [{ id: p.id, estado: 200, cuerpo: { mesa: '101', sector: 'Vereda' } }] });
  const r = await pedido;
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { mesa: '101', sector: 'Vereda' });
});

test('por la web no se reserva después de las 21:30', async () => {
  for (const time of ['22:00', '22:30', '23:00']) {
    assert.equal((await post('/jagger/reservar', { ...reserva, time })).status, 400, time);
  }
  assert.equal((await pc()).pedidos.length, 0, 'no llega a la PC');
});

test('el rechazo de la PC llega a la web', async () => {
  const pedido = post('/jagger/reservar', reserva);
  const [p] = await recoger();
  await pc({ respuestas: [{ id: p.id, estado: 409, cuerpo: { error: 'Lleno' } }] });
  assert.equal((await pedido).status, 409);
});

test('si la PC rechaza tarde, el pedido vuelve marcado como demorado', async () => {
  const pedido = post('/jagger/reservar', reserva);
  const [p] = await recoger();
  assert.equal((await pedido).status, 202);
  const { pedidos } = await pc({ respuestas: [{ id: p.id, estado: 409, cuerpo: {}, demorado: false }] });
  assert.deepEqual([pedidos[0].id, pedidos[0].demorado], [p.id, true]);
  assert.equal((await pc({ respuestas: [{ id: p.id, estado: 409, cuerpo: {}, demorado: true }] })).pedidos.length, 0);
});

test('horarios y carta salen de la copia', async () => {
  await pc({ copias: { carta: [{ name: 'Pizza' }], lugares: { '2027-01-08': { '21:30': { Salón: 8, Vereda: 4 } } } } });
  assert.deepEqual(await (await get('/jagger/carta')).json(), [{ name: 'Pizza' }]);
  const r = await get('/jagger/horarios?fecha=2027-01-08&personas=6');
  assert.deepEqual(await r.json(), { horarios: { '21:30': ['Salón'] } });
});

test('un día cerrado no toma reservas ni consultas', async () => {
  const date = '2026-12-31';
  await pc({ copias: { lugares: { [date]: { '21:30': { Salón: 8, Vereda: 8 } } } } });
  assert.deepEqual(await (await get(`/jagger/horarios?fecha=${date}&personas=5`)).json(), { horarios: { '21:30': [] } });
  for (const [ruta, people] of [['reservar', 5], ['evento', 12]]) {
    const r = await post('/jagger/' + ruta, { ...reserva, date, people });
    assert.equal(r.status, 400);
    assert.match((await r.json()).error, /cerrado/);
  }
});

test('cierran las fechas y los días de la semana, salvo las excepciones', () => {
  const lista = { fechas: ['2027-01-01'], diasDeLaSemana: [1, 2], abiertoIgual: ['2027-01-04'] };
  const cerrados = ['2026-12-30', '2027-01-01', '2027-01-04', '2027-01-05', '2027-01-06'].filter((f) => estaCerrado(f, lista));
  assert.deepEqual(cerrados, ['2027-01-01', '2027-01-05']);
});

test('solo entra lo que está en la lista, con datos y con código', async () => {
  assert.equal(await (await get('/jagger/mozo')).status, 404);
  assert.equal((await get('/jagger/reservar')).status, 405);
  assert.equal((await get('/jagger/constructor')).status, 404);
  assert.equal((await post('/jagger/reservar', 'no es json')).status, 400);
  assert.equal((await post('/jagger/reservar', { ...reserva, name: '' })).status, 400);
  for (const people of [2, 4, 9, 5.5]) assert.equal((await post('/jagger/reservar', { ...reserva, people })).status, 400);
  for (const people of [8, 81]) assert.equal((await post('/jagger/evento', { ...reserva, people })).status, 400);
  assert.equal((await post('/jagger/evento', 'a'.repeat(5000))).status, 413);
  assert.equal((await post('/jagger/pc', {}, {})).status, 401);
  assert.equal((await post('/jagger/pc', {}, { authorization: 'Bearer otro' })).status, 401);
  assert.equal((await get('/reservar')).status, 200);
});
