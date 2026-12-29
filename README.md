# Club Jagger: web en Cloudflare

Acá vive solo lo que se publica en Cloudflare. El sistema (Odoo + PostgreSQL) corre en la PC del local y no está en este repo.

- `portal/`: la web, estática y sin build.
- La web reserva desde 5 personas. Hasta 8 se les asigna mesa; de 9 a 80 llega al local como consulta en Eventos, para armar las mesas a mano.
- `src/worker.js`: atiende las rutas públicas (`/jagger/carta`, `/jagger/horarios`, `/jagger/reservar`, `/jagger/evento`) y la de la PC (`/jagger/pc`, con código). Cualquier otra ruta `/jagger/*` devuelve 404.
- `src/buzon.js`: el buzón (Durable Object con SQLite, entra en el plan gratis) donde la web deja los pedidos y la PC los recoge.

## Días cerrados

Se cargan en `portal/cerrado.json`: `fechas` (`"2026-12-31"`) y `diasDeLaSemana` (0 es domingo, 1 lunes). Para abrir un lunes o martes puntual, sumar su fecha a `abiertoIgual`. Al unir el cambio a `main` la web deja de ofrecerlos. No toca las reservas ya hechas ni el sistema de la PC.

## Deploy

Workers Builds conectado a este repo, rama `main`, sin build command, deploy command `npx wrangler deploy`, root `/`.

## Cómo se conectan las reservas

La PC del local no se publica en internet ni abre puertos: pregunta al buzón cada 3 segundos, se lleva los pedidos, los carga en el sistema y devuelve la mesa. También sube, cuando cambian, la carta y los lugares libres.

- PC prendida: el cliente ve su mesa en el momento.
- PC apagada: el cliente ve "Recibimos tu pedido" y la reserva entra al prenderla. Si ya no hay lugar, al local le llega el aviso para llamar.
- PC nunca conectada: la reserva ofrece WhatsApp y la carta muestra `portal/menu.json`.

En la PC: ícono "Club Jagger - Web", pegar el código y tocar "Conectar". El programa de la PC está en `ratwaredev/club-jagger` (`puente-impresora/nube.py`).

El código no está en el repo: `HUELLA_PC` en `wrangler.jsonc` es su SHA-256 (sin guiones, en mayúsculas). Para cambiarlo, generar uno al azar de 20 letras, poner su huella ahí y cargarlo en la PC.

## Probar

    npm install
    npm test
    npm run dev
