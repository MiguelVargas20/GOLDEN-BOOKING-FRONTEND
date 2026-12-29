import { useEffect, useRef, useState } from "react";
import { BsPauseFill, BsPlayFill } from "react-icons/bs";
import { useTheme } from "../../../shared/context/ThemeContext";
import MaquetaClub from "./MaquetaClub";
import "../styles/PanelReserva.css";

const LUGARES = [
  { id: "tenis", corto: "Tenis", nombre: "Cancha de tenis", detalle: "Una hora en arcilla" },
  { id: "piscina", corto: "Piscina", nombre: "Piscina", detalle: "Carril libre o rato de sol" },
  { id: "futbol", corto: "Fútbol", nombre: "Cancha de fútbol", detalle: "Trae a tu equipo completo" },
  { id: "hotel", corto: "Hotel", nombre: "Habitación", detalle: "Quédate a pasar la noche" },
];

// Cada hora trae su propia luz (clases ph-luz-* en PanelReserva.css)
const HORAS = [
  { hora: "08:00", luz: "manana" },
  { hora: "13:00", luz: "dia" },
  { hora: "18:00", luz: "tarde" },
  { hora: "21:00", luz: "noche" },
];

const PAUSA_ENTRE_PASOS = 4200; // ms
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Panel de las pantallas de acceso: una maqueta del club para probar cómo es
 * reservar (lugar + hora). La hora elegida cambia la luz de la escena.
 * Se recorre solo hasta que la persona elige algo o lo pausa.
 */
export default function PanelReserva({ titulo, texto }) {
  const { isDarkMode } = useTheme();
  // En modo oscuro arranca de noche, para no encandilar
  const [paso, setPaso] = useState(isDarkMode ? { lugar: 3, hora: 3 } : { lugar: 0, hora: 0 });
  const [animado, setAnimado] = useState(() => !sinMovimiento()); // botón de pausa: detiene todo
  const [recorriendo, setRecorriendo] = useState(animado);        // pasa solo de un lugar a otro
  const panelRef = useRef(null);

  useEffect(() => {
    if (!recorriendo) return undefined;
    const reloj = setInterval(() => {
      if (document.hidden) return;
      setPaso((p) => {
        const lugar = (p.lugar + 1) % LUGARES.length;
        return { lugar, hora: isDarkMode ? 2 + (lugar % 2) : lugar };
      });
    }, PAUSA_ENTRE_PASOS);
    return () => clearInterval(reloj);
  }, [recorriendo, isDarkMode]);

  // Profundidad: la maqueta y el sol se mueven un poco con el puntero.
  // Se escribe en variables CSS para no volver a dibujar React en cada movimiento.
  const moverConPuntero = (e) => {
    if (e.pointerType !== "mouse" || sinMovimiento()) return;
    const caja = panelRef.current.getBoundingClientRect();
    panelRef.current.style.setProperty("--px", ((e.clientX - caja.left) / caja.width - 0.5).toFixed(3));
    panelRef.current.style.setProperty("--py", ((e.clientY - caja.top) / caja.height - 0.5).toFixed(3));
  };
  const soltarPuntero = () => {
    panelRef.current.style.setProperty("--px", 0);
    panelRef.current.style.setProperty("--py", 0);
  };

  const elegir = (cambio) => {
    setRecorriendo(false);
    setPaso((p) => ({ ...p, ...cambio }));
  };
  const alternarPausa = () => {
    setAnimado(!animado);
    setRecorriendo(!animado);
  };
  const elegirLugar = (id) => elegir({ lugar: LUGARES.findIndex((l) => l.id === id) });

  const lugar = LUGARES[paso.lugar];
  const { hora, luz } = HORAS[paso.hora];

  return (
    <aside ref={panelRef} className={`ph ph-luz-${luz} ${animado ? "ph-animado" : ""}`} aria-label="Así se reserva en Golden Booking"
      onPointerMove={moverConPuntero} onPointerLeave={soltarPuntero}>
      <div className="ph-cielo" aria-hidden="true">
        {HORAS.map((h) => <span key={h.luz} className={`ph-cielo-${h.luz} ${h.luz === luz ? "visible" : ""}`} />)}
        <i className="ph-estrellas" />
        <i className="ph-astro" />
      </div>

      <div className="ph-texto">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>

      <div className="ph-escena"><MaquetaClub activo={lugar.id} onElegir={elegirLugar} /></div>

      <div className="ph-control">
        <div className="ph-lugares" role="group" aria-label="Lugar">
          {LUGARES.map((l, i) => (
            <button key={l.id} type="button" aria-pressed={i === paso.lugar} onClick={() => elegir({ lugar: i })}>
              {l.corto}
            </button>
          ))}
          <button type="button" className="ph-pausa" onClick={alternarPausa}
            aria-label={animado ? "Pausar la animación" : "Reanudar la animación"}>
            {animado ? <BsPauseFill /> : <BsPlayFill />}
          </button>
        </div>

        <div className="ph-tiquete">
          <div className="ph-tiquete-lugar" key={lugar.id}>
            <strong>{lugar.nombre}</strong>
            <span>{lugar.detalle}</span>
          </div>
          <div className="ph-horas" role="group" aria-label="Hora">
            {HORAS.map((h, i) => (
              <button key={h.hora} type="button" aria-pressed={h.hora === hora} onClick={() => elegir({ hora: i })}>
                {h.hora}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
