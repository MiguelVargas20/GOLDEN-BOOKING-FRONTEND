import { ROUTES } from "../support/routes.js";
import { cargo, cuentaCliente, dashboard, historial, pagina, reservaDeporte, usuariosLista } from "../support/datos.js";

describe("Rol recepcionista", () => {
  const sinIngresos = () => {
    const d = dashboard();
    return { ...d, indicadores: { ...d.indicadores, ingresosMes: null, ingresosMesAnterior: null } };
  };

  beforeEach(() => {
    cy.simularApiBase("recepcion");
    cy.intercept("GET", "**/api/dashboard*", { body: sinIngresos() });
  });

  it("su inicio es el panel del día, sin ingresos ni reportes", () => {
    cy.visitarComo("recepcion", ROUTES.home);
    cy.contains("h1", "Panel de").should("be.visible");
    cy.contains("Pendientes por aprobar").should("be.visible");
    cy.contains("Check-ins hoy").should("be.visible");
    cy.contains("Ingresos del mes").should("not.exist");
    cy.contains("button", "Reportes").should("not.exist");
  });

  it("desde una habitación del panel reserva para un cliente", () => {
    const habitaciones = [{ id: "h1", numero: "101", tipo: "Suite", estadoHoy: "DISPONIBLE" }];
    cy.intercept("GET", "**/api/dashboard*", { body: { ...sinIngresos(), habitaciones } });
    cy.visitarComo("recepcion", ROUTES.home);
    cy.get("button[aria-label='Habitación 101, Disponible']").click();
    cy.get(".db-hab-detalle").contains("button", "Reservar para un cliente").click();
    cy.location("pathname").should("eq", ROUTES.recepcion);
  });

  it("el menú muestra solo el día a día", () => {
    cy.intercept("GET", "**/api/reservas/deporte/resumen", { body: { PENDIENTE: 2 } });
    cy.intercept("GET", "**/api/contacto/no-leidos/count", { body: { noLeidos: 3 } });
    cy.visitarComo("recepcion", ROUTES.home);
    cy.get("#menu-usuario").should("contain", "Recepcionista");
    cy.get("nav a[title='Mensajes']").should("contain", "3");
    cy.get("#basic-navbar-nav").should("contain", "Calendario").and("contain", "Consumos").and("contain", "Eventos");
    cy.get("#menu-club").should("not.exist");
    cy.get("#menu-instalaciones").should("not.exist");
    cy.get("#menu-reservas").should("contain", "2").click();
    cy.get(".dropdown-menu.show").should("contain", "Gestionar reservas").and("contain", "Reservar para un cliente")
      .and("not.contain", "Mis reservas");
  });

  it("no entra a las pantallas del administrador ni a las reservas propias", () => {
    [ROUTES.usuarios, ROUTES.usuariosCrear, ROUTES.reportes, ROUTES.socios, ROUTES.gestionarEventos, ROUTES.espacios,
      ROUTES.gestionarHabitaciones, ROUTES.reservasDeportivas, ROUTES.misReservasDeporte, ROUTES.miCuenta].forEach((ruta) => {
      cy.visitarComo("recepcion", ruta);
      cy.location("pathname").should("eq", ROUTES.home);
    });
  });

  it("aprueba una reserva", () => {
    cy.intercept("GET", "**/api/reservas/deporte?*", { body: pagina([reservaDeporte()]) });
    cy.intercept("PATCH", "**/api/reservas/deporte/rd1/confirmar", { body: reservaDeporte({ estado: "CONFIRMADA" }) }).as("confirmar");
    cy.visitarComo("recepcion", ROUTES.gestionarReservasD);
    cy.contains("button", "Espacios").should("not.exist");
    cy.contains("tr", "Laura Pérez").contains("button", "Aprobar").click();
    cy.confirmarDialogo("Sí, aprobar");
    cy.wait("@confirmar");
  });

  it("carga y cobra consumos, pero no los elimina", () => {
    cy.intercept("GET", "**/api/cargos/pendientes", { body: [] });
    cy.intercept("GET", "**/api/cargos/cuenta/52123456", { body: cuentaCliente([cargo()]) });
    cy.visitarComo("recepcion", ROUTES.consumos);
    cy.get("#cg-documento").type("52123456");
    cy.contains("button", "Buscar").click();
    cy.contains("button", "Cargar consumo").should("be.visible");
    cy.contains("button", "Pagado").should("be.visible");
    cy.get("button[aria-label^='Eliminar']").should("not.exist");
  });

  it("el historial distingue a recepción de la administración", () => {
    const deRecepcion = [historial[0], { ...historial[1], usuario: "camila", rol: "RECEPCION" }];
    cy.simularApiBase("admin");
    cy.intercept("GET", "**/api/reservas/deporte?*", { body: pagina([reservaDeporte({ estado: "CONFIRMADA", historial: deRecepcion })]) });
    cy.visitarComo("admin", ROUTES.gestionarReservasD);
    cy.contains("tr", "Laura Pérez").find("button[aria-label='Ver historial']").click();
    cy.get(".gb-historial li").eq(1).should("contain", "camila (recepción)");
  });

  it("el administrador le da el rol a un usuario", () => {
    cy.simularApiBase("admin");
    cy.intercept("GET", "**/api/usuarios?*", { body: pagina(usuariosLista) });
    cy.intercept("PUT", "**/api/usuarios/c1", { body: usuariosLista[1] }).as("editar");
    cy.visitarComo("admin", ROUTES.usuarios);
    cy.contains("tr", "Laura Pérez").contains("button", "Editar").click();
    cy.get("#fu-rol").select("Recepcionista");
    cy.contains("No ve ingresos").should("be.visible");
    cy.get("button[type=submit]").click();
    cy.wait("@editar").its("request.body.roles").should("deep.equal", ["ROL_RECEPCION"]);
  });
});
