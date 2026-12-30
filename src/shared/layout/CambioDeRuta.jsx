import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { tituloDeRuta } from "./titulos";

/**
 * Al cambiar de pantalla: pone el título de la pestaña y sube al inicio.
 * Antes, al pasar de una lista larga a otra pantalla, esta aparecía a mitad
 * de camino. Con "atrás" / "adelante" (POP) el navegador recupera la posición.
 */
export default function CambioDeRuta() {
  const { pathname } = useLocation();
  const tipo = useNavigationType();

  useEffect(() => {
    document.title = tituloDeRuta(pathname);
    if (tipo !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, tipo]);

  return null;
}
