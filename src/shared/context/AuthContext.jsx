import { createContext, useContext, useState, useRef, useEffect } from "react";
import Swal from "../utils/alertas";
import { entrarDemo, loginUsuario, registrarUsuario, refrescarToken } from "../../modules/auth/api/authService";
import { API_URL, EVENTO_SESION_INVALIDA } from "../api/apiUtils";
import { ROLES, rolPrincipal } from "../utils/roles";

const AuthContext = createContext();

// Evaluador interno (No se exporta para no romper Fast Refresh)
const tokenEsValido = (token) => {
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 > Date.now();
    } catch {
        return false;
    }
};

// ── Dónde vive la sesión ─────────────────────────────────────
// Si el usuario marcó "Recordarme": localStorage (sobrevive a cerrar el navegador).
// Si no la marcó: sessionStorage (se borra al cerrar la pestaña/navegador).
// Solo UNO de los dos tiene datos a la vez — nunca ambos.
const obtenerStorageActivo = () => {
    return localStorage.getItem("token") ? localStorage : sessionStorage;
};

const guardarSesion = (token, userData, recordarme) => {
    const storage = recordarme ? localStorage : sessionStorage;
    const otroStorage = recordarme ? sessionStorage : localStorage;
    otroStorage.removeItem("token");
    otroStorage.removeItem("user");
    storage.setItem("token", token);
    storage.setItem("user", JSON.stringify(userData));
};

const limpiarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
};

