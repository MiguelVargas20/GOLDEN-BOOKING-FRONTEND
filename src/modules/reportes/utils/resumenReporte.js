// Resúmenes para los gráficos del reporte. Salen de las mismas filas de la
// tabla y con la misma regla del backend: solo las reservas confirmadas y
// finalizadas cuentan como ingreso, así las cifras siempre cuadran.
import { aFecha, aTextoFecha } from "../../../shared/utils/fechas";

const CUENTA_COMO_INGRESO = new Set(["CONFIRMADA", "FINALIZADA"]);

const DIA_MES = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short" });
const DIA_LARGO = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long" });
const MES = new Intl.DateTimeFormat("es-CO", { month: "short" });
const MES_LARGO = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric" });

const sumarDias = (fecha, n) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + n);
const menor = (a, b) => (a < b ? a : b);

/** Tamaño de cada columna según el rango: con un año por días no se leería nada. */
export const agrupacionDe = (desde, hasta) => {
  const dias = Math.round((aFecha(hasta) - aFecha(desde)) / 86400000) + 1;
  if (dias <= 31) return "día";
  return dias <= 120 ? "semana" : "mes";
};

/** Fin (incluido) del grupo que empieza en `inicio`: semanas de lunes a domingo, meses calendario. */
const finDeGrupo = (inicio, agrupacion) => {
  if (agrupacion === "día") return inicio;
  if (agrupacion === "semana") return sumarDias(inicio, (7 - inicio.getDay()) % 7);
  return new Date(inicio.getFullYear(), inicio.getMonth() + 1, 0);
};

/**
 * Ingresos por día, semana o mes, incluidos los periodos sin ingresos.
 * @returns {{agrupacion: string, puntos: {fecha, corta, larga, deporte, hotel}[]}}
 */
export function ingresosEnElTiempo({ desde, hasta, filas }) {
  const agrupacion = agrupacionDe(desde, hasta);
  const ultimo = aFecha(hasta);
  const puntos = [];

  for (let inicio = aFecha(desde); inicio <= ultimo;) {
    const fin = menor(finDeGrupo(inicio, agrupacion), ultimo);
    puntos.push({
      fecha: aTextoFecha(inicio),
      hasta: aTextoFecha(fin),
      corta: agrupacion === "mes" ? MES.format(inicio) : DIA_MES.format(inicio),
      larga: agrupacion === "día" ? DIA_LARGO.format(inicio)
        : agrupacion === "mes" ? MES_LARGO.format(inicio)
          : `${DIA_MES.format(inicio)} a ${DIA_MES.format(fin)}`,
      deporte: 0,
      hotel: 0,
    });
    inicio = sumarDias(fin, 1);
  }

  for (const f of filas) {
    if (!CUENTA_COMO_INGRESO.has(f.estado)) continue;
    const dia = f.inicio.slice(0, 10);
    const punto = puntos.find((p) => p.fecha <= dia && dia <= p.hasta);
    if (punto) punto[f.categoria === "HOTEL" ? "hotel" : "deporte"] += f.total ?? 0;
  }
  return { agrupacion, puntos };
}

/** Los espacios y habitaciones que más ingresos dejaron en el rango. */
export function lugaresConMasIngresos(filas, maximo = 5) {
  const porLugar = new Map();
  for (const f of filas) {
    if (!CUENTA_COMO_INGRESO.has(f.estado)) continue;
    const clave = `${f.categoria}-${f.lugar}`;
    const actual = porLugar.get(clave) ?? { clave, lugar: f.lugar, categoria: f.categoria, ingresos: 0, reservas: 0 };
    actual.ingresos += f.total ?? 0;
    actual.reservas += 1;
    porLugar.set(clave, actual);
  }
  return [...porLugar.values()].filter((l) => l.ingresos > 0).sort((a, b) => b.ingresos - a.ingresos).slice(0, maximo);
}
