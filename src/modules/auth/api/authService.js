import { API_URL, extraerMensajeError } from "../../../shared/api/apiUtils";

const BASE_URL = API_URL;

/**
 * Autentica a un usuario en el sistema.
 * @param {Object} data - Datos de credenciales ({ username, password }).
 * @returns {Promise<Object>} Respuesta JSON con el token y datos básicos del usuario si es exitoso.
 * @throws {Object} Error formateado con un mensaje amigable para el usuario.
 */
export async function loginUsuario(data) {
    try {
      // Realiza la solicitud de inicio de sesión al backend
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username: data.username,
                password: data.password,
            }),
        });

        // Validación de respuesta HTTP (sin leer el body todavía)
        if (!res.ok) {
            // El backend ya responde 401 con "Usuario o contraseña incorrectos."
            // (antes era un 400 con el texto técnico "Bad credentials" que había
            // que detectar aquí), 403 si la cuenta no está verificada y 429 si
            // hay demasiados intentos. Su mensaje se muestra tal cual.
            throw { message: await extraerMensajeError(res, "Error al iniciar sesión") };
        }

        return await res.json();

    // Manejo de errores de conexión o inesperados
    } catch (error) {
        // Si el error ya fue formateado y lanzado en el bloque 'if', lo redirige directamente
        if (error.message) throw error;
        throw { message: "Error de conexión con el servidor" };
    }
}

/**
 * Entra a la cuenta de demostración (cliente, compartida y limitada), sin contraseña.
 * @returns {Promise<Object>} La misma respuesta del login, con demo: true.
 * @throws {Object} Error formateado con un mensaje amigable para el usuario.
 */
export async function entrarDemo() {
    let res;
    try {
        res = await fetch(`${BASE_URL}/auth/demo`, { method: "POST", credentials: "include" });
    } catch {
        throw { message: "Error de conexión con el servidor" };
    }
    if (!res.ok) {
        throw { message: await extraerMensajeError(res, "La demo no está disponible en este momento") };
    }
    return await res.json();
}

/**
 * Registra un nuevo usuario tipo cliente en la base de datos del sistema.
 * @param {Object} data - Formulario con la información del nuevo usuario.
 * @returns {Promise<Object>} Objeto del usuario creado.
 * @throws {Object} Detalle de los errores encontrados durante la validación del registro.
 */
export async function registrarUsuario(data) {
    try {

      // Realiza la solicitud de registro al backend
        const res = await fetch(`${BASE_URL}/api/usuarios/registro`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombre: data.nombre.trim(),
                apellido: data.apellido.trim(),
                documento: {
                    tipo: data.tipoDoc,
                    numeroD: data.numeroDoc.trim(),
                },
                fechaNacimiento: data.fechaNacimiento, // "YYYY-MM-DD" (LocalDate)
                telefono: data.telefono.trim(),
                direccion: {
                    cll: data.calle?.trim() || null,
                    crr: data.carrera?.trim() || null,
                    cd: data.ciudad.trim(),
                    ps: data.pais.trim(),
                },
                // Credenciales. El estado (ACTIVO) y el rol (CLIENTE) los fija el backend.
                email: data.email.trim(),
                username: data.username.trim(),
                password: data.password,
            }),
        });

        // Validación de respuesta HTTP (sin leer el body todavía)
        if (!res.ok) {
            const mensaje = await extraerMensajeError(res, "Error al registrar");
            throw { message: mensaje };
        }

        return await res.json();

    } catch (error) {
        if (error.message) throw error;
        throw { message: "Error de conexión con el servidor" };
    }
}

/**
 * Solicita el envío de un correo con un enlace para restablecer la contraseña,
 * cuando el usuario no recuerda su contraseña actual (a diferencia de
 * recuperarPassword, que sí la requiere).
 * @param {string} correo - Correo del usuario que solicita la recuperación.
 * @returns {Promise<Object>} Mensaje de confirmación (genérico por seguridad,
 * no revela si el correo existe o no en el sistema).
 * @throws {Object} Error de conexión con el servidor.
 */
export async function solicitarRecuperacion(correo) {
    try {
        const res = await fetch(`${BASE_URL}/auth/solicitar-recuperacion`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ correo }),
        });

        if (!res.ok) {
            throw { message: await extraerMensajeError(res, "Error al solicitar la recuperación") };
        }

        return await res.json();

    } catch (error) {
        if (error.message) throw error;
        throw { message: "Error de conexión con el servidor" };
    }
}

/**
 * Restablece la contraseña usando el token recibido por correo.
 * @param {Object} data - Objeto con ({ token, nuevaPassword }).
 * @returns {Promise<Object>} Confirmación del cambio exitoso.
 * @throws {Object} Error si el token es inválido, expiró, o la contraseña no es válida.
 */
export async function restablecerPassword(data) {
    try {
        const res = await fetch(`${BASE_URL}/auth/restablecer-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                token: data.token,
                nuevaPassword: data.nuevaPassword,
            }),
        });

        if (!res.ok) {
            throw { message: await extraerMensajeError(res, "Error al restablecer la contraseña") };
        }

        return await res.json();

    } catch (error) {
        if (error.message) throw error;
        throw { message: "Error de conexión con el servidor" };
    }
}
/**
 * Pide un access token (JWT) nuevo usando el refresh token guardado
 * en la cookie httpOnly — el navegador la envía solo, nunca la tocamos
 * desde JS. Se usa cuando el JWT actual expiró.
 * @returns {Promise<Object>} Respuesta con el nuevo "token".
 * @throws {Object} Si el refresh token no existe o ya expiró (hay que loguear de nuevo).
 */
export async function refrescarToken() {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
    });

    if (!res.ok) {
        throw { message: await extraerMensajeError(res, "No se pudo renovar la sesión") };
    }

    return await res.json();
}