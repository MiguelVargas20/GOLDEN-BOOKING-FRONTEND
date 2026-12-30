// 1. LIBRERÍAS Y ESTILOS GLOBALES
import { Suspense, useEffect } from 'react';
import { BrowserRouter, createRoutesFromElements, Route, Navigate, useParams, useRoutes } from 'react-router-dom';

// 2. CONTEXTOS Y COMPONENTES DE CONTROL
import { ThemeProvider } from './shared/context/ThemeContext';
import Layout from './shared/layout/Layout.jsx';
import RutaProtegida from './shared/components/RutaProteccion.jsx';
import CambioDeRuta from './shared/layout/CambioDeRuta.jsx';
import LoadingSpinner from './shared/components/LoadingSpinner.jsx';
import { useAuth } from './shared/context/AuthContext.jsx';
import { useRutaVisible } from './shared/layout/useRutaVisible.js';
import { perezosa, precargar } from './shared/utils/perezosa.js';
import { cargarAlertas } from "./shared/utils/alertas";

// 3. VISTAS / PÁGINAS DEL SISTEMA
// Se descargan aparte: la primera carga trae solo el login y lo común. Las demás
// se van bajando cuando el navegador está libre (ver PRECARGA) o al abrirlas.

// Módulo: Autenticación (Públicas)
import Login from './modules/auth/pages/Login.jsx';
const Register = perezosa(() => import('./modules/auth/pages/Register.jsx'));
const Forgot = perezosa(() => import('./modules/auth/pages/Forgot.jsx'));

// Módulo: General / Dashboard (Privadas)
const Inicio = perezosa(() => import('./modules/home/pages/Inicio.jsx'));
const Contactos = perezosa(() => import('./modules/mensajes/pages/Contactos.jsx'));

// Módulo: Reservas Deportivas (Clientes / Admin)
const ReservasD = perezosa(() => import('./modules/reservasDeportivas/pages/ReservasD.jsx'));
const ReservasDCatalogo = perezosa(() => import('./modules/reservasDeportivas/pages/ReservasDCatalogo.jsx'));
const ReservarEspacioD = perezosa(() => import('./modules/reservasDeportivas/pages/ReservarEspacioD.jsx'));
const ReservasDSolicitadas = perezosa(() => import('./modules/reservasDeportivas/pages/ReservasDSolicitadas.jsx'));
const GestionarReservas = perezosa(() => import('./modules/reservasDeportivas/pages/GestionarReservas.jsx'));
const GestionEspacios = perezosa(() => import('./modules/reservasDeportivas/pages/GestionEspacios.jsx'));

// Módulo: Habitaciones (catálogo y detalle para todos; gestión, creación y tipos para ADMIN)
const CatalogoHabitaciones = perezosa(() => import('./modules/habitaciones/pages/CatalogoHabitaciones.jsx'));
const DetalleHabitacion = perezosa(() => import('./modules/habitaciones/pages/DetalleHabitacion.jsx'));
const GestionHabitaciones = perezosa(() => import('./modules/habitaciones/pages/GestionHabitaciones.jsx'));
const CrearHabitacion = perezosa(() => import('./modules/habitaciones/pages/CrearHabitacion.jsx'));
const TiposHabitacion = perezosa(() => import('./modules/habitaciones/pages/TiposHabitacion.jsx'));

// Módulo: Reservas Hoteleras (solo reservas: las del cliente y la gestión del ADMIN)
const MisReservasHotel = perezosa(() => import('./modules/reservasHoteleras/pages/MisReservasHotel.jsx'));
const GestionarReservasHotel = perezosa(() => import('./modules/reservasHoteleras/pages/GestionarReservasHotel.jsx'));

// Módulo: Recepción (ADMIN reserva a nombre de un cliente)
const NuevaReservaCliente = perezosa(() => import('./modules/recepcion/pages/NuevaReservaCliente.jsx'));


// Módulo: Gestión de Usuarios (Exclusivo ADMIN)
const UsuariosH = perezosa(() => import('./modules/usuarios/pages/UsuariosH.jsx'));
const UsuariosE = perezosa(() => import('./modules/usuarios/pages/UsuariosE.jsx'));
const UsuariosC = perezosa(() => import('./modules/usuarios/pages/UsuariosC.jsx'));
const MiPerfil = perezosa(() => import('./modules/usuarios/pages/MiPerfil.jsx'));

