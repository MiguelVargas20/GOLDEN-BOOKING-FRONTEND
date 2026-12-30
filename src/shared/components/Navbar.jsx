import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dropdown, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BiBell } from "react-icons/bi";
import { BsBoxArrowRight, BsChatDots, BsChevronDown, BsMoonStarsFill, BsPerson, BsSun } from "react-icons/bs";
import Swal from "sweetalert2";
import logo from "../../assets/LOGO.png";
import styles from "../styles/Navbar.module.css";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useReservasPendientes } from "../hooks/useReservasPendientes";
import { useMensajesNoLeidos } from "../../modules/mensajes/hooks/useMensajesNoLeidos";
import { useRespuestasNoVistas } from "../../modules/mensajes/hooks/useRespuestasNoVistas";
import CampanaCliente from "../../modules/notificaciones/components/CampanaCliente";
import { menuDe } from "./menuNavbar";

/** Primeras letras del nombre para el círculo del usuario: "Ana Admin" → "AA". */
const iniciales = (nombre = "") =>
  nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";

const tope = (n) => (n > 9 ? "9+" : n);

/**
 * Barra de navegación. Las opciones de cada rol están en menuNavbar.jsx; aquí
 * va solo el comportamiento: menús, línea que marca la sección actual, avisos,
 * tema y menú del usuario.
 */
