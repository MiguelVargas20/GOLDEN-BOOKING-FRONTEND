/** Los roles del sistema, del que más puede al que menos. */
export const ROLES = {
  ROL_ADMIN: { id: "admin", nombre: "Administrador", detalle: "Control total: precios, instalaciones, usuarios y reportes." },
  ROL_RECEPCION: { id: "recepcion", nombre: "Recepcionista", detalle: "Atiende el día a día: reservas, consumos, calendario y mensajes. No ve ingresos ni cambia la configuración." },
  ROL_CLIENTE: { id: "cliente", nombre: "Cliente", detalle: "Reserva para sí y consulta sus reservas y consumos." },
};

/** Rol principal de una cuenta (si tuviera varios, el que más puede). */
export const rolPrincipal = (roles = []) =>
  Object.keys(ROLES).find((r) => roles?.includes(r)) || "ROL_CLIENTE";

export const nombreRol = (roles) => ROLES[rolPrincipal(roles)].nombre;
