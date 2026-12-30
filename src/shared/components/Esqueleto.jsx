/**
 * Marcadores de carga con la forma de lo que va a llegar (tarjetas o filas de
 * una tabla): la pantalla no salta cuando llegan los datos.
 */
export function EsqueletoTarjetas({ cantidad = 4, clase = "ge-grid" }) {
  return (
    <div className={clase} role="status" aria-label="Cargando">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="ge-card">
          <span className="gb-esqueleto" style={{ aspectRatio: "16 / 10", borderRadius: 0 }} />
          <div className="ge-cuerpo">
            <span className="gb-esqueleto" style={{ height: 14, width: "35%" }} />
            <span className="gb-esqueleto" style={{ height: 20, width: "75%" }} />
            <span className="gb-esqueleto" style={{ height: 14, width: "60%" }} />
            <span className="gb-esqueleto" style={{ height: 34, marginTop: 14 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EsqueletoFilas({ columnas, filas = 5 }) {
  return Array.from({ length: filas }, (_, i) => (
    <tr key={i}>
      {Array.from({ length: columnas }, (_, j) => (
        <td key={j}><span className="gb-esqueleto" style={{ height: 16, width: j === 0 ? "80%" : "60%" }} /></td>
      ))}
    </tr>
  ));
}

/** Pantalla completa mientras carga: el título ya se ve y debajo el hueco de las tarjetas. */
export function EsqueletoPanel({ titulo }) {
  return (
    <div className="gb-panel">
      <div className="gb-panel-header">
        <div>
          <h1 className="gb-panel-titulo">{titulo}</h1>
          <span className="gb-esqueleto" style={{ height: 16, width: "min(420px, 70vw)", marginTop: 8 }} />
        </div>
      </div>
      <div role="status" aria-label="Cargando" className="d-grid gap-3">
        <span className="gb-esqueleto" style={{ height: 130, borderRadius: "var(--gb-radio)" }} />
        <span className="gb-esqueleto" style={{ height: 260, borderRadius: "var(--gb-radio)" }} />
      </div>
    </div>
  );
}
