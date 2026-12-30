/**
 * Título de la pestaña según la ruta. Se revisan en orden: las rutas fijas
 * van antes que las que llevan un parámetro.
 */
const TITULOS = [
  [/^\/login$/, "Iniciar sesión"],
  [/^\/register$/, "Crear cuenta"],
  [/^\/forgot$/, "Recuperar contraseña"],
  [/^\/restablecer-password$/, "Nueva contraseña"],
  [/^\/verificar-cuenta$/, "Verificar cuenta"],
  [/^\/home$/, "Inicio"],
  [/^\/contactos$/, "Contáctanos"],
  [/^\/mi-perfil$/, "Mi perfil"],
  [/^\/mis-mensajes$/, "Mis mensajes"],
  [/^\/mi-cuenta$/, "Mi cuenta"],
  [/^\/eventos(\/gestionar)?$/, "Eventos del club"],
  [/^\/reservas-deportivas$/, "Espacios deportivos"],
  [/^\/reservas-deportivas\/mis-reservas$/, "Mis reservas deportivas"],
  [/^\/reservas-deportivas\/reservar-espacio$/, "Reservar espacio"],
  [/^\/reservas-deportivas\/gestionar$/, "Reservas deportivas"],
  [/^\/reservas-deportivas\/espacios$/, "Administrar espacios"],
  [/^\/reservas-hoteleras\/mis-reservas$/, "Mis reservas hoteleras"],
  [/^\/reservas-hoteleras\/gestionar$/, "Reservas hoteleras"],
  [/^\/habitaciones$/, "Habitaciones"],
  [/^\/habitaciones\/gestionar$/, "Gestionar habitaciones"],
  [/^\/habitaciones\/crear$/, "Crear habitación"],
  [/^\/habitaciones\/tipos$/, "Tipos de habitación"],
  [/^\/habitaciones\/[^/]+$/, "Detalle de habitación"],
  [/^\/recepcion\/nueva-reserva$/, "Reservar para un cliente"],
  [/^\/usuarios$/, "Usuarios"],
  [/^\/usuarios-edit$/, "Editar usuario"],
  [/^\/usuarios-crear$/, "Crear usuario"],
  [/^\/mensajes$/, "Mensajes"],
  [/^\/calendario$/, "Calendario de ocupación"],
  [/^\/reportes$/, "Reportes"],
  [/^\/cargos$/, "Consumos y cuentas"],
  [/^\/socios$/, "Miembros y socios"],
];

export const tituloDeRuta = (ruta) => {
  const limpia = ruta.length > 1 ? ruta.replace(/\/+$/, "") : ruta;
  const encontrado = TITULOS.find(([patron]) => patron.test(limpia));
  return encontrado ? `${encontrado[1]} · Golden Booking` : "Golden Booking";
};
