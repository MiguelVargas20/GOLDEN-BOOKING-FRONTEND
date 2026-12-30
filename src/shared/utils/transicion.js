import { flushSync } from "react-dom";

/**
 * Cambia la pantalla fundiendo lo anterior con lo nuevo (View Transitions). El
 * cómo se ve está en animaciones.css. Si el navegador no lo soporta, o la
 * persona pidió menos movimiento, el cambio se hace directo.
 * @param {Function} cambiar Actualiza el estado de React.
 * @returns {Promise<void>} Termina cuando acaba la animación.
 */
export function conTransicion(cambiar) {
  const directo = !document.startViewTransition || document.hidden
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (directo) {
    flushSync(cambiar);
    return Promise.resolve();
  }
  const transicion = document.startViewTransition(() => flushSync(cambiar));
  // Si empieza otra antes de terminar, el navegador se salta esta: no es un error
  transicion.ready.catch(() => {});
  return transicion.finished.catch(() => {});
}
