# Club Jagger: web en Cloudflare

Acá vive solo lo que se publica en Cloudflare. El sistema (Odoo + PostgreSQL) corre en la PC del local y no está en este repo.

- `portal/`: la web, estática y sin build.
- `src/worker.js`: reenvía `/jagger/carta`, `/jagger/reservar` y `/jagger/evento` al sistema. Cualquier otra ruta `/jagger/*` devuelve 404.

## Deploy

Workers Builds conectado a este repo, rama `main`, sin build command, deploy command `npx wrangler deploy`, root `/`.

## Conectar las reservas

1. En la PC del local, levantar un Cloudflare Tunnel hacia `http://localhost:8069` que publique **solo** `^/jagger/(carta|reservar|evento)$`. Todo lo demás (caja y administración) tiene que quedar cerrado.
2. En el Worker, Settings > Variables: crear `ORIGEN` con la dirección del túnel (`https://...`).

Sin `ORIGEN`, o con la PC apagada, la carta muestra `portal/menu.json` y la reserva ofrece WhatsApp.

## Probar

    npm install
    npm test
    npm run dev
