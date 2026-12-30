import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Exige sesión iniciada y, con `roles`, que el usuario sea uno de ellos
 * ("admin", "recepcion", "cliente"). Si no, lo lleva a su inicio.
 */
export default function RutaProteccion({ children, roles }) {
  const { isAuthenticated, rol, rutaAlSalir } = useAuth();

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