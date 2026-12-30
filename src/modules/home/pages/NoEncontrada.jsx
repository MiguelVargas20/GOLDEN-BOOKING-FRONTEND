import { Link } from "react-router-dom";
import { useAuth } from "../../../shared/context/AuthContext";
import logo from "../../../assets/LOGO.png";
import "../../../shared/styles/BotonesCompartidos.css";
import "../styles/NoEncontrada.css";

/** Dirección que no existe (antes quedaba la pantalla en blanco). */
export default function NoEncontrada() {
  const { isAuthenticated } = useAuth();
  const conSesion = isAuthenticated();

  return (
    <main className="ne-pagina gb-pagina">
      <img src={logo} alt="Golden Booking" className="ne-logo" />
      <h1>No encontramos esta página</h1>
      <p>Puede que el enlace esté incompleto o que la página haya cambiado de lugar.</p>
      <Link to={conSesion ? "/home" : "/login"} className="btn-gb btn-gb-primary btn-gb-lg">
        {conSesion ? "Volver al inicio" : "Ir a iniciar sesión"}
      </Link>
    </main>
  );
}