export const AuthProvider = ({ children }) => {
    const timersRef = useRef([]);
    const recordarmeRef = useRef(false);

    const limpiarTimers = () => {
        timersRef.current.forEach(clearTimeout);
        timersRef.current = [];
    };

    const programarAlertasExpiracion = (token) => {
        limpiarTimers();

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expMs = payload.exp * 1000;
            const ahora = Date.now();
            const tiempoRestante = expMs - ahora;

            if (tiempoRestante <= 0) return; 

            const tiempoAviso = tiempoRestante - 5 * 60 * 1000;
            if (tiempoAviso > 0) {
                const t1 = setTimeout(async () => {
                    try {
                        // Intento silencioso: si el refresh token (cookie httpOnly)
                        // sigue vigente, renovamos el JWT sin molestar al usuario.
                        const respuesta = await refrescarToken();
                        const storage = recordarmeRef.current ? localStorage : sessionStorage;
                        storage.setItem("token", respuesta.token);
                        setToken(respuesta.token);
                        programarAlertasExpiracion(respuesta.token);
                    } catch {
                        // El refresh token también expiró (o no existe) — ahí sí avisamos.
                        Swal.fire({
                            title: 'Sesión por expirar',
                            text: 'Tu sesión expira en 5 minutos. Guarda tu trabajo.',
                            icon: 'warning',
                            toast: true,
                            position: 'top-end',
                            showConfirmButton: true,
                            confirmButtonText: 'Entendido',
                            timer: 60000,
                            timerProgressBar: true,
                        });
                    }
                }, tiempoAviso);
                timersRef.current.push(t1);
            }

            const t2 = setTimeout(async () => {
                await Swal.fire({
                    title: 'Sesión expirada',
                    text: 'Tu sesión ha terminado. Por favor inicia sesión nuevamente.',
                    icon: 'info',
                    confirmButtonText: 'Ir al login',
                    allowOutsideClick: false, 
                });
                logout();
            }, tiempoRestante);
            timersRef.current.push(t2);

        } catch {
            console.warn("No se pudo programar la alerta de expiración.");
        }
    };

    const [token, setToken] = useState(() => {
        const storage = obtenerStorageActivo();
        const savedToken = storage.getItem("token");
        if (savedToken && !tokenEsValido(savedToken)) {
            limpiarSesion();
            return null;
        }
        if (savedToken) {
            recordarmeRef.current = storage === localStorage;
            setTimeout(() => programarAlertasExpiracion(savedToken), 0);
        }
        return savedToken || null;
    });

        const [user, setUser] = useState(() => {
        const storage = obtenerStorageActivo();
        const savedToken = storage.getItem("token");
        if (!tokenEsValido(savedToken)) return null;

        const savedUser = storage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // A dónde lleva RutaProteccion al quedarse sin sesión
    const [rutaAlSalir, setRutaAlSalir] = useState("/login");

    const login = async (data, recordarme = false) => abrirSesion(await loginUsuario(data), recordarme);

    /** Cuenta de demostración: nunca se "recuerda", dura lo que la pestaña. */
    const loginDemo = async () => abrirSesion(await entrarDemo(), false);

    /** Guarda la sesión con la respuesta del login y completa el documento desde el perfil. */
    const abrirSesion = async (response, recordarme) => {
        let numeroDocumento = null;
        let tipoDocumento = null;

        try {
            const perfilRes = await fetch(
                `${API_URL}/api/usuarios/perfil/${response.id}`,
                {
                    headers: { Authorization: `Bearer ${response.token}` }
                }
            );
            if (perfilRes.ok) {
                const perfil = await perfilRes.json(); 
                numeroDocumento = perfil.documento?.numeroD || null;
                tipoDocumento = perfil.documento?.tipo || null; // el backend manda "tipo" (antes se leía "tipoD" y siempre quedaba vacío)
            } else {
                console.warn("No se pudo obtener perfil al loguear. Status:", perfilRes.status);
            }
        } catch (e) {
            console.warn("No se pudo obtener el perfil completo:", e);
        }

        const userData = {
            id: response.id,
            usuario: response.usuario,
            nombreCompleto: response.nombreCompleto,
            roles: response.roles,
            demo: response.demo === true,
            documento: {
                tipo: tipoDocumento || "",
                numero: numeroDocumento || ""
            }
        };

        recordarmeRef.current = recordarme;
        guardarSesion(response.token, userData, recordarme);

        setRutaAlSalir("/login");
        setToken(response.token);
        setUser(userData);
        programarAlertasExpiracion(response.token);

        return response;
    };

        const logout = async (destino = "/login") => {
            limpiarTimers();
            try {
                // FIX: antes leía localStorage.getItem("token") a secas. Si el usuario
                // no marcó "Recordarme", la sesión vive en sessionStorage y esa lectura
                // siempre daba null — el "if" nunca entraba, nunca se llamaba a
                // /auth/logout, y ni el access token quedaba en la blacklist del
                // servidor ni la cookie httpOnly de refresh token se revocaba ahí.
                // El usuario veía la sesión "cerrada" en el navegador, pero el refresh
                // token seguía vivo en el backend. Usamos el token que ya tenemos en
                // el estado del contexto, que es correcto sin importar en qué storage
                // se guardó.
                const savedToken = token;

                if (savedToken) {
                    await fetch(`${API_URL}/auth/logout`, {
                        method: "POST",
                        credentials: "include",
                        headers: { Authorization: `Bearer ${savedToken}` }
                    });
                }
            } catch {
                console.warn("El logout en el servidor falló, procediendo con limpieza local.");
            } 
            finally {
                limpiarSesion();
                setRutaAlSalir(destino);
                setToken(null);
                setUser(null);
            }
        };

    // ── Sesión invalidada por el backend ─────────────────────
    // apiFetch (apiUtils.js) dispara este evento cuando el backend responde 401
    // porque la cuenta fue desactivada/eliminada por el admin o la sesión ya
    // no es válida. Se avisa al usuario y se cierra la sesión; RutaProteccion
    // lo lleva al login. Antes el usuario se quedaba en la app viendo errores
    // en cada pantalla sin entender por qué.
    const logoutRef = useRef(logout);
    logoutRef.current = logout;
    const avisandoRef = useRef(false); // evita varios avisos si fallan varias peticiones a la vez

    useEffect(() => {
        const manejarSesionInvalida = async (evento) => {
            if (avisandoRef.current) return;
            avisandoRef.current = true;
            await logoutRef.current();
            await Swal.fire({
                title: "Sesión finalizada",
                text: evento.detail?.mensaje || "Tu sesión ya no es válida. Inicia sesión de nuevo.",
                icon: "info",
                confirmButtonText: "Entendido",
            });
            avisandoRef.current = false;
        };
        window.addEventListener(EVENTO_SESION_INVALIDA, manejarSesionInvalida);
        return () => window.removeEventListener(EVENTO_SESION_INVALIDA, manejarSesionInvalida);
    }, []);

    const registro = async (data) => {
        return await registrarUsuario(data);
    };

    /** "admin", "recepcion" o "cliente" */
    const rol = ROLES[rolPrincipal(user?.roles)].id;
    const isAdmin = () => rol === "admin";
    /** Trabaja en el club: administrador o recepción. */
    const esPersonal = () => rol !== "cliente";
    const isAuthenticated = () => !!token && tokenEsValido(token);

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            loginDemo,
            rutaAlSalir,
            registro,
            logout,
            rol,
            isAdmin,
            esPersonal,
            isAuthenticated,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

// El hook vive junto a su contexto a propósito (patrón habitual); solo afecta
// al recargado en caliente de Vite en desarrollo, no a la app.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);