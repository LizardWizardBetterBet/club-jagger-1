// Misma regla que portal/reservar.html, con la misma lista.
import lista from '../portal/cerrado.json' with { type: 'json' };

export const estaCerrado = (fecha, { fechas, diasDeLaSemana, abiertoIgual } = lista) =>
  !abiertoIgual.includes(fecha)
  && (fechas.includes(fecha) || diasDeLaSemana.includes(new Date(fecha + 'T12:00:00Z').getUTCDay()));
