// Datos de contacto del club (Contáctanos y pie de página). El club es ficticio:
// el mapa señala el centro de Bogotá, no una dirección real.
export const CLUB = {
  nombre: "Club Valle Dorado",
  ciudad: "Bogotá, Colombia",
  correo: "contacto@valledorado.com",
  telefono: "+57 601 555 0123",
};

export const TELEFONO_ENLACE = `tel:${CLUB.telefono.replace(/\s/g, "")}`;

// Mapa de OpenStreetMap: gratis y sin clave de API
const LATITUD = 4.6533;
const LONGITUD = -74.0836;
const ALCANCE = { lon: 0.05, lat: 0.03 };
const recuadro = [LONGITUD - ALCANCE.lon, LATITUD - ALCANCE.lat, LONGITUD + ALCANCE.lon, LATITUD + ALCANCE.lat]
  .map((n) => n.toFixed(4)).join(",");

export const MAPA_EMBEBIDO =
  `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(recuadro)}&layer=mapnik&marker=${LATITUD}%2C${LONGITUD}`;
export const MAPA_ENLACE = `https://www.openstreetmap.org/?mlat=${LATITUD}&mlon=${LONGITUD}#map=13/${LATITUD}/${LONGITUD}`;
