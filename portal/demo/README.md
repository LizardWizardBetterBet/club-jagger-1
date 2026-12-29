# Propuesta: reservas en el plano y pedido en la mesa (Club Jagger + Nova)

Demo estática para mostrar el recorrido completo. Es una propuesta para seguir trabajando, no un sistema en producción: los datos son de prueba y se guardan en el navegador (`localStorage`). No hay cobros ni pedidos reales.

## Cómo abrirla

Servir la carpeta `portal/` con cualquier servidor estático y abrir `demo/index.html`:

```
cd portal
python3 -m http.server 8765
# http://localhost:8765/demo/index.html
```

No necesita build ni dependencias. La carta viene en `menu-data.js` (copia de `../menu.json`) y las fotos se leen de `../photos/`.

## Pantallas (rutas con #)

| Ruta | Qué es |
| --- | --- |
| `#/` | Inicio con accesos a todo |
| `#/club` | Web del club: portada, reservar y ver la carta |
| `#/reservar` | Reserva: personas, día y hora en una fila y la mesa en el plano |
| `#/carta` | Carta pública por categorías (sin pedir) |
| `#/mesa/5` | Lo que abre el QR de la mesa 5: carta, pedido, botón Mozo |
| `#/mesa/5/pedido` | Seguimiento del pedido de la mesa |
| `#/personal/salon` | Salón para el personal (plano con estado de cada mesa y caja del mozo) |
| `#/personal/cocina`, `#/personal/barra` | Comandas de cocina y de barra |
| `#/personal/reservas`, `#/personal/caja` | Reservas del día y cierre de caja |
| `#/presentacion` | Cliente y personal lado a lado para presentar |

## Plano

El plano sale del croquis del local: mesas 1 a 17 y vereda V1 a V6. Las mesas 13+14, 16+17, 5+6, 3+4, 1+2 y las de vereda se juntan para grupos de 5 a 8. Los números y lugares de la vereda son estimados: confirmar con el local. Las coordenadas y lugares están en `GEO` dentro de `app.js`.

Reglas de reserva: una mesa no se ofrece si ya tiene una reserva a menos de 2 horas; una mesa de 6 no se ofrece a 8 personas; para 5 a 8 se ofrecen pares de mesas.

## Archivos

- `index.html`: carga los estilos, fuentes (`Forum` + `DM Sans`) y scripts.
- `grilli-club.css`: web pública `#/club` basada en el template open source MIT `codewithsadee/grilli` (`vendor/grilli/LICENSE`), con video real y 10 fotos reales de Instagram en `../media/`.
- `floorplan-konva.js`: plano interactivo real de Salón (1–17) y Vereda (V1–V6) usando `Konva.js` (`vendor/konva.min.js`, MIT).
- `app.css`: estilos de reservas, carta, QR en mesa y panel del personal estilo Odoo.
- `app.js`: toda la lógica (datos de prueba, eventos +8, reservas, carta, notas por plato, puntos, ARCA, comandas, caja).
- `menu-data.js`: la carta embebida para que funcione sin conexión.
- `qrcode.js`: qrcode-generator 1.4.4 (MIT), para los QR de las mesas.
- `vendor/THIRD-PARTY-LICENSES.md`: licencias MIT de los componentes open source usados.

## Próximo paso propuesto

Conectar a Odoo Community 19 (ya es el backend del repo): mesas y plano desde `restaurant.floor` / `restaurant.table`, reservas con `nova_booking`, pedidos con `pos_self_order`. Ver `odoo/NOVA-PILOTO-JAGGER.md`.
