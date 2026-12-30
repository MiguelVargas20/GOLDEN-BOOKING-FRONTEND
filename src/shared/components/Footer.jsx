import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BsEnvelope, BsGeoAlt, BsTelephone } from "react-icons/bs";
import { useAuth } from "../context/AuthContext";
import { CLUB, TELEFONO_ENLACE } from "../utils/contactoClub";
import logo from "../../assets/LOGO.png";
import styles from "../styles/Footer.module.css";

const ENLACES = {
  admin: [["/reservas-deportivas/gestionar", "Reservas deportivas"], ["/reservas-hoteleras/gestionar", "Reservas hoteleras"], ["/calendario", "Calendario"], ["/reportes", "Reportes"]],
  recepcion: [["/reservas-deportivas/gestionar", "Reservas deportivas"], ["/reservas-hoteleras/gestionar", "Reservas hoteleras"], ["/calendario", "Calendario"], ["/cargos", "Consumos y cuentas"]],
  cliente: [["/reservas-deportivas", "Espacios deportivos"], ["/habitaciones", "Habitaciones"], ["/eventos", "Eventos"], ["/contactos", "Contáctanos"]],
};

/** Pie de página: marca, accesos según el rol y datos de contacto del club. */
export default function Footer() {
  const { rol } = useAuth();

  return (
    <footer className={styles.pie}>
      <Container className={styles.rejilla}>
        <div>
          <img src={logo} alt="Golden Booking" className={styles.logo} loading="lazy" />
          <p>Canchas, habitaciones y eventos del Club Valle Dorado en un solo lugar.</p>
        </div>
        <nav aria-label="Pie de página">
          <h2>Accesos</h2>
          <ul>
            {ENLACES[rol].map(([a, texto]) => <li key={a}><Link to={a}>{texto}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2>Contacto</h2>
          <ul>
            <li><BsGeoAlt aria-hidden="true" /> {CLUB.ciudad}</li>
            <li><BsEnvelope aria-hidden="true" /> <a href={`mailto:${CLUB.correo}`}>{CLUB.correo}</a></li>
            <li><BsTelephone aria-hidden="true" /> <a href={TELEFONO_ENLACE}>{CLUB.telefono}</a></li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
