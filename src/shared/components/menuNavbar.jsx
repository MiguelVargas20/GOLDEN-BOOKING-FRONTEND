import {
  BsAward, BsCalendarCheck, BsCalendarEvent, BsClockHistory, BsGrid, BsPeople, BsPersonPlus, BsReceipt, BsSearch,
} from "react-icons/bs";
import { MdAddBox, MdCategory, MdKingBed, MdSportsTennis } from "react-icons/md";

/**
 * Qué opciones ve cada rol en la barra. Cada entrada es un enlace directo
 * ({ a }) o un menú ({ secciones }). `activo` dice en qué rutas se marca.
 *
 * El menú va por tareas: primero lo del día (reservas), después lo que se
 * administra (instalaciones y club) y al final las consultas.
 */
export function menuDe(rol, pendientes) {
  if (rol === "admin") return menuAdmin(pendientes);
  return rol === "recepcion" ? menuRecepcion(pendientes) : MENU_CLIENTE;
}

const gestionar = (a, contador) => ({ a, icono: <BsCalendarCheck />, texto: "Gestionar reservas", detalle: "Aprobar o cancelar solicitudes", contador });
const reservarPara = (tipo) => ({ a: `/recepcion/nueva-reserva?tipo=${tipo}`, icono: <BsPersonPlus />, texto: "Reservar para un cliente", detalle: "Registro en recepción" });

/** Recepción: solo el día a día, sin instalaciones, usuarios ni reportes. */
const menuRecepcion = (pendientes) => [
  { id: "inicio", texto: "Inicio", a: "/home", activo: /^\/(home|dashboard)$/ },
  {
    id: "reservas",
    texto: "Reservas",
    contador: pendientes.deporte + pendientes.hotel,
    activo: /^\/(reservas-hoteleras|reservas-deportivas|recepcion)\//,
    secciones: [
      { titulo: "Deportivas", opciones: [gestionar("/reservas-deportivas/gestionar", pendientes.deporte), reservarPara("deporte")] },
      { titulo: "Hoteleras", opciones: [gestionar("/reservas-hoteleras/gestionar", pendientes.hotel), reservarPara("hotel")] },
    ],
  },
  { id: "calendario", texto: "Calendario", a: "/calendario", activo: /^\/calendario$/ },
  { id: "consumos", texto: "Consumos", a: "/cargos", activo: /^\/cargos$/ },
  { id: "eventos", texto: "Eventos", a: "/eventos", activo: /^\/eventos$/ },
];

const menuAdmin = (pendientes) => [
  { id: "inicio", texto: "Inicio", a: "/home", activo: /^\/(home|dashboard)$/ },
  {
    id: "reservas",
    texto: "Reservas",
    contador: pendientes.deporte + pendientes.hotel,
    activo: /^\/(reservas-hoteleras|recepcion)\/|^\/reservas-deportivas\/(gestionar|mis-reservas)$/,
    secciones: [
      {
        titulo: "Deportivas",
        opciones: [
          gestionar("/reservas-deportivas/gestionar", pendientes.deporte),
          reservarPara("deporte"),
          { a: "/reservas-deportivas/mis-reservas", icono: <BsClockHistory />, texto: "Mis reservas", detalle: "Las que hiciste a tu nombre" },
        ],
      },
      {
        titulo: "Hoteleras",
        opciones: [
          gestionar("/reservas-hoteleras/gestionar", pendientes.hotel),
          reservarPara("hotel"),
          { a: "/reservas-hoteleras/mis-reservas", icono: <BsClockHistory />, texto: "Mis reservas", detalle: "Las que hiciste a tu nombre" },
        ],
      },
    ],
  },
  {
    id: "instalaciones",
    texto: "Instalaciones",
    activo: /^\/habitaciones|^\/reservas-deportivas(\/(espacios|reservar-espacio))?$/,
    secciones: [
      {
        titulo: "Espacios deportivos",
        opciones: [
          { a: "/reservas-deportivas", icono: <MdSportsTennis />, texto: "Explorar espacios", detalle: "Como los ve el cliente" },
          { a: "/reservas-deportivas/espacios", icono: <BsGrid />, texto: "Administrar espacios", detalle: "Tarifas, horarios, estado y fotos" },
        ],
      },
      {
        titulo: "Habitaciones",
        opciones: [
          { a: "/habitaciones", icono: <BsSearch />, texto: "Ver habitaciones", detalle: "Como las ve el cliente" },
          { a: "/habitaciones/gestionar", icono: <MdKingBed />, texto: "Gestionar habitaciones", detalle: "Precios, estados y fotos" },
          { a: "/habitaciones/crear", icono: <MdAddBox />, texto: "Crear habitación", detalle: "Agregar al catálogo" },
          { a: "/habitaciones/tipos", icono: <MdCategory />, texto: "Tipos de habitación", detalle: "Suite, doble, sencilla…" },
        ],
      },
    ],
  },
  {
    id: "club",
    texto: "Club",
    activo: /^\/(eventos|cargos|socios|usuarios)/,
    secciones: [
      {
        opciones: [
          { a: "/usuarios", icono: <BsPeople />, texto: "Usuarios", detalle: "Clientes, recepción y administradores" },
          { a: "/socios", icono: <BsAward />, texto: "Miembros y socios", detalle: "Categorías y beneficios" },
          { a: "/cargos", icono: <BsReceipt />, texto: "Consumos y cuentas", detalle: "Cargar a la reserva o al socio" },
          { a: "/eventos/gestionar", icono: <BsCalendarEvent />, texto: "Eventos", detalle: "Baile, recreación, festivales…" },
        ],
      },
    ],
  },
  { id: "calendario", texto: "Calendario", a: "/calendario", activo: /^\/calendario$/ },
  { id: "reportes", texto: "Reportes", a: "/reportes", activo: /^\/reportes$/ },
];

const MENU_CLIENTE = [
  { id: "inicio", texto: "Inicio", a: "/home", activo: /^\/home$/ },
  {
    id: "reservas",
    texto: "Reservas",
    activo: /^\/(reservas-deportivas|reservas-hoteleras|habitaciones)/,
    secciones: [
      {
        titulo: "Reservar",
        opciones: [
          { a: "/reservas-deportivas", icono: <MdSportsTennis />, texto: "Espacios deportivos", detalle: "Canchas y piscina por horas" },
          { a: "/habitaciones", icono: <MdKingBed />, texto: "Habitaciones", detalle: "Disponibilidad y precios" },
        ],
      },
      {
        titulo: "Mis reservas",
        opciones: [
          { a: "/reservas-deportivas/mis-reservas", icono: <BsClockHistory />, texto: "Deportivas", detalle: "Estado y cambios de fecha" },
          { a: "/reservas-hoteleras/mis-reservas", icono: <BsCalendarCheck />, texto: "Hoteleras", detalle: "Estado de tus estadías" },
        ],
      },
    ],
  },
  { id: "eventos", texto: "Eventos", a: "/eventos", activo: /^\/eventos$/ },
  { id: "cuenta", texto: "Mi cuenta", a: "/mi-cuenta", activo: /^\/mi-cuenta$/ },
  { id: "contacto", texto: "Contáctanos", a: "/contactos", activo: /^\/contactos$/ },
];
