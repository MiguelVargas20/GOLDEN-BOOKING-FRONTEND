import { useEffect, useRef, useState } from "react";
import Casita from "./Casita";
import "../styles/PanelCasita.css";

const HORA_MS = 60 * 60 * 1000;
const FASES = ["amanecer", "dia", "atardecer", "noche"];

const faseDe = (hora) => {
  if (hora >= 5.5 && hora < 8) return "amanecer";
  if (hora >= 8 && hora < 16.5) return "dia";
  if (hora >= 16.5 && hora < 18.75) return "atardecer";
  return "noche";
};

// Solo en desarrollo: /login?hora=21 muestra cómo se ve a esa hora (acepta decimales)
const horaDePrueba = () => {
  const valor = import.meta.env.DEV && new URLSearchParams(window.location.search).get("hora");
  return valor ? Number(valor) : null;
};

/** Horas transcurridas desde la medianoche de `inicio` (sigue después de 24, para que el giro no se devuelva). */
const horasDesde = (inicio) => horaDePrueba() ?? (Date.now() - inicio) / HORA_MS;

/**
 * Ángulo de la rueda: 0° a las 12 (sol arriba) y 180° a las 24 (luna arriba).
 * Los 34° centrales quedan detrás del techo, así que se cruzan en pocos minutos
 * para que el sol y la luna casi siempre estén a la vista.
 */
const anguloDe = (horas) => {
  const mediaVuelta = Math.round((horas - 12) / 12);
  const desdeArriba = horas - 12 - mediaVuelta * 12; // de -6 a 6 horas
  const cruce = Math.max(-1, Math.min(1, desdeArriba / 0.1)) * 34;
  return mediaVuelta * 180 + cruce + (desdeArriba / 6) * 56;
};

// El sol o la luna sube una sola vez por visita, no en cada paso de login a registro
let yaEntro = false;

/**
 * Panel decorativo de las pantallas de acceso: la casita del logo bajo el cielo
 * de la hora real del usuario. El sol y la luna van en una rueda que da una
 * vuelta al día: a las 12 el sol está arriba, a las 18 se oculta por la derecha
 * y la luna sale por la izquierda.
 */
export default function PanelCasita({ titulo, texto }) {
  const [medianoche] = useState(() => new Date().setHours(0, 0, 0, 0));
  const [horas, setHoras] = useState(() => horasDesde(medianoche));
  const [enEscena, setEnEscena] = useState(yaEntro); // false: el astro aún viene subiendo
  const [luces, setLuces] = useState(null);        // null: según la hora; true/false: las cambió el usuario
  const panelRef = useRef(null);

  useEffect(() => {
    const entrada = setTimeout(() => { yaEntro = true; setEnEscena(true); }, 60);
    const reloj = setInterval(() => setHoras(horasDesde(medianoche)), 60 * 1000);
    return () => { clearTimeout(entrada); clearInterval(reloj); };
  }, [medianoche]);

  const hora = ((horas % 24) + 24) % 24;
  const fase = faseDe(hora);
  const encendida = luces ?? (fase === "noche" || fase === "atardecer");
  const giro = anguloDe(horas) - (enEscena ? 0 : 50);

  // Profundidad con el puntero. Se escribe en variables CSS para no volver a
  // dibujar React en cada movimiento.
  const inclinar = (px, py) => {
    panelRef.current.style.setProperty("--px", px);
    panelRef.current.style.setProperty("--py", py);
  };
  const moverConPuntero = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const caja = panelRef.current.getBoundingClientRect();
    inclinar(((e.clientX - caja.left) / caja.width - 0.5).toFixed(3), ((e.clientY - caja.top) / caja.height - 0.5).toFixed(3));
  };

  return (
    <aside ref={panelRef} aria-hidden="true" className={`pc pc-${fase} ${encendida ? "pc-encendida" : ""}`}
      onPointerMove={moverConPuntero} onPointerLeave={() => inclinar(0, 0)}>
      <div className="pc-cielo">
        {FASES.map((f) => <span key={f} className={`pc-cielo-${f} ${f === fase ? "visible" : ""}`} />)}
        <i className="pc-estrellas" />
        <div className="pc-rueda" style={{ "--giro": `${giro}deg` }}>
          <i className={`pc-sol ${hora > 5 && hora < 19 ? "visible" : ""}`} />
          <i className={`pc-luna ${hora > 17.5 || hora < 6.5 ? "visible" : ""}`} />
        </div>
      </div>

      <div className="pc-texto">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>

      <div className="pc-escena"><Casita onAlternarLuces={() => setLuces(!encendida)} /></div>
    </aside>
  );
}
