// ═══════════════════════════════════════════════════════════
// El token de acceso vive SOLO en memoria: un script malicioso no lo encuentra
// en localStorage, y desaparece al cerrar la pestaña. Dura 15 minutos; se
// cambia por otro con la cookie de la sesión (httpOnly: JavaScript no la ve).
// ═══════════════════════════════════════════════════════════
import { AUTH_URL } from "./urls";

let token = null;
let venceEn = 0;
let renovacion = null;
let version = 0; // cambia al entrar, renovar o salir

// Marca (sin datos) de que en este navegador se inició sesión: evita preguntarle al
// backend en cada visita, y avisa a las demás pestañas cuando se entra o se sale.
export const CLAVE_MARCA = "gb-sesion";

// El backend la exige para usar la cookie. Otro sitio web no puede agregarla (CSRF).
export const CABECERA_CSRF = { "X-Golden-Booking": "1" };

/** La sesión terminó de verdad (no es un fallo de red): hay que iniciar sesión de nuevo. */
export class SesionTerminada extends Error {}

export const getToken = () => token;

export const guardarToken = (nuevo) => {
  token = nuevo;
  version++;
  try {
    const { exp, iat } = JSON.parse(atob(nuevo.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    // Se cuenta desde ahora y no con la hora de "exp": el reloj del equipo puede estar mal
    venceEn = Date.now() + (exp - iat) * 1000;
  } catch {
    venceEn = Infinity; // no se pudo leer: el backend dirá cuándo venció
  }
};

export const borrarToken = () => {
  token = null;
  venceEn = 0;
  version++;
};

/** Falta menos de un minuto para que venza (o ya venció). */
export const tokenPorVencer = () => token !== null && Date.now() > venceEn - 60_000;

export const haySesionMarcada = () => localStorage.getItem(CLAVE_MARCA) !== null;
export const marcarSesion = () => localStorage.setItem(CLAVE_MARCA, String(Date.now()));
export const desmarcarSesion = () => {
  localStorage.removeItem(CLAVE_MARCA);
  // Versiones anteriores guardaban aquí el token y los datos del usuario
  for (const almacen of [localStorage, sessionStorage]) {
    almacen.removeItem("token");
    almacen.removeItem("user");
  }
};

const pedirTokenNuevo = async () => {
  const res = await fetch(`${AUTH_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: CABECERA_CSRF,
  });
  if (res.ok) return res.json();
  if ([401, 403, 404].includes(res.status)) throw new SesionTerminada();
  throw new Error(`No se pudo renovar la sesión (HTTP ${res.status})`);
};

/**
 * Cambia la cookie de la sesión por un token nuevo.
 * Si varias peticiones lo piden a la vez se hace una sola vez, y entre pestañas van por
 * turnos: cada renovación cambia la cookie, y usar la anterior parecería un robo.
 * @returns {Promise<Object>} Los datos del usuario, iguales a los del login.
 * @throws {SesionTerminada} Si hay que iniciar sesión de nuevo.
 */
export const renovarSesion = () => {
  const alEmpezar = version;
  renovacion ??= (navigator.locks ? navigator.locks.request("gb-renovar", pedirTokenNuevo) : pedirTokenNuevo())
    .then((datos) => {
      // Si mientras tanto se cerró la sesión o se entró con otra cuenta, este token no se usa
      if (version !== alEmpezar) throw new Error("La sesión cambió mientras se renovaba");
      guardarToken(datos.token);
      return datos;
    })
    .finally(() => { renovacion = null; });
  return renovacion;
};