// Módulo: Calendario de ocupación y reportes (Exclusivo ADMIN)
const CalendarioOcupacion = perezosa(() => import('./modules/calendario/pages/CalendarioOcupacion.jsx'));
const Reportes = perezosa(() => import('./modules/reportes/pages/Reportes.jsx'));

// Módulo: Consumos (cargos a la reserva o a la cuenta de socio), eventos y socios
const GestionCargos = perezosa(() => import('./modules/cargos/pages/GestionCargos.jsx'));
const MiCuenta = perezosa(() => import('./modules/cargos/pages/MiCuenta.jsx'));
const EventosCliente = perezosa(() => import('./modules/eventos/pages/EventosCliente.jsx'));
const GestionEventos = perezosa(() => import('./modules/eventos/pages/GestionEventos.jsx'));
const PanelSocios = perezosa(() => import('./modules/membresias/pages/PanelSocios.jsx'));

// Módulo: Mensajes (admin y recepción)
const AdminMensajes = perezosa(() => import('./modules/mensajes/pages/AdminMensajes.jsx'));

// Módulo: Mensajes (Usuario normal — ve sus propios mensajes y respuestas del admin)
const MisMensajes = perezosa(() => import('./modules/mensajes/pages/MisMensajes.jsx'));

// Módulo: Verificación de cuenta (Público)
const VerificarCuenta = perezosa(() => import('./modules/auth/pages/VerificarCuenta.jsx'));

// Módulo: Restablecimiento de contraseña (Público)
const RestablecerPassword = perezosa(() => import('./modules/auth/pages/RestablecerPassword.jsx'));

const NoEncontrada = perezosa(() => import('./modules/home/pages/NoEncontrada.jsx'));

/** /detalle/:id (ruta anterior) → /habitaciones/:id */
function RedireccionDetalleHabitacion() {
    const { id } = useParams();
    return <Navigate to={`/habitaciones/${id}`} replace />;
}

// Lo que cada quien va a abrir a continuación, en orden
const PRECARGA = {
    publica: [Inicio, Register, Forgot],
    cliente: [Inicio, ReservasD, ReservasDCatalogo, CatalogoHabitaciones, DetalleHabitacion, ReservarEspacioD, EventosCliente,
        ReservasDSolicitadas, MisReservasHotel, MiCuenta, Contactos, MiPerfil, MisMensajes],
    recepcion: [Inicio, GestionarReservas, GestionarReservasHotel, NuevaReservaCliente, CalendarioOcupacion, GestionCargos,
        AdminMensajes, EventosCliente, MiPerfil],
    admin: [Inicio, ReservasD, GestionarReservas, GestionarReservasHotel, CalendarioOcupacion, Reportes, NuevaReservaCliente,
        GestionEspacios, GestionHabitaciones, TiposHabitacion, CrearHabitacion, UsuariosH, UsuariosC, UsuariosE,
        AdminMensajes, GestionCargos, GestionEventos, PanelSocios, MiPerfil],
};

// Quién entra a cada ruta (el backend valida lo mismo)
const ADMIN = ["admin"];
const PERSONAL = ["admin", "recepcion"];
const RESERVAN = ["admin", "cliente"]; // reservas propias: recepción solo reserva a nombre de clientes

