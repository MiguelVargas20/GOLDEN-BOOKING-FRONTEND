import Swal from "../../utils/alertas";
import { fechaHora } from "../../utils/formato";

const ACCIONES = {
  CREADA: { texto: "Solicitada", clase: "creada" },
  CONFIRMADA: { texto: "Aprobada", clase: "confirmada" },
  CANCELADA: { texto: "Cancelada", clase: "cancelada" },
  REPROGRAMADA: { texto: "Reprogramada", clase: "reprogramada" },
  FINALIZADA: { texto: "Finalizada", clase: "finalizada" },
  VENCIDA: { texto: "Venció sin aprobarse", clase: "cancelada" },
  CALIFICADA: { texto: "Calificada", clase: "calificada" },
  ACOMPANANTES: { texto: "Acompañantes actualizados", clase: "reprogramada" },
};
const QUIENES = { ADMINISTRADOR: "administración", RECEPCION: "recepción", CLIENTE: "cliente", SISTEMA: "automático" };

/**
 * Eventos del historial de una reserva. Las reservas creadas antes de que
 * existiera el historial se reconstruyen con las fechas que sí guardaban.
 */
export function eventosDe(reserva) {
  if (reserva.historial?.length) return reserva.historial;
  const eventos = [];
  if (reserva.fechaSolicitud) {
    eventos.push({ accion: "CREADA", fecha: reserva.fechaSolicitud, rol: reserva.registradaPorAdministrador ? "ADMINISTRADOR" : "CLIENTE" });
  }
  if (reserva.fechaConfirmacion) eventos.push({ accion: "CONFIRMADA", fecha: reserva.fechaConfirmacion, rol: "ADMINISTRADOR" });
  if (reserva.fechaCancelacion) {
    eventos.push({
      accion: reserva.canceladaPor === "SISTEMA" ? "VENCIDA" : "CANCELADA",
      fecha: reserva.fechaCancelacion,
      rol: reserva.canceladaPor === "CLIENTE" ? "CLIENTE" : reserva.canceladaPor === "SISTEMA" ? "SISTEMA" : "ADMINISTRADOR",
      detalle: reserva.motivoCancelacion,
    });
  }
  return eventos;
}

function quien({ usuario, rol }) {
  const texto = QUIENES[rol] || rol;
  return usuario && usuario !== "sistema" ? `${usuario} (${texto || "—"})` : texto || "—";
}

/** Muestra el historial (quién hizo cada cambio y cuándo) en un diálogo. */
export function verHistorial(titulo, reserva) {
  const eventos = eventosDe(reserva);
  return Swal.fire({
    title: titulo,
    confirmButtonText: "Cerrar",
    contenido: eventos.length === 0 ? <p className="gb-nota">Esta reserva no tiene cambios registrados.</p> : (
      <ol className="gb-historial">
        {eventos.map((e, i) => {
          const accion = ACCIONES[e.accion] || { texto: e.accion, clase: "creada" };
          return (
            <li key={i} className={`gb-historial-${accion.clase}`}>
              <strong>{accion.texto}</strong>
              <span>{fechaHora(e.fecha)} · {quien(e)}</span>
              {e.detalle && <em>{e.detalle}</em>}
            </li>
          );
        })}
      </ol>
    ),
  });
}
