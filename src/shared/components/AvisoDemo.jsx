import { useAuth } from "../context/AuthContext";
import styles from "../styles/AvisoDemo.module.css";

/**
 * Franja bajo la barra cuando se usa la cuenta de demostración. La comparten
 * todos los visitantes: por eso se pide no escribir datos reales.
 */
export default function AvisoDemo() {
  const { user, logout } = useAuth();
  if (!user?.demo) return null;

  return (
    <p className={styles.aviso}>
      <span><strong>Cuenta de demostración.</strong> Es compartida: no escribas datos personales. Las reservas de prueba se borran solas.</span>
      <button type="button" onClick={() => logout("/register")}>Crear mi cuenta</button>
    </p>
  );
}
