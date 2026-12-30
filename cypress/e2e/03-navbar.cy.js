import { ROUTES } from "../support/routes.js";

describe("Menú de navegación", () => {
  it("el administrador encuentra la gestión en los menús de Reservas e Instalaciones", () => {
    cy.simularApiBase("admin");
    cy.intercept("GET", "**/api/reservas/deporte/resumen", { body: { PENDIENTE: 2 } });
    cy.intercept("GET", "**/api/reservas/hotel/resumen", { body: { PENDIENTE: 1 } });
    cy.intercept("GET", "**/api/contacto", { body: [] });
    cy.visitarComo("admin", ROUTES.contactos);
    cy.get("#menu-reservas").should("contain", "3").click(); // 2 deportivas + 1 hotelera
    cy.contains(".dropdown-menu", "Reservar para un cliente").should("be.visible");
    cy.get("#menu-instalaciones").click();
    cy.contains(".dropdown-menu", "Gestionar habitaciones").should("be.visible");
    cy.get(".dropdown-menu").contains("Administrar espacios").should("be.visible");
    cy.get(".dropdown-menu").contains("Tipos de habitación").click();
    cy.location("pathname").should("eq", ROUTES.tiposHabitacion);
    cy.get(".dropdown-menu.show").should("not.exist");
    cy.get("#menu-instalaciones").parent().should("have.attr", "data-actual", "true");
  });

  it("el administrador tiene accesos directos, Club y la campana de mensajes (sin Contáctanos)", () => {
    cy.simularApiBase("admin");
    cy.intercept("GET", "**/api/contacto/no-leidos/count", { body: { noLeidos: 4 } });
    cy.intercept("GET", "**/api/usuarios?*", { body: { contenido: [], paginaActual: 0, totalPaginas: 0, totalElementos: 0 } });
    cy.visitarComo("admin", ROUTES.usuarios);
    cy.get("#basic-navbar-nav .navbar-nav").should("contain", "Inicio").and("contain", "Reservas")
      .and("contain", "Instalaciones").and("contain", "Club").and("contain", "Calendario").and("contain", "Reportes");
    cy.get("#basic-navbar-nav").contains("Contáctanos").should("not.exist");
    cy.get("nav a[title='Mensajes']").should("contain", "4").and("have.attr", "href", "/mensajes");

    cy.get("#basic-navbar-nav").contains("a", "Reportes").click();
    cy.location("pathname").should("eq", ROUTES.reportes);
    cy.get("#basic-navbar-nav").contains("a", "Reportes").should("have.attr", "aria-current", "page");

    cy.get("#menu-club").click();
    cy.get(".dropdown-menu").contains("Usuarios").should("be.visible");
    cy.get(".dropdown-menu").contains("Consumos y cuentas").should("be.visible");
    cy.get(".dropdown-menu").contains("Miembros y socios").click();
    cy.location("pathname").should("eq", ROUTES.socios);
  });

  it("el cliente no ve las opciones de administración", () => {
    cy.simularApiBase("cliente");
    cy.visitarComo("cliente", ROUTES.contactos);
    cy.get("#menu-usuario").should("contain", "Cliente");
    cy.get("#basic-navbar-nav").should("not.contain", "Usuarios").and("not.contain", "Reportes").and("not.contain", "Gestionar");
    cy.get("#menu-instalaciones").should("not.exist");
    cy.get("#basic-navbar-nav").contains("Contáctanos").should("be.visible");
    cy.get("#menu-reservas").click();
    cy.get(".dropdown-menu").contains("Habitaciones").should("be.visible");
    cy.get(".dropdown-menu").contains("Deportivas").click();
    cy.location("pathname").should("eq", ROUTES.misReservasDeporte);
    cy.get("#basic-navbar-nav").contains("a", "Mi cuenta").click();
    cy.location("pathname").should("eq", ROUTES.miCuenta);
  });

  it("la campana del cliente suma las respuestas nuevas y abre Mis mensajes", () => {
    cy.simularApiBase("cliente");
    cy.intercept("GET", "**/api/contacto/mios/no-vistas/count", { body: { noVistas: 3 } });
    cy.intercept("GET", "**/api/contacto/mios?*", { body: { contenido: [], paginaActual: 0, totalPaginas: 0, totalElementos: 0 } });
    cy.visitarComo("cliente", ROUTES.contactos);
    cy.get("button[aria-label='Notificaciones']").should("contain", "3").click();
    cy.contains(".cn-item", "Tienes 3 respuestas nuevas").click();
    cy.location("pathname").should("eq", ROUTES.misMensajes);
  });

  it("cierra la sesión", () => {
    cy.simularApiBase("cliente");
    cy.intercept("POST", "**/auth/logout", { statusCode: 204 }).as("logout");
    cy.visitarComo("cliente", ROUTES.contactos);
    cy.get("#menu-usuario").click();
    cy.get("button[title='Cerrar sesión']").click();
    cy.dialogoDice("¿Cerrar sesión?");
    cy.confirmarDialogo("Sí, salir");
    cy.wait("@logout");
    cy.location("pathname").should("eq", ROUTES.login);
  });
});