export default function ComponentNavbar() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const esAdmin = isAdmin();

  // Contadores (cada hook consulta solo si aplica al rol)
  const noLeidos = useMensajesNoLeidos();
  const respuestasNoVistas = useRespuestasNoVistas();
  const pendientes = useReservasPendientes();

  const [movilAbierto, setMovilAbierto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(null); // id del menú abierto, o null
  const barraRef = useRef(null);
  const navRef = useRef(null);
  const lineaRef = useRef(null);
  const abiertoAlPasar = useRef(null); // menú que se abrió pasando el mouse, sin clic

  const cerrarTodo = () => { setMenuAbierto(null); setMovilAbierto(false); };
  const controlar = (id) => (abrir, meta) => {
    // Bootstrap también avisa como "clic afuera" el clic en el propio botón, que
    // ya llegó como "click": ese segundo aviso sobra.
    if (meta?.source === "rootClose" && meta.originalEvent?.type === "click" && meta.originalEvent.target?.closest?.(`#menu-${id}`)) return;
    // Si el menú ya se abrió al pasar el mouse, el clic que viene detrás es
    // para abrirlo: no debe cerrarlo.
    const confirma = !abrir && meta?.source === "click" && abiertoAlPasar.current === id;
    abiertoAlPasar.current = null;
    if (confirma) return;
    // Cada menú solo se cierra a sí mismo: puede que ya se haya abierto otro
    setMenuAbierto((actual) => (abrir ? id : actual === id ? null : actual));
  };

  // Al cambiar de ventana o pestaña el menú no se entera: se cierra a mano
  useEffect(() => {
    const cerrar = () => setMenuAbierto(null);
    document.addEventListener("visibilitychange", cerrar);
    window.addEventListener("blur", cerrar);
    return () => {
      document.removeEventListener("visibilitychange", cerrar);
      window.removeEventListener("blur", cerrar);
    };
  }, []);

  // Móvil: tocar fuera de la barra cierra el menú
  useEffect(() => {
    if (!movilAbierto) return undefined;
    const alTocarFuera = (e) => {
      if (!barraRef.current?.contains(e.target)) cerrarTodo();
    };
    document.addEventListener("pointerdown", alTocarFuera);
    return () => document.removeEventListener("pointerdown", alTocarFuera);
  }, [movilAbierto]);

  // Se cierra en cada cambio de ruta (botón atrás, "Ver" en un aviso, etc.)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cerrarTodo();
  }, [pathname, search]);

  // Línea naranja bajo la sección actual: se desliza de una opción a otra.
  // Mide 1px de ancho y se estira con scaleX para animar solo `transform`.
  useLayoutEffect(() => {
    const ubicar = () => {
      const linea = lineaRef.current;
      const actual = navRef.current?.querySelector("[data-actual='true']");
      if (!linea) return;
      linea.style.opacity = actual ? "1" : "0";
      if (actual) linea.style.transform = `translateX(${actual.offsetLeft}px) scaleX(${actual.offsetWidth})`;
    };
    ubicar();
    // Cambia el ancho al llegar la fuente, un contador o al ajustar la ventana
    const observador = new ResizeObserver(ubicar);
    for (const hijo of navRef.current?.children ?? []) observador.observe(hijo);
    observador.observe(navRef.current);
    return () => observador.disconnect();
  }, [pathname, esAdmin]);

  const salir = async () => {
    setMenuAbierto(null);
    const { isConfirmed } = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Tendrás que volver a ingresar.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#f38d1e",
      cancelButtonColor: "#6c757d",
    });
    if (!isConfirmed) return;
    await logout();
    navigate("/login");
  };

  return (
    <Navbar
      expand="lg"
      expanded={movilAbierto}
      onToggle={setMovilAbierto}
      ref={barraRef}
      className={styles.barra}
      aria-label="Principal"
    >
      <Navbar.Brand as={Link} to="/home" onClick={cerrarTodo} className={styles.marca}>
        <img src={logo} alt="Golden Booking, ir al inicio" className={styles.logo} />
      </Navbar.Brand>

      <Navbar.Collapse id="basic-navbar-nav" className={styles.desplegado}>
        <Nav ref={navRef} className={styles.opciones}>
          {menuDe(esAdmin, pendientes).map((m) => {
            const actual = m.activo.test(pathname);
            return m.a ? (
              <Nav.Link key={m.id} as={Link} to={m.a} onClick={cerrarTodo}
                className={styles.opcion} data-actual={actual} aria-current={actual ? "page" : undefined}>
                {m.texto}
              </Nav.Link>
            ) : (
              <NavDropdown
                key={m.id}
                id={`menu-${m.id}`}
                title={<TituloMenu texto={m.texto} contador={m.contador} />}
                show={menuAbierto === m.id}
                onToggle={controlar(m.id)}
                // Con un menú ya abierto, pasar el mouse por otro cambia a ese
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse" || !menuAbierto || menuAbierto === m.id || movilAbierto) return;
                  abiertoAlPasar.current = m.id;
                  setMenuAbierto(m.id);
                }}
                className={`${styles.opcion} ${styles.conMenu} ${m.secciones.length > 1 ? styles.ancho : ""}`}
                data-actual={actual}
              >
                {m.secciones.map((s, i) => (
                  <section key={s.titulo || i} className={styles.seccion}>
                    {s.titulo && <NavDropdown.Header className={styles.seccionTitulo}>{s.titulo}</NavDropdown.Header>}
                    {s.opciones.map((o) => (
                      <OpcionMenu key={o.a} opcion={o} actual={o.a === pathname || o.a === pathname + search} onElegir={cerrarTodo} />
                    ))}
                  </section>
                ))}
              </NavDropdown>
            );
          })}
          <span ref={lineaRef} className={styles.linea} aria-hidden="true" />
        </Nav>
      </Navbar.Collapse>

      <div className={styles.acciones}>
        <button type="button" className={styles.icono} onClick={toggleTheme}
          title={isDarkMode ? "Modo claro" : "Modo oscuro"} aria-label={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}>
          {/* La key hace que el ícono nuevo entre girando */}
          <span key={isDarkMode ? "sol" : "luna"} className={styles.iconoTema}>
            {isDarkMode ? <BsSun size={17} /> : <BsMoonStarsFill size={15} />}
          </span>
        </button>

        {esAdmin ? (
          <Link to="/mensajes" onClick={cerrarTodo} className={styles.icono} title="Mensajes"
            aria-label={noLeidos > 0 ? `Mensajes, ${noLeidos} sin leer` : "Mensajes"}
            aria-current={pathname === "/mensajes" ? "page" : undefined}>
            <BiBell size={21} />
            {noLeidos > 0 && <span key={noLeidos} className={styles.aviso}>{tope(noLeidos)}</span>}
          </Link>
        ) : (
          <CampanaCliente respuestasNoVistas={respuestasNoVistas} abierto={menuAbierto === "campana"} onToggle={controlar("campana")} />
        )}

        <Dropdown show={menuAbierto === "usuario"} onToggle={controlar("usuario")} align="end" className={styles.usuario}>
          <Dropdown.Toggle as="button" type="button" id="menu-usuario" className={styles.usuarioBoton} aria-label="Menú de tu cuenta">
            <span className={styles.avatar}>{iniciales(user?.nombreCompleto)}</span>
            <span className={styles.usuarioTexto}>
              <span className={styles.usuarioNombre}>{user?.nombreCompleto}</span>
              <span className={styles.usuarioRol}>{esAdmin ? "Administrador" : "Cliente"}</span>
            </span>
            <BsChevronDown className={styles.flecha} aria-hidden="true" />
          </Dropdown.Toggle>
          <Dropdown.Menu className={styles.usuarioMenu}>
            <div className={styles.usuarioCabecera}>
              <strong>{user?.nombreCompleto}</strong>
              <span>{esAdmin ? "Administrador" : "Cliente"}</span>
            </div>
            <Dropdown.Item as={Link} to="/mi-perfil" onClick={cerrarTodo} className={styles.usuarioOpcion}>
              <BsPerson /> Mi perfil
            </Dropdown.Item>
            {!esAdmin && (
              <Dropdown.Item as={Link} to="/mis-mensajes" onClick={cerrarTodo} className={styles.usuarioOpcion}>
                <BsChatDots /> Mis mensajes
              </Dropdown.Item>
            )}
            <Dropdown.Item as="button" type="button" title="Cerrar sesión" onClick={salir} className={`${styles.usuarioOpcion} ${styles.salir}`}>
              <BsBoxArrowRight /> Cerrar sesión
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>

        <Navbar.Toggle aria-controls="basic-navbar-nav" label={movilAbierto ? "Cerrar menú" : "Abrir menú"} className={styles.hamburguesa}>
          <span className={styles.rayas} data-abierto={movilAbierto} aria-hidden="true"><i /><i /><i /></span>
        </Navbar.Toggle>
      </div>
    </Navbar>
  );
}

/** Texto de un menú con su contador de pendientes (solo si hay) y la flecha. */
function TituloMenu({ texto, contador }) {
  return (
    <>
      {texto}
      {contador > 0 && (
        <span className={styles.contador} title={`${contador} reservas pendientes de aprobación`}>{tope(contador)}</span>
      )}
      <BsChevronDown className={styles.flecha} aria-hidden="true" />
    </>
  );
}

/** Opción de un menú: ícono, título, descripción y contador opcional. */
function OpcionMenu({ opcion, actual, onElegir }) {
  return (
    <NavDropdown.Item as={Link} to={opcion.a} className={styles.item} onClick={onElegir} aria-current={actual ? "page" : undefined}>
      <span className={styles.itemIcono}>{opcion.icono}</span>
      <span className={styles.itemTexto}>
        <strong>
          {opcion.texto}
          {opcion.contador > 0 && <span className={styles.contador}>{tope(opcion.contador)}</span>}
        </strong>
        <small>{opcion.detalle}</small>
      </span>
    </NavDropdown.Item>
  );
}
