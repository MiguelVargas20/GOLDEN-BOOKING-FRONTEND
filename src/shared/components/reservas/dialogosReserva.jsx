import { BsCalendarCheck, BsCalendarX } from "react-icons/bs";
import Swal from "../../utils/alertas";
import { avisarReservasCambiaron } from "../../hooks/eventosReservas";
import FichaReserva from "./FichaReserva";

// Diálogos de aprobación / cancelación compartidos por los paneles de reservas
// de hotel y deporte (y por "Mis reservas" del cliente).

const LONGITUD_MINIMA_MOTIVO = 5; // igual que el backend

/** Pregunta mostrando la ficha; el botón queda cargando mientras responde el servidor. */
async function preguntar({ ficha, nota, accion, error, listo, ...opciones }) {
  const { isConfirmed } = await Swal.fire({
    contenido: <><FichaReserva {...ficha} /><p className="gb-nota">{nota}</p></>,
    showCancelButton: true,
    showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(),
    preConfirm: async (valor) => {
      try {
        await accion(valor);
      } catch (err) {
        Swal.showValidationMessage(err.message || error);
      }
    },
    ...opciones,
  });
  if (isConfirmed) {
    avisarReservasCambiaron(); // contadores de la Navbar y dashboard al día
    Swal.fire({ title: listo, icon: "success", timer: 2600, showConfirmButton: false });
  }
  return isConfirmed;
}

/**
 * Pide confirmación y aprueba la reserva.
 * @param {Object} ficha - propiedades de FichaReserva
 * @returns {Promise<boolean>} true si se aprobó.
 */
export const aprobarReserva = (ficha, accion) => preguntar({
  title: "¿Aprobar esta reserva?",
  ficha,
  nota: "Se enviará un correo de confirmación al cliente.",
  tono: "exito",
  icono: BsCalendarCheck,
  confirmButtonText: "Sí, aprobar",
  accion: () => accion(),
  error: "No se pudo aprobar la reserva.",
  listo: "Reserva aprobada",
});

/**
 * Pide el motivo (obligatorio si cancela el admin) y cancela la reserva.
 * @param {Object} ficha - propiedades de FichaReserva
 * @param {Function} accion - recibe el motivo y llama a la API
 * @param {boolean} esAdmin - el admin debe escribir un motivo
 * @returns {Promise<boolean>} true si se canceló.
 */
export const cancelarReserva = (ficha, accion, esAdmin) => preguntar({
  title: "¿Cancelar esta reserva?",
  ficha,
  nota: esAdmin ? "El motivo se le enviará al cliente por correo." : "Esta acción no se puede deshacer.",
  tono: "peligro",
  icono: BsCalendarX,
  input: "textarea",
  inputLabel: esAdmin ? "Motivo de la cancelación (obligatorio)" : "Motivo (opcional)",
  inputPlaceholder: esAdmin ? "Ej.: La cancha estará en mantenimiento ese día." : "Cuéntanos por qué cancelas",
  inputAttributes: { maxlength: 300 },
  inputValidator: (valor) => (esAdmin && (!valor || valor.trim().length < LONGITUD_MINIMA_MOTIVO)
    ? `Escribe el motivo (mínimo ${LONGITUD_MINIMA_MOTIVO} caracteres).`
    : undefined),
  confirmButtonText: "Sí, cancelar reserva",
  accion: (motivo) => accion(motivo?.trim() || null),
  error: "No se pudo cancelar la reserva.",
  listo: "Reserva cancelada",
});
