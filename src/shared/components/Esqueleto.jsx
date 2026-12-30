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
