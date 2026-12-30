import { useLayoutEffect, useRef } from "react";
import { useNavigationType } from "react-router-dom";
import { tituloDeRuta } from "./titulos";

/**
 * Al cambiar de pantalla: pone el título de la pestaña y sube al inicio.
 * Con "atrás" / "adelante" (POP) el navegador recupera la posición.
 * Va en useLayoutEffect para que la pantalla nueva nunca se vea a mitad de camino.
 */
export default function CambioDeRuta({ pathname }) {
  const tipo = useNavigationType();
  const anterior = useRef(null);

  useLayoutEffect(() => {
    // `tipo` cambia desde el clic, cuando aún se ve la pantalla anterior: esa no se mueve
    if (anterior.current === pathname) return;
    anterior.current = pathname;
    document.title = tituloDeRuta(pathname);
    if (tipo !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, tipo]);

  return null;
}
