import { pesos } from "../../../shared/utils/formato";

/** Espacios y habitaciones con más ingresos. El color dice si es deporte u hotel, igual que en el gráfico. */
export default function LugaresReporte({ lugares }) {
  if (lugares.length === 0) return <p className="db-vacio">Aún no hay ingresos en este rango.</p>;
  const maximo = lugares[0].ingresos;

  return (
    <ul className="db-ranking">
      {lugares.map((l, i) => (
        <li key={l.clave} className="db-ranking-fila" title={`${l.reservas} ${l.reservas === 1 ? "reserva" : "reservas"}`}>
          <span className="rp-lugar"><span className="db-ranking-nombre">{l.lugar}</span><b>{pesos(l.ingresos)}</b></span>
          <div className={`db-ranking-barra rp-lugar-barra ${l.categoria === "HOTEL" ? "hotel" : ""}`}
            style={{ "--ancho": `${(l.ingresos / maximo) * 100}%`, "--retraso": `${150 + i * 80}ms` }} />
        </li>
      ))}
    </ul>
  );
}
