import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BsArrowRight, BsStars } from "react-icons/bs";
import { listarProximosEventos } from "../api/EventoApi";
import TarjetaEvento from "./TarjetaEvento";
import "../styles/Eventos.css";

// Lo último que llegó: al volver al inicio se muestra de una vez, sin empujar la página
let ultimos = [];

/**
 * Sección "Próximos eventos" arriba en la portada del cliente.
 * Si no hay eventos publicados (o falla la carga) no ocupa espacio.
 */
export default function ProximosEventos({ maximo = 3 }) {
  const [eventos, setEventos] = useState(ultimos);

  useEffect(() => {
    listarProximosEventos().then((lista) => { ultimos = lista; setEventos(lista); }).catch(() => setEventos([]));
  }, []);

  if (eventos.length === 0) return null;
  const nuevos = eventos.filter((e) => e.nuevo).length;

  return (
    <section className="ev-home" aria-labelledby="ev-home-titulo">
      <Container>
        <div className="hm-cabecera">
          <div>
            {nuevos > 0 && (
              <span className="ev-nuevos"><BsStars /> {nuevos} {nuevos === 1 ? "evento nuevo" : "eventos nuevos"}</span>
            )}
            <h2 id="ev-home-titulo">Próximos eventos</h2>
          </div>
          <Link to="/eventos" className="hm-enlace">Ver todos los eventos <BsArrowRight /></Link>
        </div>
        <div className="ev-grid">
          {eventos.slice(0, maximo).map((ev) => <TarjetaEvento key={ev.id} evento={ev} compacta />)}
        </div>
      </Container>
    </section>
  );
}
