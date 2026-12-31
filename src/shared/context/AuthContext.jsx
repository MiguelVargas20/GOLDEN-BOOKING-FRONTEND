import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Swal from "../utils/alertas";
import { cerrarSesion, entrarDemo, loginUsuario, registrarUsuario } from "../../modules/auth/api/authService";
import { EVENTO_SESION_INVALIDA } from "../api/apiUtils";
import {
    borrarToken, CLAVE_MARCA, desmarcarSesion, getToken, guardarToken, haySesionMarcada, marcarSesion,
    renovarSesion, SesionTerminada,
} from "../api/sesion";
import { ROLES, rolPrincipal } from "../utils/roles";

const AuthContext = createContext();

const REINTENTO = 4000; // ms entre intentos de recuperar la sesión si el servidor no responde

const datosUsuario = ({ id, usuario, nombreCompleto, roles, documento, demo }) => ({
    id, usuario, nombreCompleto, roles, documento, demo: demo === true,
});

/**
 * Sesión del usuario. Ni el token ni sus datos se guardan en el navegador (ver
 * shared/api/sesion.js): al recargar la página se recuperan con la cookie de la sesión.
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // true mientras se recupera la sesión al abrir la página (RutaProteccion espera)
    const [recuperando, setRecuperando] = useState(haySesionMarcada);
    // A dónde lleva RutaProteccion al quedarse sin sesión
    const [rutaAlSalir, setRutaAlSalir] = useState("/login");

    const olvidarSesion = useCallback((destino = "/login") => {
        borrarToken();
        desmarcarSesion();
        setRutaAlSalir(destino);
        setUser(null);
        setRecuperando(false);
    }, []);

    // ── Recuperar la sesión al abrir o recargar la página ────
    useEffect(() => {
        if (!haySesionMarcada()) {
            desmarcarSesion(); // borra lo que guardaban las versiones anteriores
            return undefined;
        }
        let activo = true;
        let reintento;
        const recuperar = async () => {
            try {
                const datos = await renovarSesion();
                if (!activo) return;
                setUser(datosUsuario(datos));
                setRecuperando(false);
            } catch (error) {
                if (!activo) return;
                if (error instanceof SesionTerminada) olvidarSesion();
                // Sin conexión o servidor despertando: la sesión puede seguir viva
                else reintento = setTimeout(recuperar, REINTENTO);
            }
        };
        recuperar();
        return () => { activo = false; clearTimeout(reintento); };
    }, [olvidarSesion]);

    // ── Cambios hechos en otra pestaña ───────────────────────
    useEffect(() => {
        const alCambiar = ({ key, newValue }) => {
            if (key !== CLAVE_MARCA || !getToken()) return;
            if (newValue === null) olvidarSesion();   // se cerró la sesión
            else window.location.reload();            // se entró de nuevo, quizá con otra cuenta
        };
        window.addEventListener("storage", alCambiar);
        return () => window.removeEventListener("storage", alCambiar);
    }, [olvidarSesion]);

    const abrirSesion = (respuesta) => {
        guardarToken(respuesta.token);
        marcarSesion();
        setRutaAlSalir("/login");
        setUser(datosUsuario(respuesta));
        setRecuperando(false);
        return respuesta;
    };

    const login = async (data, recordarme = false) => abrirSesion(await loginUsuario(data, recordarme));

    /** Cuenta de demostración: nunca se "recuerda", dura lo que el navegador abierto. */
    const loginDemo = async () => abrirSesion(await entrarDemo());

    const logout = async (destino = "/login") => {
        try {
            await cerrarSesion(getToken());
        } catch {
            console.warn("El logout en el servidor falló, procediendo con limpieza local.");
        } finally {
            olvidarSesion(destino);
        }
    };

    // ── Sesión invalidada por el backend ─────────────────────
    // apiFetch (apiUtils.js) dispara este evento cuando la cuenta fue desactivada o
    // eliminada, o la sesión ya no es válida. Se avisa al usuario y se cierra la sesión;
    // RutaProteccion lo lleva al login. Antes el usuario se quedaba en la app viendo
    // errores en cada pantalla sin entender por qué.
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
    const isAuthenticated = () => user !== null;

    return (
        <AuthContext.Provider value={{
            user,
            recuperando,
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