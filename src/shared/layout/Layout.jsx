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
 * El paso de una pantalla a otra se anima en useRutaVisible; aquí la key solo
 * hace que cada ruta empiece de cero.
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
          <div key={pathname}><Outlet /></div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
