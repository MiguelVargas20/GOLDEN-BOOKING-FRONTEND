// ═══════════════════════════════════════════════════════════
// Utilidades compartidas por TODOS los archivos de api/.
// Antes esto estaba duplicado en cada archivo (ReservaHotelApi,
// HabitacionApi, ContactoApi...). Si el backend cambia el formato
// de error, ahora solo se corrige aquí.
// ═══════════════════════════════════════════════════════════

import { API_URL } from "./urls";
import { getToken, renovarSesion, SesionTerminada, tokenPorVencer } from "./sesion";

export { API_URL };

export const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// Solo el token, sin Content-Type: para subir archivos con FormData el
// navegador debe poner él mismo "multipart/form-data; boundary=...".
export const authHeaderToken = () => ({
  Authorization: `Bearer ${getToken()}`,
});

// ── Sesión invalidada por el backend ─────────────────────────
// El backend responde 401 con uno de estos códigos cuando el token ya no
// sirve: la cuenta fue desactivada/eliminada por el admin, la sesión expiró o
// el token no es válido. En esos casos no tiene sentido seguir en la app
// mostrando errores: AuthContext escucha este evento, avisa al usuario y
// cierra la sesión.
export const EVENTO_SESION_INVALIDA = "gb:sesion-invalida";
const CODIGOS_SESION_INVALIDA = ["CUENTA_INACTIVA", "SESION_EXPIRADA", "TOKEN_INVALIDO", "NO_AUTENTICADO"];

const avisarSesionInvalida = (codigo, mensaje) =>
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_INVALIDA, { detail: { codigo, mensaje } }));

/** Renueva el token. false si no se pudo; si la sesión terminó, además lo avisa. */
export const intentarRenovar = async () => {
  try {
    await renovarSesion();
    return true;
  } catch (error) {
    if (error instanceof SesionTerminada) {
      avisarSesionInvalida("SESION_EXPIRADA", "Tu sesión terminó. Inicia sesión de nuevo.");
    }
    return false;
  }
};

const codigoDeError = async (res) => {
  try {
    return await res.clone().json(); // sobre un clon: quien llama puede seguir leyendo la respuesta
  } catch {
    return {}; // cuerpo no JSON: quien llama maneja el error
  }
};

/**
 * fetch() para las llamadas autenticadas a la API. Igual que fetch, pero mantiene la
 * sesión: si el token está por vencer (o el backend dice que venció) lo renueva y sigue,
 * sin que el usuario lo note. Si la sesión ya no es válida dispara EVENTO_SESION_INVALIDA.
 */
export const apiFetch = async (url, opciones = {}) => {
  // El token se pone aquí, al enviar: el que trae "opciones" puede ser el anterior
  const enviar = () => fetch(url, {
    ...opciones,
    headers: { ...opciones.headers, ...(getToken() && { Authorization: `Bearer ${getToken()}` }) },
  });

  if (tokenPorVencer()) await intentarRenovar();
  let res = await enviar();
  if (res.status !== 401 || !getToken()) return res;

  let { codigo, error } = await codigoDeError(res);
  if (codigo === "SESION_EXPIRADA") {
    if (!(await intentarRenovar())) return res;
    res = await enviar();
    if (res.status !== 401) return res;
    ({ codigo, error } = await codigoDeError(res));
  }
  if (CODIGOS_SESION_INVALIDA.includes(codigo)) avisarSesionInvalida(codigo, error);
  return res;
};

// Extrae el mensaje real que manda el GlobalExceptionHandler del backend.
// El body siempre viene como { codigo, error: "mensaje para el usuario", ... }
// (en validaciones además trae { errores: { campo: "mensaje" } }).
export const extraerMensajeError = async (res, fallback) => {
  try {
    const data = await res.json();
    if (data?.error) return data.error;
    if (data?.errores) return Object.values(data.errores).join(" | ");
    if (data?.message) return data.message;
  } catch {
    // el body no era JSON (ej. 401 sin body, error de red, etc.)
  }
  return `${fallback} (HTTP ${res.status})`;
};