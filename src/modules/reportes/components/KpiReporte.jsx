import { useCuentaAnimada } from "../../dashboard/hooks/useCuentaAnimada";

/** Cifra del reporte: cuenta desde el valor anterior hasta el nuevo. */
export default function KpiReporte({ titulo, valor, formato = (v) => Math.round(v).toLocaleString("es-CO"), pie, destacado }) {
  const animado = useCuentaAnimada(valor, 800);
  return (
    <div className={`rp-kpi ${destacado ? "destacado" : ""}`}>
      <span>{titulo}</span>
      <strong>{formato(animado)}</strong>
      {pie && <small>{pie}</small>}
    </div>
  );
}
