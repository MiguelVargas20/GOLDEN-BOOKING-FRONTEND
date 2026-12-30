const ESTADOS = [
  ["CONFIRMADA", "Confirmadas"],
  ["FINALIZADA", "Finalizadas"],
  ["PENDIENTE", "Pendientes"],
  ["CANCELADA", "Canceladas"],
];

/** En qué estado están las reservas del rango: una barra partida y su detalle. */
export default function EstadosReporte({ porEstado = {}, total }) {
  if (!total) return <p className="db-vacio">Sin reservas en este rango.</p>;
  const partes = ESTADOS.map(([clave, nombre]) => ({ clave, nombre, cantidad: porEstado[clave] ?? 0 }));

  return (
    <>
      <div className="rp-estados-barra" aria-hidden="true">
        {partes.filter((p) => p.cantidad > 0).map((p) => (
          <span key={p.clave} className={`rp-estado-${p.clave.toLowerCase()}`} style={{ flexGrow: p.cantidad }} />
        ))}
      </div>
      <ul className="rp-estados-lista">
        {partes.map((p) => (
          <li key={p.clave}>
            <i className={`rp-estado-${p.clave.toLowerCase()}`} aria-hidden="true" />
            {p.nombre}
            <b>{p.cantidad}</b>
            <small>{Math.round((p.cantidad / total) * 100)}%</small>
          </li>
        ))}
      </ul>
    </>
  );
}
