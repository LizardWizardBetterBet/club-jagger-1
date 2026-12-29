// Sirve la web y le pasa lo público de /jagger/ al buzón, donde lo recoge la PC del local.
import { Buzon } from './buzon.js';
export { Buzon };

const RUTAS = {
  '/jagger/carta': 'GET',
  '/jagger/horarios': 'GET',
  '/jagger/reservar': 'POST',
  '/jagger/evento': 'POST',
  '/jagger/pc': 'POST',
};
const MAX_WEB = 4096;
const MAX_PC = 512 * 1024;

const responder = ({ estado, cuerpo }) =>
  Response.json(cuerpo, { status: estado, headers: { 'cache-control': 'no-store' } });

async function esLaPc(request, env) {
  const codigo = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  const huella = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo));
  return [...new Uint8Array(huella)].map((b) => b.toString(16).padStart(2, '0')).join('') === env.HUELLA_PC;
}

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (!pathname.startsWith('/jagger/')) return env.ASSETS.fetch(request);

    const metodo = Object.hasOwn(RUTAS, pathname) ? RUTAS[pathname] : null;
    if (!metodo) return new Response('No existe', { status: 404 });
    if (request.method !== metodo) {
      return new Response('Método no permitido', { status: 405, headers: { Allow: metodo } });
    }
    const dePc = pathname === '/jagger/pc';
    if (dePc && !(await esLaPc(request, env))) return responder({ estado: 401, cuerpo: { error: 'Código incorrecto.' } });

    const buzon = env.BUZON.get(env.BUZON.idFromName('local'));
    if (pathname === '/jagger/carta') return responder(await buzon.carta());
    if (pathname === '/jagger/horarios') {
      return responder(await buzon.horarios(searchParams.get('fecha') ?? '', Number(searchParams.get('personas'))));
    }

    const texto = await request.text();
    if (texto.length > (dePc ? MAX_PC : MAX_WEB)) return new Response('Pedido demasiado grande', { status: 413 });
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {}
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      return responder({ estado: 400, cuerpo: { error: 'Revisá los datos.' } });
    }
    if (dePc) return responder(await buzon.pc(datos));
    return responder(await buzon.recibir(pathname, datos, request.headers.get('cf-connecting-ip') ?? ''));
  },
};
