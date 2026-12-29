// Geometría de la maqueta del club: convierte coordenadas del terreno (x, y, z)
// en puntos del SVG con proyección isométrica. x baja hacia la derecha,
// y baja hacia la izquierda y z es la altura.
const U = 22; // px por unidad de terreno
const COS = Math.cos(Math.PI / 6);

export const punto = (x, y, z = 0) => [
  Math.round((x - y) * COS * U * 10) / 10,
  Math.round(((x + y) * 0.5 - z) * U * 10) / 10,
];

/** Lista de puntos para <polygon>. Cada vértice es [x, y, z]. */
export const puntos = (...vertices) => vertices.map((v) => punto(...v).join(",")).join(" ");

/** Rectángulo horizontal a la altura z. */
export const plano = (x1, y1, x2, y2, z = 0) =>
  puntos([x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]);

/** Las dos caras visibles de una caja (la de arriba se dibuja con plano). */
export const caraDerecha = (x, y1, y2, z1, z2) =>
  puntos([x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]);
export const caraIzquierda = (y, x1, x2, z1, z2) =>
  puntos([x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]);
