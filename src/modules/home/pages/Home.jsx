import { useState } from "react";
import { Carousel, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BsArrowRight, BsCalendarCheck, BsClock, BsPauseFill, BsPlayFill, BsTrophy } from "react-icons/bs";
import ProximosEventos from "../../eventos/components/ProximosEventos";
import "../styles/Home.css";

import fotoHabitacion from "../../../assets/aaaa.webp";
import fotoPiscina from "../../../assets/carrusel2.webp";
import fotoClub from "../../../assets/carrusel3.webp";
import imgFutbol from "../../../assets/futbol.webp";
import imgBasket from "../../../assets/basketball.webp";
import imgTennis from "../../../assets/imgTennis.webp";
import imgNatacion from "../../../assets/natacion.webp";
import imgGolf from "../../../assets/golf.webp";
import imgClub from "../../../assets/elegirnos.webp";

const FOTOS = [fotoHabitacion, fotoPiscina, fotoClub];

const INSTALACIONES = [
  { titulo: "Fútbol", texto: "Canchas profesionales", img: imgFutbol },
  { titulo: "Baloncesto", texto: "Múltiples canchas", img: imgBasket },
  { titulo: "Tenis", texto: "Categorías por nivel", img: imgTennis },
  { titulo: "Natación", texto: "Olímpica y recreación", img: imgNatacion },
  { titulo: "Golf", texto: "Campo abierto", img: imgGolf },
];

const RAZONES = [
  { titulo: "Reservas fáciles", texto: "Eliges el espacio, el día y la hora, y te avisamos cuando quede aprobada.", icono: <BsCalendarCheck /> },
  { titulo: "Instalaciones premium", texto: "Deporte, hotel y eventos en un solo lugar.", icono: <BsTrophy /> },
  { titulo: "Disponibilidad en tiempo real", texto: "Ves los horarios libres antes de pedir la reserva.", icono: <BsClock /> },
];

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Portada del cliente: presentación, próximos eventos, instalaciones y por qué
 * elegir el club. Las fotos cambian solas detrás del texto, que queda quieto
 * para poder leerlo; se pueden pausar.
 */
export default function Home() {
  const [pausado, setPausado] = useState(sinMovimiento);

  return (
    <>
      <section className="hm-hero">
        <Carousel className="hm-fotos" controls={false} indicators={false} fade pause={false}
          interval={pausado ? null : 6000} aria-hidden="true">
          {FOTOS.map((foto, i) => (
            <Carousel.Item key={foto}>
              <img src={foto} alt="" fetchPriority={i === 0 ? "high" : "low"} />
            </Carousel.Item>
          ))}
        </Carousel>

        <Container className="hm-hero-contenido gb-escalonado">
          <h1>Golden Booking <span>Club Valle Dorado</span></h1>
          <p>Reserva canchas, habitaciones y eventos del club en un solo lugar.</p>
          <div className="hm-hero-botones">
            <Link to="/reservas-deportivas" className="btn-gb btn-gb-primary btn-gb-lg">Reservar ahora</Link>
            <Link to="/habitaciones" className="btn-gb btn-gb-lg hm-boton-vidrio">Ver habitaciones</Link>
          </div>
        </Container>

        <button type="button" className="hm-pausa" onClick={() => setPausado((p) => !p)}
          aria-label={pausado ? "Reanudar las fotos" : "Pausar las fotos"} title={pausado ? "Reanudar" : "Pausar"}>
          {pausado ? <BsPlayFill /> : <BsPauseFill />}
        </button>
      </section>

      {/* Próximos eventos del club (solo aparece si hay publicados) */}
      <ProximosEventos />

      <Container as="section" className="hm-seccion" aria-labelledby="hm-instalaciones">
        <div className="hm-cabecera">
          <h2 id="hm-instalaciones">Espacios para reservar</h2>
          <Link to="/reservas-deportivas" className="hm-enlace">Ver todos los espacios <BsArrowRight /></Link>
        </div>
        <div className="hm-instalaciones gb-escalonado">
          {INSTALACIONES.map((i) => (
            <Link key={i.titulo} to="/reservas-deportivas" className="hm-instalacion">
              <img src={i.img} alt="" loading="lazy" width="512" height="512" />
              <span><strong>{i.titulo}</strong>{i.texto}</span>
            </Link>
          ))}
        </div>
      </Container>

      <section className="hm-porque">
        <Container className="hm-porque-rejilla">
          <div>
            <h2>¿Por qué elegir Club Valle Dorado?</h2>
            <p className="hm-porque-intro">Menos tiempo reservando y más tiempo jugando.</p>
            <ul>
              {RAZONES.map((r) => (
                <li key={r.titulo}>
                  <span className="hm-porque-icono">{r.icono}</span>
                  <div><h3>{r.titulo}</h3><p>{r.texto}</p></div>
                </li>
              ))}
            </ul>
          </div>
          <img src={imgClub} alt="Instalaciones del Club Valle Dorado" loading="lazy" />
        </Container>
      </section>
    </>
  );
}
