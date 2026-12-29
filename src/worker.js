// Sirve la web y reenvía al sistema del local solo las rutas públicas de la lista.
const RUTAS = {
  '/jagger/carta': 'GET',
  '/jagger/reservar': 'POST',
  '/jagger/evento': 'POST',
};
const MAX_BYTES = 4096;
const ESPERA_MS = 10000;

// Respuesta en texto plano a propósito: la web no puede leerla como JSON
// y muestra su alternativa (botón de WhatsApp o carta fija).
const sinSistema = () => new Response('Sistema no disponible', { status: 503 });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/jagger/')) return env.ASSETS.fetch(request);

    const metodo = Object.hasOwn(RUTAS, pathname) ? RUTAS[pathname] : null;
    if (!metodo) return new Response('No existe', { status: 404 });
    if (request.method !== metodo) {
      return new Response('Método no permitido', { status: 405, headers: { Allow: metodo } });
    }
    if (!env.ORIGEN) return sinSistema();

    let body;
    if (metodo === 'POST') {
      body = await request.arrayBuffer();
      if (body.byteLength > MAX_BYTES) return new Response('Pedido demasiado grande', { status: 413 });
    }

    try {
      const r = await fetch(new URL(pathname, env.ORIGEN), {
        method: metodo,
        body,
        redirect: 'manual',
        signal: AbortSignal.timeout(ESPERA_MS),
      });
      const tipo = r.headers.get('content-type') ?? '';
      if (r.status >= 500 || !tipo.includes('application/json')) return sinSistema();
      return new Response(r.body, {
        status: r.status,
        headers: { 'content-type': tipo, 'cache-control': 'no-store' },
      });
    } catch {
      return sinSistema();
    }
  },
};
