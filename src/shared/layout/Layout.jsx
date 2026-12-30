import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AvisoDemo from "../components/AvisoDemo";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAvisosAdmin } from "../hooks/useAvisosAdmin";
import "./Layout.css";

/**
 * Plantilla de las pantallas con sesión: barra de navegación (fija arriba),
 * contenido de la ruta y pie de página.
 *
 * El contenido lleva key={pathname}: React lo monta de nuevo en cada ruta y así
 * vuelve a correr la animación de entrada (.gb-pagina en animaciones.css).
 * Suspense va POR FUERA de esa key: mientras se descarga el código de la
 * pantalla nueva se sigue viendo la anterior, sin parpadeo.
 */
export default function Layout() {
  // Avisos en vivo de reservas para el admin (no hace nada para clientes)
  useAvisosAdmin();
  const { pathname } = useLocation();

  return (
    <div className="contenedor">
      <a href="#contenido" className="saltar-contenido">Saltar al contenido</a>
      <div className="barra-fija"><Navbar /></div>
      <AvisoDemo />
      <main className="content" id="contenido" tabIndex={-1}>
        <Suspense fallback={<LoadingSpinner />}>
          <div key={pathname} className="gb-pagina"><Outlet /></div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
