// Comandos propios de Golden Booking para Cypress.
// Todas las pruebas simulan el backend con cy.intercept: no hace falta tener
// el servidor ni MongoDB corriendo, solo el frontend (npm run dev).
import { tokenFalso, SESIONES, perfil, miMembresia } from "./datos.js";

/**
 * Respuestas que la app pide en segundo plano en cualquier pantalla
 * (contadores de la campana y del menú, perfil). Cada prueba agrega las suyas
 * después: si se repite una URL, gana la última que se definió.
 */
Cypress.Commands.add("simularApiBase", (rol = "cliente") => {
  cy.intercept("GET", "**/api/usuarios/perfil/*", { body: perfil(rol) }).as("perfil");
  cy.intercept("GET", "**/api/contacto/no-leidos/count", { body: { noLeidos: 0 } });
  cy.intercept("GET", "**/api/contacto/mios/no-vistas/count", { body: { noVistas: 0 } });
  cy.intercept("GET", "**/api/reservas/deporte/resumen", { body: { PENDIENTE: 0 } });
  cy.intercept("GET", "**/api/reservas/hotel/resumen", { body: { PENDIENTE: 0 } });
  cy.intercept("GET", "**/api/reservas/deporte/ocupadas", { body: [] });
  cy.intercept("GET", "**/api/notificaciones/no-leidas/count", { body: { noLeidas: 0 } });
  cy.intercept("GET", "**/api/notificaciones", { body: [] });
  cy.intercept("GET", "**/api/calificaciones/resumen*", { body: [] });
  cy.intercept("GET", "**/api/calificaciones/mias", { body: [] });
  cy.intercept("GET", "**/api/calificaciones?*", { body: [] });
  cy.intercept("GET", "**/api/membresias/mia", { body: miMembresia() });
  cy.intercept("GET", "**/api/eventos/proximos", { body: [] });
  cy.intercept("GET", "**/api/cargos/mios", { body: { docUsuario: "52123456", nombreCliente: "Laura Pérez", membresia: "NINGUNA", totalPendiente: 0, destinos: [], cargos: [] } });
});

/**
 * Entra directo a una ruta con la sesión ya iniciada (sin pasar por el login).
 * @param {"admin"|"recepcion"|"cliente"} rol
 * @param {string} ruta
 */
Cypress.Commands.add("visitarComo", (rol, ruta) => {
  // Como al recargar la página: hay marca de sesión y el backend la renueva con la cookie
  cy.intercept("POST", "**/auth/refresh", { body: { ...SESIONES[rol], token: tokenFalso(SESIONES[rol].usuario) } }).as("renovar");
  cy.visit(ruta, { onBeforeLoad: (win) => win.localStorage.setItem("gb-sesion", "1") });
});

/** Pulsa un botón del diálogo (SweetAlert) que está abierto. */
Cypress.Commands.add("confirmarDialogo", (textoBoton) => {
  cy.get(".swal2-popup").should("be.visible").contains("button", textoBoton).click();
});

/** Verifica el título del diálogo (SweetAlert) que está abierto. */
Cypress.Commands.add("dialogoDice", (titulo) => {
  cy.get(".swal2-title").should("be.visible").and("contain", titulo);
});
