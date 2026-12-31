import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AvisoServidor from "./AvisoServidor";
import LoadingSpinner from "./LoadingSpinner";

/**
 * Exige sesión iniciada y, con `roles`, que el usuario sea uno de ellos
 * ("admin", "recepcion", "cliente"). Si no, lo lleva a su inicio.
 */
export default function RutaProteccion({ children, roles }) {
  const { isAuthenticated, recuperando, rol, rutaAlSalir } = useAuth();

  // Al recargar la página, la sesión se recupera del servidor (que puede estar despertando)
  if (recuperando) {
    return <><LoadingSpinner /><AvisoServidor /></>;
  }

  // Verifica si el usuario está autenticado; si no, redirige a la página de login
  if (!isAuthenticated()) {
    return <Navigate to={rutaAlSalir} replace />;
  }

  if (roles && !roles.includes(rol)) {
    return <Navigate to="/home" replace />;
  }

  // Si tiene children lo renderiza, si no usa Outlet para rutas anidadas
  return children ? children : <Outlet />;
}