import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { BsCheckLg, BsExclamationLg, BsInfoLg, BsQuestionLg, BsXLg } from "react-icons/bs";
import "../styles/Ventanas.css";

// ═══════════════════════════════════════════════════════════
// Confirmaciones y avisos de toda la app (SweetAlert con el diseño propio).
// Se usa igual que SweetAlert (Swal.fire({...})) y además acepta:
//   tono:      "marca" | "exito" | "peligro" | "aviso"  (color del icono y del botón)
//   icono:     un icono de react-icons en vez del que trae `icon`
//   contenido: JSX (React escapa los textos: no hace falta armar HTML a mano)
// Un aviso con `timer` y sin botón sale en la esquina y no interrumpe.
// ═══════════════════════════════════════════════════════════

const POR_TIPO = {
  success: { tono: "exito", icono: BsCheckLg },
  error: { tono: "peligro", icono: BsXLg },
  warning: { tono: "aviso", icono: BsExclamationLg },
  info: { tono: "marca", icono: BsInfoLg },
  question: { tono: "marca", icono: BsQuestionLg },
};

let Swal = null;
let pedido = null;

/** Descarga SweetAlert aparte del archivo principal. Se precarga al abrir la app. */
export function cargarAlertas() {
  pedido ??= import("sweetalert2").then((modulo) => {
    Swal = modulo.default;
    return Swal;
  }).catch((error) => {
    pedido = null; // que se pueda volver a intentar
    throw error;
  });
  return pedido;
}

/** Dibuja JSX en un elemento suelto, que es lo que SweetAlert sabe recibir. */
function dibujar(jsx) {
  const elemento = document.createElement("div");
  const raiz = createRoot(elemento);
  flushSync(() => raiz.render(jsx));
  return { elemento, raiz };
}

function iconoHtml(icono) {
  const { elemento, raiz } = dibujar(createElement(icono, { "aria-hidden": true }));
  const html = elemento.innerHTML;
  raiz.unmount();
  return html;
}

async function fire({ tono, icono, contenido, ...opciones }) {
  try {
    await cargarAlertas();
  } catch {
    window.alert("No se pudo abrir la ventana. Revisa tu conexión y vuelve a intentarlo.");
    return { isConfirmed: false, isDenied: false, isDismissed: true };
  }

  // Un aviso en vivo no debe cerrar la ventana en la que alguien está escribiendo
  if (opciones.toast && Swal.isVisible() && !Swal.getPopup().classList.contains("swal2-toast")) {
    return { isConfirmed: false, isDenied: false, isDismissed: true };
  }

  const tipo = POR_TIPO[opciones.icon];
  const color = tono ?? tipo?.tono ?? "marca";
  const Icono = icono ?? tipo?.icono;
  const esAviso = opciones.toast || (opciones.timer && opciones.showConfirmButton === false);
  const cuerpo = contenido ? dibujar(contenido) : null;

  return Swal.fire({
    confirmButtonText: "Entendido",
    cancelButtonText: "Volver",
    reverseButtons: true,
    // En lo que no se puede deshacer, Enter no debe confirmar sin querer
    ...(color === "peligro" && opciones.showCancelButton && !opciones.input && { focusCancel: true }),
    ...opciones,
    ...(esAviso && { toast: true, position: "top-end", timerProgressBar: true, timer: Math.max(opciones.timer, 2600) }),
    ...(cuerpo && { html: cuerpo.elemento }),
    ...(Icono && { icon: opciones.icon ?? "info", iconHtml: iconoHtml(Icono) }),
    buttonsStyling: false,
    customClass: {
      popup: `gb-alerta gb-tono-${color}`,
      confirmButton: `btn-gb ${opciones.showCancelButton ? "gb-btn-tono" : "btn-gb-primary"}`,
      cancelButton: "btn-gb btn-gb-neutral",
    },
    didDestroy: () => cuerpo?.raiz.unmount(),
  });
}

export default {
  fire,
  isLoading: () => Boolean(Swal?.isLoading()),
  showValidationMessage: (mensaje) => Swal?.showValidationMessage(mensaje),
};
