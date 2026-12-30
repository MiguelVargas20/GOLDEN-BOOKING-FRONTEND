import { useEffect, useState } from "react";
import { matchRoutes, useLocation } from "react-router-dom";
import { conTransicion } from "../utils/transicion";

/** Descarga el código de la pantalla de esa dirección (también si va dentro de RutaProtegida). */
const cargarPantalla = (rutas, direccion) =>
  Promise.all((matchRoutes(rutas, direccion) ?? []).map(({ route: { element } }) =>
    (element?.type.cargar ?? element?.props.children?.type?.cargar)?.()));

/**
 * La dirección que se está mostrando. Va un paso detrás de la del navegador: la
 * pantalla anterior se queda hasta que la nueva está lista y entonces se funden.
 */
export function useRutaVisible(rutas) {
  const ruta = useLocation();
  const [visible, setVisible] = useState(ruta);

  // Misma pantalla con otros filtros (?tipo=…): no hay nada que animar
  if (ruta !== visible && ruta.pathname === visible.pathname) setVisible(ruta);

  useEffect(() => {
    if (ruta.pathname === visible.pathname) return undefined;
    let vigente = true; // false si antes de terminar se fue a otra pantalla
    const mostrar = () => vigente && conTransicion(() => vigente && setVisible(ruta)).then(() => {
      // Quien navega con teclado sigue desde el contenido nuevo, no desde el principio
      if (document.activeElement === document.body) {
        document.getElementById("contenido")?.focus({ preventScroll: true });
      }
    });
    // Si la descarga falla se muestra igual: perezosa.js vuelve a intentarlo
    cargarPantalla(rutas, ruta).then(mostrar, mostrar);
    return () => { vigente = false; };
  }, [ruta, visible.pathname, rutas]);

  return visible;
}
