import { ROUTES } from "../support/routes.js";
import { perfil, SESIONES, tokenFalso } from "../support/datos.js";

const VENCIDO = { statusCode: 401, body: { codigo: "SESION_EXPIRADA", error: "Tu sesión expiró. Inicia sesión de nuevo." } };
const sesion = () => ({ body: { ...SESIONES.cliente, token: tokenFalso("laura") } });

describe("Sesión", () => {
  beforeEach(() => cy.simularApiBase("cliente"));

  it("no guarda en el navegador el token ni los datos del usuario, y al recargar sigue dentro", () => {
    cy.intercept("POST", "**/auth/login", sesion()).as("login");
    cy.visit(ROUTES.login, {
      onBeforeLoad: (win) => win.localStorage.setItem("token", "de-una-version-anterior"),
    });
    cy.get("#lg-username").type("laura");
    cy.get("#lg-password").type("Clave1234");
    cy.contains("Recordarme").click();
    cy.contains("button", "Ingresar").click();
    cy.wait("@login").its("request.body.recordarme").should("eq", true);
    cy.location("pathname").should("eq", ROUTES.home);

    cy.window()
      .then((win) => JSON.stringify([{ ...win.localStorage }, { ...win.sessionStorage }]))
      .should("not.match", /firma|Laura|52123456|version-anterior/);

    cy.intercept("POST", "**/auth/refresh", sesion()).as("renovar");
    cy.visit(ROUTES.miPerfil);
    cy.wait("@renovar").its("request.headers").should("have.property", "x-golden-booking");
    cy.get("#menu-usuario").should("contain", "Laura");
    cy.location("pathname").should("eq", ROUTES.miPerfil);
  });

  it("si el token vence, lo renueva y repite la petición sin avisar", () => {
    let intentos = 0;
    cy.intercept("GET", "**/api/usuarios/perfil/*", (req) => {
      intentos += 1;
      req.reply(intentos === 1 ? VENCIDO : { body: perfil("cliente") });
    });
    cy.visitarComo("cliente", ROUTES.miPerfil);
    cy.get("#mp-correo").should("have.value", "laura@correo.com");
    cy.get("@renovar.all").should("have.length", 2); // al abrir y al vencer
    cy.get(".swal2-popup").should("not.exist");
  });

  it("si la sesión terminó, avisa y lleva al login", () => {
    cy.intercept("POST", "**/auth/logout", { statusCode: 204 });
    cy.visitarComo("cliente", ROUTES.contactos);
    cy.get("#menu-usuario").should("be.visible");
    cy.intercept("POST", "**/auth/refresh", { statusCode: 401, body: { codigo: "REFRESH_INVALIDO", error: "x" } });
    cy.intercept("GET", "**/api/usuarios/perfil/*", VENCIDO);
    cy.get("#menu-usuario").click();
    cy.contains("a", "Mi perfil").click();
    cy.dialogoDice("Sesión finalizada");
    cy.location("pathname").should("eq", ROUTES.login);
  });

  it("una sesión vieja al abrir la página lleva al login sin avisos", () => {
    cy.intercept("POST", "**/auth/refresh", { statusCode: 401, body: {} });
    cy.visit(ROUTES.miPerfil, { onBeforeLoad: (win) => win.localStorage.setItem("gb-sesion", "1") });
    cy.location("pathname").should("eq", ROUTES.login);
    cy.get(".swal2-popup").should("not.exist");
  });

  it("si el servidor está despertando, espera y no cierra la sesión", () => {
    let intentos = 0;
    cy.intercept("POST", "**/auth/refresh", (req) => {
      intentos += 1;
      req.reply(intentos === 1 ? { statusCode: 502 } : sesion());
    });
    cy.visit(ROUTES.contactos, { onBeforeLoad: (win) => win.localStorage.setItem("gb-sesion", "1") });
    cy.get("#menu-usuario", { timeout: 10000 }).should("contain", "Laura");
    cy.location("pathname").should("eq", ROUTES.contactos);
  });

  it("al salir en otra pestaña, también sale en esta", () => {
    cy.visitarComo("cliente", ROUTES.contactos);
    cy.get("#menu-usuario").should("be.visible");
    cy.window().then((win) => win.dispatchEvent(new win.StorageEvent("storage", { key: "gb-sesion", newValue: null })));
    cy.location("pathname").should("eq", ROUTES.login);
  });
});
