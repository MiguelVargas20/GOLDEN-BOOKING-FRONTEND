import { createElement, lazy, useState } from "react";

/**
 * Si se publicó una versión nueva con la pestaña abierta, el archivo viejo ya no
 * existe: se recarga la página (como mucho cada 10 s, para no quedar en un ciclo).
 * Solo pasa al abrir una pantalla, nunca por una precarga en segundo plano.
 */
function recargarUnaVez(error) {
  const ultima = Number(sessionStorage.getItem("recarga-version") || 0);
  if (Date.now() - ultima < 10_000) throw error;
  sessionStorage.setItem("recarga-version", String(Date.now()));
  window.location.reload();
  return new Promise(() => {}); // sigue "Cargando…" hasta que recargue
}

/**
 * Pantalla que se descarga aparte, como React.lazy, pero que se puede pedir
 * antes de mostrarla con Pantalla.cargar(). Si ya está descargada se dibuja en
 * el acto; con lazy a secas siempre hay un instante de "Cargando…".
 */
export function perezosa(importar) {
  let Descargada = null;
  const cargar = () => importar().then((modulo) => {
    Descargada = modulo.default;
    return modulo;
  });
  const Diferida = lazy(() => cargar().catch(recargarUnaVez));

  function Pantalla(props) {
    // Se decide una vez por montaje: cambiar de una a otra reiniciaría la pantalla
    const [Componente] = useState(() => Descargada ?? Diferida);
    return createElement(Componente, props);
  }
  Pantalla.cargar = cargar;
  return Pantalla;
}

/** Descarga pantallas de a una cuando el navegador está libre. Devuelve cómo cancelarlo. */
export function precargar(pantallas) {
  if (navigator.connection?.saveData) return () => {};
  const alEstarLibre = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
  let cancelado = false;
  const siguiente = (i) => {
    if (cancelado || i >= pantallas.length) return;
    alEstarLibre(() => {
      // Si una falla se intentará de nuevo al abrirla
      if (!cancelado) pantallas[i].cargar().catch(() => {}).finally(() => siguiente(i + 1));
    });
  };
  siguiente(0);
  return () => { cancelado = true; };
}
