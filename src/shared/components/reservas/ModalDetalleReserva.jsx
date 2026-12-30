import { useState } from "react";
import { Spinner } from "react-bootstrap";
import { BsPencil, BsPeople } from "react-icons/bs";
import Ventana from "../Ventana";
import EstadoReservaBadge from "./EstadoReservaBadge";
import FichaReserva from "./FichaReserva";
import EditorMiembros from "./EditorMiembros";
import { TIPOS_DOC_MIEMBRO, limpiarMiembros, validarMiembros } from "../../utils/miembros";
import "./ModalDetalleReserva.css";

/**
 * Detalle de una reserva: datos principales, implementos, descuento y
 * acompañantes. Si la reserva sigue pendiente o confirmada y se pasa
 * onGuardarMiembros, se pueden editar los acompañantes.
 *
 * @param {Object} reserva - la reserva (con miembros, implAlquilados, descuento, estado)
 * @param {Object} ficha - propiedades de FichaReserva (lugar, fechas, total)
 * @param {string} docTitular - documento del titular (no puede ser acompañante)
 * @param {(miembros) => Promise} [onGuardarMiembros]
 */
export default function ModalDetalleReserva({ reserva, ficha, docTitular, onCerrar, onGuardarMiembros }) {
  const [editando, setEditando] = useState(false);
  const [miembros, setMiembros] = useState(() => (reserva.miembros || []).map((m) => ({ ...m })));
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const editable = onGuardarMiembros && (reserva.estado === "PENDIENTE" || reserva.estado === "CONFIRMADA");

  const guardar = async () => {
    const problema = validarMiembros(miembros, docTitular);
    if (problema) return setError(problema);
    setGuardando(true);
    setError(null);
    try {
      await onGuardarMiembros(limpiarMiembros(miembros));
      setEditando(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const actuales = reserva.miembros || [];

  const descartar = () => {
    setEditando(false);
    setMiembros(actuales.map((m) => ({ ...m })));
    setError(null);
  };

  return (
    <Ventana titulo="Detalle de la reserva" detalle={<EstadoReservaBadge estado={reserva.estado} />} onCerrar={onCerrar} ocupada={guardando}
      pie={(cerrar) => (editando ? (
        <>
          <button type="button" className="btn-gb btn-gb-neutral" onClick={descartar} disabled={guardando}>Descartar</button>
          <button type="button" className="btn-gb btn-gb-primary" onClick={guardar} disabled={guardando}>
            {guardando ? <><Spinner size="sm" /> Guardando…</> : "Guardar acompañantes"}
          </button>
        </>
      ) : <button type="button" className="btn-gb btn-gb-neutral" onClick={cerrar}>Cerrar</button>)}>
      <FichaReserva {...ficha} filas={{
        ...ficha.filas,
        Implementos: reserva.implAlquilados,
        Entrenador: reserva.rqrEntrenador && "Sí",
        "Descuento de socio": reserva.descuento > 0 && `${reserva.descuento} %`,
        Personas: actuales.length + 1,
      }} />

      <section className="dr-miembros">
        <div className="dr-miembros-cabecera">
          <h3><BsPeople /> Acompañantes</h3>
          {editable && !editando && (
            <button type="button" className="btn-gb btn-gb-neutral btn-gb-sm" onClick={() => setEditando(true)}>
              <BsPencil /> Editar
            </button>
          )}
        </div>
        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
        {editando ? (
          <EditorMiembros miembros={miembros} onCambio={setMiembros} deshabilitado={guardando} />
        ) : actuales.length === 0 ? (
          <p className="gb-ayuda m-0">Solo va el titular.</p>
        ) : (
          <ul className="dr-lista">
            {actuales.map((m) => (
              <li key={m.numeroDocumento}>
                <strong>{m.nombre}</strong>
                <span>{TIPOS_DOC_MIEMBRO[m.tipoDocumento] || m.tipoDocumento} {m.numeroDocumento}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Ventana>
  );
}
