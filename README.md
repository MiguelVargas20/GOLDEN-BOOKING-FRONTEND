# Golden Booking — Frontend

Aplicación web para reservar canchas y habitaciones de un club, con panel de administración.
Es un proyecto de portafolio: el *Club Valle Dorado* (Bogotá, Colombia) y sus datos de contacto son ficticios.

**Ver en vivo:** <https://golden-booking-frontend.vercel.app> → botón **Ver la demo como cliente**.
**Backend:** [golden-booking-backend](https://github.com/MiguelVargas20/GOLDEN-BOOKING-BACKEND) (Spring Boot + MongoDB).

> El servidor usa un plan gratis que se duerme si nadie entra: la primera visita puede tardar cerca de un minuto.

| Entrada y cuenta demo | Espacios deportivos |
|---|---|
| ![Inicio de sesión](docs/capturas/login.webp) | ![Catálogo de espacios](docs/capturas/espacios.webp) |
| **Panel del administrador (modo oscuro)** | **Reportes** |
| ![Panel de control](docs/capturas/panel.webp) | ![Reportes de reservas](docs/capturas/reportes.webp) |

Las capturas usan datos de ejemplo.

## Qué se puede hacer
- **Cliente:** reservar canchas por horas y habitaciones por noches, agregar acompañantes, cambiar la fecha o cancelar, calificar, ver eventos, consumos y membresía.
- **Recepcionista:** el día a día del club: aprobar, cancelar o reprogramar reservas, reservar a nombre de un cliente, cargar y cobrar consumos, calendario y mensajes. No ve ingresos ni cambia la configuración.
- **Administrador:** todo lo de recepción, más ingresos, reportes en Excel y PDF, espacios, habitaciones, usuarios y roles, eventos y socios.
- Modo claro y oscuro, avisos en tiempo real y diseño adaptado al celular. Los precios están en pesos colombianos (COP).

## Cuenta de demostración
El botón **Ver la demo como cliente** del login entra como cliente, sin contraseña. Es una cuenta
compartida por todos los visitantes, por eso el backend la limita:
- Puede ver la app como cliente, reservar (máximo 5 reservas activas) y cancelar o reprogramar.
- No puede editar el perfil, enviar mensajes ni calificar.
- Sus reservas se borran solas unas 24 horas después.

## Tecnologías
React 19, Vite 7, React Router 7, React Bootstrap, React Hook Form + Zod, SweetAlert2, STOMP (WebSocket) y Cypress.

## Requisitos
- Node.js 20.19 o superior (o 22.12 o superior), que es lo que pide Vite 7
- npm
- El [backend](https://github.com/MiguelVargas20/GOLDEN-BOOKING-BACKEND) corriendo, si quieres datos reales

## Instalación
```bash
npm install
```

## Configuración
Crea un archivo `.env` en la raíz del proyecto:
```env
VITE_API_URL=http://localhost:8080
```

## Correr en desarrollo
```bash
npm run dev
```

## Build para producción
```bash
npm run build
```

## Despliegue en Vercel
- `vercel.json` ya trae todo lo necesario: framework Vite, salida `dist` y la regla que envía
  cualquier ruta a `index.html` (sin ella, recargar `/habitaciones/123` o abrir el enlace de
  verificar cuenta / restablecer contraseña del correo da 404).
- Variable de entorno obligatoria en Vercel: `VITE_API_URL=https://goldenbooking-api.onrender.com`
  (la URL HTTPS del backend; la "/" final se ignora). Vite la lee **al compilar**: después de
  cambiarla hay que volver a desplegar.
- `vercel.json` reenvía `/auth/login`, `/auth/demo`, `/auth/refresh` y `/auth/logout` al backend, para que la
  cookie de la sesión sea de esta misma web (Safari y el modo incógnito bloquean las de otros dominios).
- En el backend, `CORS_ALLOWED_ORIGINS` debe incluir la URL del frontend en Vercel.
- `vercel.json` también envía las cabeceras de seguridad. La `Content-Security-Policy` solo deja cargar
  lo que está en su lista: si cambia la URL del backend (también está en `rewrites`) o agregas un servicio externo (fuentes, mapas,
  imágenes), añádelo ahí o el navegador lo bloqueará.

## Rutas principales
| Ruta | Quién | Qué es |
|---|---|---|
| `/login`, `/register`, `/forgot` | Todos | Acceso (con entrada a la demo), registro y recuperación de contraseña |
| `/home` | Todos | **Admin y recepción:** panel de control (recepción, sin ingresos). **Cliente:** portada |
| `/reservas-deportivas` | Cliente y admin | Catálogo de espacios deportivos y reserva por horas |
| `/reservas-deportivas/mis-reservas` | Cliente y admin | Mis reservas deportivas: cancelar, cambiar la fecha y calificar las finalizadas |
| `/habitaciones`, `/habitaciones/:id` | Cliente y admin | Catálogo y detalle de habitaciones, reserva por noches |
| `/reservas-hoteleras/mis-reservas` | Cliente y admin | Mis reservas hoteleras: cancelar, cambiar la fecha y calificar las finalizadas |
| `/mi-perfil`, `/mis-mensajes`, `/contactos` | Todos | Perfil (con la tarjeta **Mi membresía**), mensajes propios (menos recepción) y contacto |
| `/eventos` | Todos | Agenda de eventos del club (baile, recreación, festivales...) |
| `/mi-cuenta` | Cliente y admin | Consumos cargados a sus reservas o a su cuenta de socio |
| `/reservas-deportivas/gestionar`, `/reservas-hoteleras/gestionar` | Admin y recepción | Aprobar, cancelar (con motivo) o reprogramar solicitudes y ver el historial de cada reserva |
| `/calendario` | Admin y recepción | Calendario semanal de ocupación por habitación y espacio |
| `/reportes` | Admin | Reservas e ingresos por rango de fechas, descargables en Excel y PDF |
| `/recepcion/nueva-reserva` | Admin y recepción | Registrar una reserva a nombre de un cliente |
| `/reservas-deportivas/espacios` | Admin | Administrar espacios deportivos e imágenes |
| `/habitaciones/gestionar`, `/habitaciones/crear`, `/habitaciones/tipos` | Admin | Administrar habitaciones, imágenes y tipos |
| `/usuarios`, `/usuarios-crear`, `/usuarios-edit` | Admin | Administrar usuarios y roles |
| `/mensajes` | Admin y recepción | Bandeja de mensajes de contacto |
| `/cargos` | Admin y recepción | Consumos y cuentas: cargar a la reserva activa o a la cuenta de socio y cobrar al check-out o a fin de mes |
| `/eventos/gestionar` | Admin | Crear, editar, publicar y eliminar eventos (con imagen) |
| `/socios` | Admin | Programa de socios: reservas para sugerir, beneficios de Ocasional y Miembro, asignar categoría |

El cliente tiene una **campana de notificaciones** (reserva aprobada, cancelada, reprogramada, vencida o lista para calificar, nuevo evento, consumo cargado, cambio de membresía) y los catálogos muestran el **promedio de estrellas** de cada espacio y habitación.

Otras funciones:
- **Calendario único** (`CampoFecha`) y **selector de horas por botones** (`SelectorHorario`) en todas las pantallas de reserva y en *Cambiar fecha*.
- **Acompañantes** en cada reserva (nombre + CC, TI, CE, PA o RC), visibles y editables en el detalle de la reserva.
- **Implementos sugeridos** según el deporte del espacio, seleccionables con un clic.
- **Galería de hasta 5 fotos** por habitación, en carrusel para el cliente.
- **Próximos eventos** arriba en la portada del cliente, con la insignia *Nuevo*.
- **Socios**: descuento y días de anticipación según la categoría (Ocasional o Miembro).

## Pruebas de extremo a extremo (Cypress)
Las pruebas están en `cypress/e2e` y **simulan el backend** con `cy.intercept`, así que no hace falta tener el servidor ni MongoDB: solo el frontend.

```bash
npm run dev          # terminal 1: el frontend en http://localhost:5173
npm run test:e2e     # terminal 2: corre todas las pruebas sin ventana
npm run cypress      # o abre Cypress para verlas paso a paso
```

GitHub también las corre con cada push, junto con el lint y el build (`.github/workflows/pruebas.yml`).

| Archivo | Flujo que prueba |
|---|---|
| `01-login` | Validaciones, credenciales incorrectas, ingreso del admin, cuenta demo, rutas protegidas, recuperar contraseña |
| `02-registro` | Validaciones, contraseñas distintas, registro completo, error del servidor |
| `03-navbar` | Menú del admin y del cliente, campana de respuestas, cerrar sesión |
| `04-reserva-deportiva-cliente` | Catálogo, filtro, calendario y botones de hora, implementos sugeridos, hora local, error 409, cancelar |
| `05-reservas-deportivas-admin` | Aprobar, cancelar con motivo, filtros, búsqueda; crear/editar espacios y cambiar estado |
| `06-reserva-hotel-cliente` | Catálogo, orden por precio, reservar desde el detalle, fechas cruzadas, motivo de cancelación |
| `07-reservas-hotel-admin` | Listado, aprobar, cancelar con motivo, ir a recepción |
| `08-habitaciones-admin` | Crear con imagen, imagen pequeña, validaciones, editar, eliminar; CRUD de tipos |
| `09-usuarios-admin` | Listado y búsqueda, crear admin, editar (estado y documento), eliminar |
| `10-perfil` | Ver y guardar el perfil, error del servidor |
| `11-mensajes` | Enviar mensaje, validaciones, ver respuesta, responder y filtrar en la bandeja |
| `12-dashboard` | Indicadores, periodo, error y reintento, portada del cliente |
| `13-recepcion` | Buscar cliente, reservar a su nombre confirmada, cliente inactivo |
| `14-reprogramar` | Cambiar fecha (deporte y hotel), error 409, cancelada sin opción, admin reprograma |
| `15-notificaciones` | Contador, lista, abrir y marcar leída, marcar todas, vacío, admin sin campana |
| `16-historial` | Quién creó/aprobó/reprogramó y cuándo; reservas antiguas reconstruidas |
| `17-calificaciones` | Calificar finalizada, ya calificada, solo finalizadas, promedio en catálogo, opiniones |
| `18-calendario` | Noches por habitación, horarios por espacio, semana siguiente, cliente sin acceso |
| `19-reportes` | Mes actual, rango elegido, rangos rápidos, descarga Excel/PDF, error del servidor |
| `20-acompanantes` | Acompañantes al reservar (CC y TI), titular rechazado, editar en el detalle, descuento de socio |
| `21-galeria-habitacion` | Carrusel del cliente, agregar foto, elegir portada, quitar, máximo 5 |
| `22-consumos` | Cargar a la estadía o a la cuenta de socio, consumos rápidos, cobrar al check-out, Mi cuenta |
| `23-eventos` | Sección en el Inicio, insignia Nuevo, filtro por categoría, crear, validar horario, eliminar |
| `24-socios` | Sugeridos y filtros, guardar reglas, asignar categoría, tarjeta Mi membresía |
| `26-sesion` | Nada guardado en el navegador, seguir dentro al recargar, renovar sin avisar, sesión terminada, salir en otra pestaña |

Los datos simulados están en `cypress/support/datos.js` y los comandos propios (`visitarComo`, `simularApiBase`, `confirmarDialogo`) en `cypress/support/commands.js`.

## Estructura del proyecto
El código está organizado **por módulo** (cada funcionalidad tiene sus propias
páginas, estilos, llamadas a la API y hooks) y una carpeta `shared/` con lo que
usan varios módulos.

```
src/
├── App.jsx                  # Rutas de la aplicación
├── main.jsx                 # Punto de entrada (providers + estilos globales)
├── index.css
├── assets/                  # Imágenes
├── modules/
│   ├── auth/                # Login, registro, recuperar/restablecer contraseña, verificar cuenta (LayoutAuth)
│   ├── home/                # Inicio: portada (cliente) o dashboard (admin)
│   ├── dashboard/           # Panel de control del admin: indicadores, agenda, pendientes, gráficos
│   ├── usuarios/            # Gestión de usuarios (admin) y "Mi perfil"
│   ├── reservasDeportivas/  # Espacios, catálogo, reservar, mis reservas y gestión (admin)
│   ├── habitaciones/        # Catálogo, detalle, gestión, crear y tipos de habitación
│   ├── reservasHoteleras/   # Mis reservas y gestión de reservas de hotel (admin)
│   ├── recepcion/           # Reservar a nombre de un cliente (admin)
│   ├── calendario/          # Ocupación semanal (admin)
│   ├── reportes/            # Reservas e ingresos por fechas, Excel y PDF (admin)
│   ├── eventos/             # Agenda del club y su gestión (admin)
│   ├── membresias/          # Programa de socios
│   ├── cargos/              # Consumos y cuentas
│   ├── notificaciones/      # Campana del cliente
│   ├── calificaciones/      # Estrellas y opiniones
│   └── mensajes/            # Contacto, mis mensajes y bandeja del admin
└── shared/                  # Lo que usan varios módulos
    ├── api/                 # apiUtils (URL base, headers, manejo de errores y sesión)
    ├── components/          # Navbar, Footer, RutaProteccion, SelectorImagen, paneles de reservas
    ├── context/             # AuthContext, ThemeContext
    ├── hooks/               # Pendientes, avisos en vivo del admin, eventos de reservas
    ├── layout/              # Layout principal (Navbar + contenido + Footer)
    ├── styles/              # Tema (claro/oscuro), paneles, catálogos, botones y calendarios
    └── utils/               # Fechas en hora local, formatos (es-CO), imágenes, contacto del club, escapeHtml
```

**Regla:** si algo solo lo usa un módulo, va dentro de ese módulo; si lo usan dos
o más, va en `shared/`.
