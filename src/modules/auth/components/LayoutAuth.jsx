import { Link } from "react-router-dom";
import { BsArrowLeft } from "react-icons/bs";
import logo from "../../../assets/LOGO.png";
import AvisoServidor from "../../../shared/components/AvisoServidor";
import PanelReserva from "./PanelReserva";
import "../styles/Auth.css";

/**
 * Plantilla común de las pantallas de acceso (login, registro, olvidé mi
 * contraseña, restablecer y verificar cuenta): maqueta interactiva del club a
 * un lado y contenido al otro. En tablet y móvil pasa a ser una franja superior.
 * El formulario va primero en el HTML para que el teclado llegue antes a él.
 */
export default function LayoutAuth({ titulo, subtitulo, volver, ancho = "normal", fraseImagen, children }) {
  return (
    <div className="rg-pagina">
      <main className="rg-lado-form">
        <div className={`rg-contenido ${ancho === "angosto" ? "rg-angosto" : ""}`}>
          {volver && <Link to={volver.a} className="rg-volver"><BsArrowLeft /> {volver.texto}</Link>}
          <header className="rg-encabezado">
            <img src={logo} alt="Golden Booking" className="rg-logo" />
            <h1>{titulo}</h1>
            {subtitulo && <p>{subtitulo}</p>}
          </header>
          <AvisoServidor />
          {children}
        </div>
      </main>

      <PanelReserva titulo={fraseImagen?.titulo || "Experiencias inolvidables"}
        texto={fraseImagen?.texto || "Reserva canchas y habitaciones en un solo lugar."} />
    </div>
  );
}
