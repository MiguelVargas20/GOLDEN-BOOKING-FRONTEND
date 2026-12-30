import { useEffect, useMemo, useRef, useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { BsFileEarmarkExcel, BsFileEarmarkPdf, BsArrowRepeat } from "react-icons/bs";
import { obtenerReporte, descargarReporte } from "../api/ReporteApi";
import EstadoReservaBadge from "../../../shared/components/reservas/EstadoReservaBadge";
import { aTextoFecha } from "../../../shared/utils/fechas";
import { fecha, fechaHora, pesos } from "../../../shared/utils/formato";
import GraficoTendencia from "../../dashboard/components/GraficoTendencia";
import { pesosCompactos } from "../../dashboard/utils/fechas";
import KpiReporte from "../components/KpiReporte";
import EstadosReporte from "../components/EstadosReporte";
import LugaresReporte from "../components/LugaresReporte";
import { ingresosEnElTiempo, lugaresConMasIngresos } from "../utils/resumenReporte";
import "../../../shared/styles/PanelAdmin.css";
import "../../../shared/styles/BotonesCompartidos.css";
import "../../dashboard/styles/Dashboard.css";
import "../styles/Reportes.css";

const MAXIMO_FILAS = 100;

/** Rangos rápidos: [desde, hasta] como "yyyy-MM-dd". */
const RANGOS = {
  "Este mes": () => { const h = new Date(); return [aTextoFecha(new Date(h.getFullYear(), h.getMonth(), 1)), aTextoFecha(h)]; },
  "Mes anterior": () => {
    const h = new Date();
    return [aTextoFecha(new Date(h.getFullYear(), h.getMonth() - 1, 1)), aTextoFecha(new Date(h.getFullYear(), h.getMonth(), 0))];
  },
  "Últimos 30 días": () => { const h = new Date(); const d = new Date(h); d.setDate(h.getDate() - 29); return [aTextoFecha(d), aTextoFecha(h)]; },
  "Este año": () => { const h = new Date(); return [aTextoFecha(new Date(h.getFullYear(), 0, 1)), aTextoFecha(h)]; },
};

/**
 * Reportes (ADMIN): reservas e ingresos por rango de fechas, con gráficos, vista
 * previa y descarga en Excel o PDF. Una reserva entra al rango por su fecha de
 * inicio (deporte) o de check-in (hotel); los ingresos cuentan solo las
 * confirmadas y finalizadas.
 */
export default function Reportes() {
  const [[desde, hasta], setRango] = useState(RANGOS["Este mes"]);
  const [rapido, setRapido] = useState("Este mes"); // botón marcado, o null si las fechas se escribieron a mano
  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [descargando, setDescargando] = useState(null);
  const [error, setError] = useState(null);

  const turno = useRef(0); // si se piden varios rangos seguidos, solo vale la última respuesta

  const generar = async (d = desde, h = hasta) => {
    setError(null);
    if (!d || !h) return setError("Elige la fecha inicial y la final.");
    if (h < d) return setError("La fecha final no puede ser anterior a la inicial.");
    const miTurno = ++turno.current;
    setCargando(true);
    try {
      const nuevo = await obtenerReporte(d, h);
      if (miTurno === turno.current) setReporte(nuevo);
    } catch (err) {
      if (miTurno === turno.current) setError(err.message);
    } finally {
      if (miTurno === turno.current) setCargando(false);
    }
  };

  // Primera carga: el mes actual (en el siguiente tick, para no pedirlo dos
  // veces en desarrollo con StrictMode)
  useEffect(() => {
    const primera = setTimeout(generar, 0);
    return () => clearTimeout(primera);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const elegirRango = (nombre) => {
    const nuevo = RANGOS[nombre]();
    setRango(nuevo);
    setRapido(nombre);
    generar(...nuevo);
  };
  const cambiarFechas = (d, h) => { setRango([d, h]); setRapido(null); };

  const descargar = async (formato) => {
    setDescargando(formato);
    try {
      await descargarReporte(formato, reporte.desde, reporte.hasta);
    } catch (err) {
      Swal.fire({ title: "No se pudo descargar", text: err.message, icon: "error", confirmButtonColor: "#f38d1e" });
    } finally {
      setDescargando(null);
    }
  };

  const r = reporte?.resumen;
  const enElTiempo = useMemo(() => reporte && ingresosEnElTiempo(reporte), [reporte]);
  const lugares = useMemo(() => (reporte ? lugaresConMasIngresos(reporte.filas) : []), [reporte]);

  return (
    <div className="gb-panel">
      <div className="gb-panel-header">
        <div>
          <h1 className="gb-panel-titulo">Reportes de <span>reservas</span></h1>
          <p className="gb-panel-subtitulo">
            {reporte ? `Del ${fecha(reporte.desde)} al ${fecha(reporte.hasta)}.` : "Reservas e ingresos por rango de fechas."} Descárgalos en Excel o PDF.
          </p>
        </div>
        {reporte && (
          <div className="gb-panel-acciones">
            <button type="button" className="btn-gb btn-gb-neutral btn-gb-sm" onClick={() => descargar("excel")} disabled={!!descargando}>
              {descargando === "excel" ? <Spinner size="sm" /> : <BsFileEarmarkExcel />} Descargar Excel
            </button>
            <button type="button" className="btn-gb btn-gb-neutral btn-gb-sm" onClick={() => descargar("pdf")} disabled={!!descargando}>
              {descargando === "pdf" ? <Spinner size="sm" /> : <BsFileEarmarkPdf />} Descargar PDF
            </button>
          </div>
        )}
      </div>

      <Form className="gb-tarjeta rp-filtros gb-form" onSubmit={(e) => { e.preventDefault(); generar(); }}>
        <div className="rp-campo">
          <Form.Label htmlFor="rp-desde">Desde</Form.Label>
          <Form.Control id="rp-desde" type="date" value={desde} max={hasta || undefined}
            onChange={(e) => cambiarFechas(e.target.value, hasta)} />
        </div>
        <div className="rp-campo">
          <Form.Label htmlFor="rp-hasta">Hasta</Form.Label>
          <Form.Control id="rp-hasta" type="date" value={hasta} min={desde || undefined}
            onChange={(e) => cambiarFechas(desde, e.target.value)} />
        </div>
        <button type="submit" className="btn-gb btn-gb-primary" disabled={cargando}>
          {cargando ? <Spinner size="sm" /> : <BsArrowRepeat />} Generar reporte
        </button>
        <div className="gb-chips rp-rapidos">
          {Object.keys(RANGOS).map((nombre) => (
            <button key={nombre} type="button" className={`gb-chip ${rapido === nombre ? "activo" : ""}`} aria-pressed={rapido === nombre} onClick={() => elegirRango(nombre)}>{nombre}</button>
          ))}
        </div>
      </Form>

      {error && <div className="alert alert-danger">{error}</div>}

      {!r && cargando && <EsqueletoReporte />}

      {r && (
        // Mientras carga otro rango se sigue viendo el anterior, apenas atenuado
        <div className={`rp-resultado ${cargando ? "cargando" : ""}`} aria-busy={cargando}>
          <div className="rp-kpis gb-escalonado">
            <KpiReporte titulo="Reservas" valor={r.totalReservas} pie={`${r.reservasDeporte} deportivas · ${r.reservasHotel} hoteleras`} />
            <KpiReporte titulo="Ingresos" valor={r.ingresos} formato={pesosEnteros} pie="Confirmadas y finalizadas" destacado />
            <KpiReporte titulo="Ingresos deportes" valor={r.ingresosDeporte} formato={pesosEnteros} pie={parte(r.ingresosDeporte, r.ingresos)} />
            <KpiReporte titulo="Ingresos hotel" valor={r.ingresosHotel} formato={pesosEnteros} pie={parte(r.ingresosHotel, r.ingresos)} />
          </div>

          <div key={reporte.desde + reporte.hasta} className="rp-graficos gb-escalonado">
            <section className="db-tarjeta">
              <h2>Ingresos por {enElTiempo.agrupacion}</h2>
              <GraficoTendencia puntos={enElTiempo.puntos} altura={350} formato={pesos} formatoEje={pesosCompactos} margenIzquierdo={62}
                nombreColumna={enElTiempo.agrupacion[0].toUpperCase() + enElTiempo.agrupacion.slice(1)}
                descripcion={`Ingresos por ${enElTiempo.agrupacion}`} textoVacio="Aún no hay ingresos en este rango." />
            </section>
            <div className="rp-lateral">
              <section className="db-tarjeta">
                <h2>Donde más se factura</h2>
                <LugaresReporte lugares={lugares} />
              </section>
              <section className="db-tarjeta">
                <h2>Estado de las reservas</h2>
                <EstadosReporte porEstado={r.porEstado} total={r.totalReservas} />
              </section>
            </div>
          </div>

          <div className="gb-tabla-contenedor">
            <table className="gb-tabla">
              <thead>
                <tr><th>Tipo</th><th>Cliente</th><th>Lugar</th><th>Fecha</th><th>Estado</th><th>Total</th></tr>
              </thead>
              <tbody>
                {reporte.filas.length === 0 ? (
                  <tr><td colSpan={6} className="gb-tabla-vacia">No hay reservas entre el {fecha(reporte.desde)} y el {fecha(reporte.hasta)}.</td></tr>
                ) : reporte.filas.slice(0, MAXIMO_FILAS).map((f) => (
                  <tr key={`${f.categoria}-${f.idReserva}`}>
                    <td>{f.categoria === "HOTEL" ? "Hotel" : "Deporte"}</td>
                    <td>
                      <span className="gb-celda-principal">{f.cliente}</span>
                      <span className="gb-celda-secundaria">Doc. {f.documento}</span>
                    </td>
                    <td>{f.lugar}</td>
                    <td>{f.categoria === "HOTEL" ? `${fecha(f.inicio)} → ${fecha(f.fin)}` : fechaHora(f.inicio)}</td>
                    <td><EstadoReservaBadge estado={f.estado} /></td>
                    <td className="gb-celda-principal">{pesos(f.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reporte.filas.length > MAXIMO_FILAS && (
            <p className="gb-ayuda mt-2">Mostrando {MAXIMO_FILAS} de {reporte.filas.length} reservas. Descarga el Excel para verlas todas.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** El contador pasa por decimales mientras anima: se redondea antes de mostrar. */
const pesosEnteros = (v) => pesos(Math.round(v));

const parte = (valor, total) => (total > 0 ? `${Math.round((valor / total) * 100)}% del total` : null);

function EsqueletoReporte() {
  return (
    <div role="status" aria-label="Generando el reporte">
      <div className="rp-kpis">
        {Array.from({ length: 4 }, (_, i) => <span key={i} className="gb-esqueleto rp-esqueleto-kpi" />)}
      </div>
      <span className="gb-esqueleto rp-esqueleto-grafico" />
    </div>
  );
}
