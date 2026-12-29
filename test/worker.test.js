import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const env = (ORIGEN) => ({ ORIGEN, ASSETS: { fetch: async () => new Response('web') } });
const pedir = (ruta, opciones, origen = 'https://tunel.example') =>
  worker.fetch(new Request('https://web.example' + ruta, opciones), env(origen));
const conSistema = (t, respuesta) => t.mock.method(globalThis, 'fetch', async () => respuesta());
const reserva = { method: 'POST', body: '{"name":"Prueba"}' };

test('lo que no es /jagger sale de la web', async () => {
  assert.equal(await (await pedir('/carta')).text(), 'web');
});

test('la reserva llega al sistema sin cookies ni encabezados del visitante', async (t) => {
  const m = conSistema(t, () => Response.json({ mesa: 4 }, { headers: { 'set-cookie': 'a=1' } }));
  const r = await pedir('/jagger/reservar', { ...reserva, headers: { cookie: 'x=1' } });
  assert.deepEqual(await r.json(), { mesa: 4 });
  assert.equal(r.headers.get('set-cookie'), null);
  const [url, opciones] = m.mock.calls[0].arguments;
  assert.equal(String(url), 'https://tunel.example/jagger/reservar');
  assert.equal(opciones.headers, undefined);
});

test('rutas y métodos fuera de la lista no se reenvían', async (t) => {
  const m = conSistema(t, () => Response.json({}));
  assert.equal((await pedir('/jagger/mozo', reserva)).status, 404);
  assert.equal((await pedir('/jagger/constructor')).status, 404);
  assert.equal((await pedir('/jagger/reservar')).status, 405);
  assert.equal((await pedir('/jagger/evento', { method: 'POST', body: 'a'.repeat(5000) })).status, 413);
  assert.equal(m.mock.callCount(), 0);
});

test('sin túnel, con el sistema caído o con una página de error responde 503', async (t) => {
  assert.equal((await pedir('/jagger/carta', {}, '')).status, 503);
  const m = conSistema(t, () => new Response('<html>', { headers: { 'content-type': 'text/html' } }));
  assert.equal((await pedir('/jagger/carta')).status, 503);
  m.mock.mockImplementation(async () => { throw new Error('caído'); });
  assert.equal((await pedir('/jagger/carta')).status, 503);
});

test('los rechazos del sistema llegan a la web', async (t) => {
  conSistema(t, () => Response.json({ error: 'No quedan mesas en ese horario.' }, { status: 409 }));
  assert.equal((await pedir('/jagger/reservar', reserva)).status, 409);
});
