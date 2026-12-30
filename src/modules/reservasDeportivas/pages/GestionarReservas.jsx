import { useNavigate } from "react-router-dom";
import { BsGrid, BsPersonPlus } from "react-icons/bs";
import PanelReservasAdmin from "../../../shared/components/reservas/PanelReservasAdmin";
import {
  listarReservasDeporte,
  obtenerResumenDeporte,
  confirmarReservaDeporte,
  cancelarReservaDeporte,
  reprogramarReservaDeporte,
  actualizarMiembrosDeporte,
} from "../api/ReservaDeporteApi";
import { fechaHora, fecha, hora, pesos } from "../../../shared/utils/formato";
import { useAuth } from "../../../shared/context/AuthContext";

/**
 * Panel del ADMIN: reservas deportivas.
 * Toda reserva nueva llega PENDIENTE; aquí se aprueba o se cancela con motivo.
 */
export default function GestionarReservas() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const columnas = [
    {
      titulo: "Cliente",
      render: (r) => (
        <>
          <span className="gb-celda-principal">{r.nombreCliente || "—"}</span>
          <span className="gb-celda-secundaria">{r.correoCliente || `Doc. ${r.docUsuario}`}</span>
        </>
      ),
    },
    {
      titulo: "Espacio",
      render: (r) => (
        <>
          <span className="gb-celda-principal">{r.tCancha}</span>
          {(r.implAlquilados || r.rqrEntrenador) && (
            <span className="gb-celda-secundaria">
              {[r.implAlquilados, r.rqrEntrenador ? "Con entrenador" : null].filter(Boolean).join(" · ")}
            </span>
          )}
        </>
      ),
    },
    {
      titulo: "Fecha y horario",
      render: (r) => (
        <>
          <span className="gb-celda-principal">{fecha(r.fInicioReserva)}</span>
          <span className="gb-celda-secundaria">{hora(r.fInicioReserva)} – {hora(r.fFinReserva)}</span>
        </>
      ),
    },
    { titulo: "Total", render: (r) => <span className="gb-celda-principal">{pesos(r.pr)}</span> },
    {
      titulo: "Solicitada",
      render: (r) => (
        <>
          <span className="gb-celda-secundaria">{fechaHora(r.fechaSolicitud)}</span>
          {r.registradaPorAdministrador && <span className="gb-etiqueta-recepcion">Registrada en recepción</span>}
        </>
      ),
    },
  ];

  return (
    <PanelReservasAdmin
      titulo="Gestión de reservas"
      resaltado="deportivas"
      subtitulo="Aprueba o cancela las solicitudes de los clientes. Toda reserva nueva llega como pendiente."
      listar={listarReservasDeporte}
      resumen={obtenerResumenDeporte}
      confirmar={confirmarReservaDeporte}
      cancelar={cancelarReservaDeporte}
      reprogramar={reprogramarReservaDeporte}
      actualizarMiembros={actualizarMiembrosDeporte}
      datosReprogramacion={(r) => ({
        tipo: "DEPORTE", id: r.idD, lugar: `${r.tCancha} · ${r.nombreCliente || r.docUsuario}`,
        inicio: r.fInicioReserva, fin: r.fFinReserva, espacioId: r.espacioId, descuento: r.descuento,
      })}
      obtenerId={(r) => r.idD}
      columnas={columnas}
      ficha={(r) => ({
        tipo: "DEPORTE", lugar: r.tCancha, inicio: r.fInicioReserva, fin: r.fFinReserva,
        filas: { Cliente: r.nombreCliente || r.docUsuario }, total: pesos(r.pr),
      })}
      textoBusqueda={(r) => [r.nombreCliente, r.correoCliente, r.docUsuario, r.tCancha].join(" ")}
      accionesExtra={
        <>
          <button type="button" className="btn-gb btn-gb-primary btn-gb-sm" onClick={() => navigate("/recepcion/nueva-reserva?tipo=deporte")}>
            <BsPersonPlus /> Reservar para un cliente
          </button>
          {isAdmin() && (
            <button type="button" className="btn-gb btn-gb-neutral btn-gb-sm" onClick={() => navigate("/reservas-deportivas/espacios")}>
              <BsGrid /> Espacios
            </button>
          )}
        </>
      }
    />
  );
}
