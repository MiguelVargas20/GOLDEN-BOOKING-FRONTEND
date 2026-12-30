import { useState } from "react";
import { Modal } from "react-bootstrap";
import "../styles/Ventanas.css";

/**
 * Ventana con el diseño de la app: título, contenido que se desplaza y botones
 * siempre a la vista. Al cerrarse termina su animación antes de desmontarse.
 *
 * @param {ReactNode} [detalle] - junto al título (estado, nota corta)
 * @param {(cerrar) => ReactNode} pie - botones
 * @param {(evento, cerrar) => void} [onEnviar] - si es un formulario
 * @param {boolean} [ocupada] - guardando: no se puede cerrar
 */
export default function Ventana({ titulo, detalle, pie, onEnviar, onCerrar, ocupada = false, ancha = false, children }) {
  const [abierta, setAbierta] = useState(true);
  const cerrar = () => setAbierta(false);
  const partes = (
    <>
      <Modal.Header closeButton={!ocupada} closeLabel="Cerrar">
        <Modal.Title as="h2">{titulo}</Modal.Title>
        {detalle}
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>{pie(cerrar)}</Modal.Footer>
    </>
  );

  return (
    <Modal show={abierta} onHide={() => !ocupada && cerrar()} onExited={onCerrar} centered scrollable size={ancha ? "lg" : undefined}>
      {onEnviar ? <form className="gb-form" onSubmit={(e) => { e.preventDefault(); onEnviar(cerrar); }}>{partes}</form> : partes}
    </Modal>
  );
}