const RUTAS = createRoutesFromElements(
                <>
                    
                    {/* =========================================================
                        RUTAS PÚBLICAS (Accesibles sin iniciar sesión)
                        ========================================================= */}
                    {/* Redirección inicial: Envía la raíz al login directamente */}
                    <Route path="/" element={<Navigate to="/login" />} />
                    
                    {/* Pantalla de inicio de sesión estándar */}
                    <Route path="/login" element={<Login />} />
                    
                    {/* Formulario de auto-registro para nuevos clientes */}
                    <Route path="/register" element={<Register />} />
                    
                    {/* Formulario de recuperación de contraseñas olvidadas */}
                    <Route path="/forgot" element={<Forgot />} />

                    <Route path="/verificar-cuenta" element={<VerificarCuenta />} />

                    <Route path="/restablecer-password" element={<RestablecerPassword />} />

                    {/* =========================================================
                        RUTAS PROTEGIDAS GLOBALMENTE (Requieren sesión activa)
                        Todas heredan el Layout maestro (Navbar, Contenido dinámico, Footer)
                        ========================================================= */}
                    <Route path="/" element={<RutaProtegida><Layout /></RutaProtegida>}>

                        {/* Vista de Inicio del Sistema */}
                        {/* Admin y recepción: panel de control (dashboard). Cliente: portada con los servicios. */}
                        <Route path="/home" element={<Inicio />} />

                        {/* Sección informativa / Formulario de contacto directo */}
                        <Route path="/contactos" element={<Contactos />} />

                        {/* Vista de perfil del usuario en sesión (Datos personales, historial, etc.) */}
                        <Route path="/mi-perfil" element={<MiPerfil />} />

                        {/* Historial de mensajes que el usuario en sesión envió, con respuestas del admin */}
                        <Route path="/mis-mensajes" element={<RutaProtegida roles={RESERVAN}><MisMensajes /></RutaProtegida>} />

                        {/* Eventos publicados del club y consumos del cliente (lo cargado a sus reservas o cuenta de socio) */}
                        <Route path="/eventos" element={<EventosCliente />} />
                        <Route path="/mi-cuenta" element={<RutaProtegida roles={RESERVAN}><MiCuenta /></RutaProtegida>} />

                        {/* -----------------------------------------------------
                            SUB-SISTEMA: RESERVAS DEPORTIVAS (Pádel, Tenis, etc.)
                            ----------------------------------------------------- */}
                        <Route path="/reservas-deportivas" element={<ReservasD />}>
                            {/* Index: Catálogo o panel principal de opciones deportivas */}
                            <Route index element={<RutaProtegida roles={RESERVAN}><ReservasDCatalogo /></RutaProtegida>} />
                            
                            {/* Historial o listado de reservas del usuario en sesión */}
                            <Route path="mis-reservas" element={<RutaProtegida roles={RESERVAN}><ReservasDSolicitadas /></RutaProtegida>} />
                            
                            {/* Formulario o grilla horaria para agendar una nueva cancha */}
                            <Route path="reservar-espacio" element={<RutaProtegida roles={RESERVAN}><ReservarEspacioD /></RutaProtegida>} />
                            
                            {/* Panel administrativo para aprobar, cancelar o ver todas las canchas */}
                            {/* FIX hallazgo #14: esta ruta y las 2 siguientes (crear/editar) no tenían
                                restricción de rol, a diferencia de /usuarios, /mensajes, /crear-habitacion
                                y /gestionar-habitaciones que sí lo llevan. Cualquier CLIENTE autenticado
                                que tecleara la URL directamente veía el panel de gestión deportiva. */}
                            <Route path="gestionar" element={
                                <RutaProtegida roles={PERSONAL}><GestionarReservas /></RutaProtegida>
                            } />

                            {/* Administración de espacios deportivos (crear, editar, imagen, estado) */}
                            <Route path="espacios" element={
                                <RutaProtegida roles={ADMIN}><GestionEspacios /></RutaProtegida>
                            } />

                            {/* Se quitaron las rutas "crear" y "editar": eran formularios de
                                maqueta sin ninguna lógica (no guardaban nada) y ninguna pantalla
                                navegaba hacia ellos. */}
                        </Route>

                        {/* -----------------------------------------------------
                            HABITACIONES — todo lo de las habitaciones
                            ----------------------------------------------------- */}
                        {/* Catálogo: ver disponibilidad y reservar (clientes y admin) */}
                        <Route path="/habitaciones" element={<RutaProtegida roles={RESERVAN}><CatalogoHabitaciones /></RutaProtegida>} />
                        {/* Solo ADMIN: administrar, crear y tipos de habitación */}
                        <Route path="/habitaciones/gestionar" element={
                            <RutaProtegida roles={ADMIN}><GestionHabitaciones /></RutaProtegida>
                        } />
                        <Route path="/habitaciones/crear" element={
                            <RutaProtegida roles={ADMIN}><CrearHabitacion /></RutaProtegida>
                        } />
                        <Route path="/habitaciones/tipos" element={
                            <RutaProtegida roles={ADMIN}><TiposHabitacion /></RutaProtegida>
                        } />
                        {/* Detalle de una habitación (las rutas fijas de arriba tienen prioridad) */}
                        <Route path="/habitaciones/:id" element={<RutaProtegida roles={RESERVAN}><DetalleHabitacion /></RutaProtegida>} />

                        {/* -----------------------------------------------------
                            RESERVAS HOTELERAS — solo las reservas
                            ----------------------------------------------------- */}
                        <Route path="/reservas-hoteleras/mis-reservas" element={<RutaProtegida roles={RESERVAN}><MisReservasHotel /></RutaProtegida>} />
                        {/* Gestión de reservas hoteleras: aprobar / cancelar con motivo */}
                        <Route path="/reservas-hoteleras/gestionar" element={
                            <RutaProtegida roles={PERSONAL}><GestionarReservasHotel /></RutaProtegida>
                        } />

                        {/* Rutas anteriores: redirigen a las nuevas para no romper enlaces guardados */}
                        <Route path="/reservas-hospedaje" element={<Navigate to="/habitaciones" replace />} />
                        <Route path="/tipo-habitacion" element={<Navigate to="/habitaciones/tipos" replace />} />
                        <Route path="/crear-habitacion" element={<Navigate to="/habitaciones/crear" replace />} />
                        <Route path="/gestionar-habitaciones" element={<Navigate to="/habitaciones/gestionar" replace />} />
                        <Route path="/mis-reservas-hotel" element={<Navigate to="/reservas-hoteleras/mis-reservas" replace />} />
                        <Route path="/detalle/:id" element={<RedireccionDetalleHabitacion />} />

                        {/* Recepción: registrar una reserva (deportiva u hotelera) a nombre de un cliente */}
                        <Route path="/recepcion/nueva-reserva" element={
                            <RutaProtegida roles={PERSONAL}><NuevaReservaCliente /></RutaProtegida>
                        } />

                        {/* =========================================================
                            RUTAS PROTEGIDAS CON PRIVILEGIOS DE ADMINISTRADOR
                            (roles={ADMIN}) y del personal, con recepción (roles={PERSONAL})
                            ========================================================= */}
                        
                        {/* --- PANEL DE CONTROL (indicadores del día, pendientes, habitaciones) --- */}
                        {/* El dashboard ahora es el Inicio del admin; la ruta vieja redirige */}
                        <Route path="/dashboard" element={<Navigate to="/home" replace />} />

                        {/* --- MÓDULO CONTROL DE USUARIOS --- */}
                        {/* Tabla principal de control, visualización y auditoría de usuarios */}
                        <Route path="/usuarios" element={
                            <RutaProtegida roles={ADMIN}><UsuariosH /></RutaProtegida>
                        } />
                        
                        {/* Formulario de edición de perfiles o cambio de roles */}
                        <Route path="/usuarios-edit" element={
                            <RutaProtegida roles={ADMIN}><UsuariosE /></RutaProtegida>
                        } />
                        
                        {/* Formulario de alta para personal administrativo interno */}
                        <Route path="/usuarios-crear" element={
                            <RutaProtegida roles={ADMIN}><UsuariosC /></RutaProtegida>
                        } />

                        {/* --- MÓDULO CONTROL DE MENSAJES --- */}
                        <Route path="/mensajes" element={
                            <RutaProtegida roles={PERSONAL}><AdminMensajes /></RutaProtegida>
                        } />

                        {/* Calendario semanal de ocupación y reportes exportables (Excel / PDF) */}
                        <Route path="/calendario" element={
                            <RutaProtegida roles={PERSONAL}><CalendarioOcupacion /></RutaProtegida>
                        } />
                        <Route path="/reportes" element={
                            <RutaProtegida roles={ADMIN}><Reportes /></RutaProtegida>
                        } />

                        {/* Consumos y cuentas, eventos del club y programa de socios */}
                        <Route path="/cargos" element={
                            <RutaProtegida roles={PERSONAL}><GestionCargos /></RutaProtegida>
                        } />
                        <Route path="/eventos/gestionar" element={
                            <RutaProtegida roles={ADMIN}><GestionEventos /></RutaProtegida>
                        } />
                        <Route path="/socios" element={
                            <RutaProtegida roles={ADMIN}><PanelSocios /></RutaProtegida>
                        } />

                    </Route>

                    {/* Cualquier otra dirección */}
                    <Route path="*" element={<NoEncontrada />} />
                </>
);

/**
 * Componente Principal de la Aplicación (App)
 * Configura el proveedor de tema, el enrutador y las pantallas. Las rutas están arriba, en RUTAS.
 */
export default function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <Pantallas />
            </BrowserRouter>
        </ThemeProvider>
    );
}

function Pantallas() {
    const { user, rol } = useAuth();
    const visible = useRutaVisible(RUTAS);
    const pantalla = useRoutes(RUTAS, visible);
    const quien = user ? rol : 'publica';

    useEffect(() => precargar([{ cargar: cargarAlertas }, ...PRECARGA[quien]]), [quien]);

    return (
        <>
            <CambioDeRuta pathname={visible.pathname} />
            <Suspense fallback={<LoadingSpinner />}>{pantalla}</Suspense>
        </>
    );
}
