import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BsEnvelope, BsGeoAlt, BsTelephone } from "react-icons/bs";
import { useAuth } from "../context/AuthContext";
import logo from "../../assets/LOGO.png";
import styles from "../styles/Footer.module.css";

const ENLACES = {
  admin: [["/reservas-deportivas/gestionar", "Reservas deportivas"], ["/reservas-hoteleras/gestionar", "Reservas hoteleras"], ["/calendario", "Calendario"], ["/reportes", "Reportes"]],
  cliente: [["/reservas-deportivas", "Espacios deportivos"], ["/habitaciones", "Habitaciones"], ["/eventos", "Eventos"], ["/contactos", "Contáctanos"]],
};

/** Pie de página: marca, accesos según el rol y datos de contacto del club. */
export default function Footer() {
  const { isAdmin } = useAuth();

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
            {ENLACES[isAdmin() ? "admin" : "cliente"].map(([a, texto]) => <li key={a}><Link to={a}>{texto}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2>Contacto</h2>
          <ul>
            <li><BsGeoAlt aria-hidden="true" /> Valle Dorado, GT</li>
            <li><BsEnvelope aria-hidden="true" /> <a href="mailto:contacto@valledorado.com">contacto@valledorado.com</a></li>
            <li><BsTelephone aria-hidden="true" /> <a href="tel:+50255555555">+502 5555-5555</a></li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
