import { aFecha, nochesEntre } from "../../utils/fechas";
import { textoDuracion } from "../../utils/horas";
import { hora } from "../../utils/formato";
import "./FichaReserva.css";

const DIA_LARGO = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const DIA_CORTO = new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "short" });
const MES = new Intl.DateTimeFormat("es-CO", { month: "short" });

/** Hojita de calendario con el día. */
function Dia({ fecha }) {
  return (
    <span className="ficha-dia" aria-hidden="true">
      <span>{MES.format(fecha).replace(".", "")}</span>
      <strong>{fecha.getDate()}</strong>
    </span>
  );
}

/**
 * Resumen de una reserva: qué, cuándo y cuánto. Es el mismo en las
 * confirmaciones, en el detalle y al cambiar la fecha.
 *
 * @param {"DEPORTE"|"HOTEL"} tipo
 * @param {string} lugar - "Cancha de Tenis 1" o "Habitación 101"
 * @param {Date|string} inicio / fin
 * @param {Object} [filas] - { etiqueta: valor }; las vacías no se muestran
 * @param {string} [total] - ya formateado
 */
export default function FichaReserva({ tipo, lugar, inicio, fin, filas = {}, total, etiquetaTotal = "Total" }) {
  const desde = aFecha(inicio);
  const hasta = aFecha(fin);
  const esHotel = tipo === "HOTEL";
  const noches = esHotel ? nochesEntre(desde, hasta) : 0;
  const visibles = Object.entries({
    ...(esHotel && {
      "Check-in": `${DIA_CORTO.format(desde)} · 3:00 p. m.`,
      "Check-out": `${DIA_CORTO.format(hasta)} · 12:00 m.`,
    }),
    ...filas,
  }).filter(([, valor]) => Boolean(valor));

  return (
    <div className="ficha">
      <div className="ficha-cabeza">
        <Dia fecha={desde} />
        {esHotel && <><span className="ficha-flecha" aria-hidden="true" /><Dia fecha={hasta} /></>}
        <div className="ficha-que">
          <strong>{lugar}</strong>
          {esHotel ? (
            <span>{noches} {noches === 1 ? "noche" : "noches"}</span>
          ) : (
            <>
              <span className="ficha-fecha">{DIA_LARGO.format(desde)}</span>
              <span>{hora(desde)} – {hora(hasta)} · {textoDuracion((hasta - desde) / 60000)}</span>
            </>
          )}
        </div>
      </div>
      {visibles.length > 0 && (
        <dl className="ficha-filas">
          {visibles.map(([etiqueta, valor]) => <div key={etiqueta}><dt>{etiqueta}</dt><dd>{valor}</dd></div>)}
        </dl>
      )}
      {total && <div className="ficha-total"><span>{etiquetaTotal}</span><strong>{total}</strong></div>}
    </div>
  );
}
