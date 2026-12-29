import { caraDerecha, caraIzquierda, plano, punto, puntos } from "./isometrico";

const G = 0.35; // grosor de cada parcela

function Caja({ x1, y1, x2, y2, z1 = 0, z2, clase }) {
  return (
    <g className={clase}>
      <polygon className="mq-izq" points={caraIzquierda(y2, x1, x2, z1, z2)} />
      <polygon className="mq-der" points={caraDerecha(x2, y1, y2, z1, z2)} />
      <polygon className="mq-sup" points={plano(x1, y1, x2, y2, z2)} />
    </g>
  );
}

function Linea({ de, a, clase = "mq-linea" }) {
  const [x1, y1] = punto(...de);
  const [x2, y2] = punto(...a);
  return <line className={clase} x1={x1} y1={y1} x2={x2} y2={y2} />;
}

function Persona({ x, y, z = G, clase, retraso = 0 }) {
  const [px, py] = punto(x, y, z);
  return (
    <g transform={`translate(${px} ${py})`}>
      <ellipse className="mq-sombra" rx="5" ry="2.4" />
      <g className={`mq-persona ${clase}`} style={{ animationDelay: `${retraso}s` }}>
        <path className="mq-cuerpo" d="M-3.4 -1 V-8 a3.4 3.4 0 0 1 6.8 0 V-1 a3.4 1.6 0 0 1 -6.8 0Z" />
        <circle className="mq-cabeza" cy="-14" r="3" />
      </g>
    </g>
  );
}

function Arbol({ x, y, z = 0, s = 1 }) {
  const [px, py] = punto(x, y, z);
  return (
    <g transform={`translate(${px} ${py}) scale(${s})`} className="mq-arbol">
      <ellipse className="mq-sombra" rx="8" ry="3.6" />
      <rect x="-1.2" y="-7" width="2.4" height="7" className="mq-tronco" />
      <ellipse cy="-14" rx="7.5" ry="9" className="mq-copa" />
      <path d="M0 -23 a7.5 9 0 0 1 0 18Z" className="mq-copa-sombra" />
    </g>
  );
}

// ── Hotel: el mismo edificio del logo, piso por piso ──
const PISOS = [
  { m: 0.55, z1: 0.35, z2: 1.75, ventanas: 4 },
  { m: 1.0, z1: 2.3, z2: 3.4, ventanas: 3 },
  { m: 1.42, z1: 3.95, z2: 4.95, ventanas: 2 },
];
const LADO = 4.4;
const ALERO = 0.42;

function Techo({ m, z, remate }) {
  const a = m - ALERO, b = LADO - m + ALERO;
  const c = remate ? LADO / 2 : m + 0.4, d = remate ? LADO / 2 : LADO - m - 0.4;
  const alto = z + (remate ? 1.25 : 0.55);
  const medio = LADO / 2;
  // Las puntas suben un poco (z + 0.22), como en el logo
  const punta = z + 0.22;
  const izq = `${puntos([a, b, punta], [medio, b, z - 0.06], [b, b, punta], [d, d, alto], [c, d, alto])}`;
  const der = `${puntos([b, a, punta], [b, medio, z - 0.06], [b, b, punta], [d, d, alto], [d, c, alto])}`;
  return (
    <g>
      <polygon className="mq-techo-izq" points={izq} />
      <polygon className="mq-techo-der" points={der} />
    </g>
  );
}

function Hotel() {
  const [cx, cy] = punto(LADO / 2, LADO / 2, 6.35);
  return (
    <g>
      <Caja x1={0} y1={0} x2={LADO} y2={LADO} z2={G} clase="mq-jardin" />
      <polygon className="mq-camino" points={plano(1.8, 3.8, 2.6, LADO, G)} />
      {PISOS.map(({ m, z1, z2, ventanas }, piso) => {
        const a = m, b = LADO - m;
        const paso = (b - a) / ventanas;
        const base = z1 + (z2 - z1) * 0.24, tope = z1 + (z2 - z1) * 0.78;
        return (
          <g key={m}>
            <Caja x1={a} y1={a} x2={b} y2={b} z1={z1} z2={z2} clase="mq-muro" />
            {Array.from({ length: ventanas }, (_, i) => {
              const p = a + paso * (i + 0.24), q = a + paso * (i + 0.76);
              const espera = { transitionDelay: `${((i * 5 + piso * 3) % 7) * 0.12}s` };
              return (
                <g key={i}>
                  <polygon className="mq-ventana" style={espera} points={caraIzquierda(b, p, q, base, tope)} />
                  <polygon className="mq-ventana" style={espera} points={caraDerecha(b, p, q, base, tope)} />
                </g>
              );
            })}
            <Techo m={m} z={z2} remate={piso === PISOS.length - 1} />
          </g>
        );
      })}
      <ellipse className="mq-remate" cx={cx} cy={cy} rx="3" ry="5.5" />
    </g>
  );
}

function Tenis() {
  const z = G;
  const [bx, by] = punto(2.2, 2.2, G);
  return (
    <g>
      <Caja x1={0} y1={0} x2={LADO} y2={LADO} z2={G} clase="mq-arcilla" />
      <polygon className="mq-cancha-linea" points={plano(0.7, 0.4, 3.7, 4, z)} />
      <Linea de={[1.1, 0.4, z]} a={[1.1, 4, z]} />
      <Linea de={[3.3, 0.4, z]} a={[3.3, 4, z]} />
      <Linea de={[1.1, 1.3, z]} a={[3.3, 1.3, z]} />
      <Linea de={[1.1, 3.1, z]} a={[3.3, 3.1, z]} />
      <Linea de={[2.2, 1.3, z]} a={[2.2, 3.1, z]} />
      <Persona x={2.6} y={0.75} clase="mq-naranja" />
      <polygon className="mq-red" points={caraIzquierda(2.2, 0.5, 3.9, z, z + 0.42)} />
      <Linea de={[0.5, 2.2, z + 0.42]} a={[3.9, 2.2, z + 0.42]} />
      <Persona x={1.7} y={3.7} clase="mq-blanco" retraso={-0.8} />
      <g transform={`translate(${bx} ${by})`}>
        <g className="mq-pelota-x"><circle className="mq-pelota-y" r="2.4" /></g>
      </g>
    </g>
  );
}

function Futbol() {
  const z = G;
  const [cx, cy] = punto(2.2, 2.2, z);
  const [bx, by] = punto(2.5, 1.8, z);
  const arco = (y) => puntos([1.5, y, z], [1.5, y, z + 0.7], [2.9, y, z + 0.7], [2.9, y, z]);
  return (
    <g>
      <Caja x1={0} y1={0} x2={LADO} y2={LADO} z2={G} clase="mq-cesped" />
      {[0.35, 1.83, 3.31].map((y) => (
        <polygon key={y} className="mq-franja" points={plano(0.35, y, 4.05, y + 0.74, z)} />
      ))}
      <polygon className="mq-cancha-linea" points={plano(0.35, 0.35, 4.05, 4.05, z)} />
      <polygon className="mq-cancha-linea" points={plano(1.2, 0.35, 3.2, 1.05, z)} />
      <polygon className="mq-cancha-linea" points={plano(1.2, 3.35, 3.2, 4.05, z)} />
      <Linea de={[0.35, 2.2, z]} a={[4.05, 2.2, z]} />
      <ellipse className="mq-cancha-linea" cx={cx} cy={cy} rx="17" ry="9.8" />
      <polyline className="mq-arco" points={arco(0.35)} />
      <Persona x={1.4} y={1.3} clase="mq-blanco" retraso={-0.4} />
      <Persona x={3.1} y={1.9} clase="mq-naranja" retraso={-1} />
      <Persona x={1.6} y={2.9} clase="mq-naranja" />
      <g transform={`translate(${bx} ${by - 2.5})`}><circle className="mq-balon" r="2.8" /></g>
      <polyline className="mq-arco" points={arco(4.05)} />
    </g>
  );
}

function Piscina() {
  const [nx, ny] = punto(3.6, 1.45, G - 0.1);
  const [ax, ay] = punto(0.8, 1.45, G - 0.1);
  const [sx, sy] = punto(3.75, 3.95, G);
  return (
    <g>
      <Caja x1={0} y1={0} x2={LADO} y2={LADO} z2={G} clase="mq-terraza" />
      <polygon className="mq-borde" points={plano(0.45, 0.45, 3.95, 3.3, G)} />
      <polygon className="mq-agua" points={plano(0.6, 0.6, 3.8, 3.15, G)} />
      <polygon className="mq-agua-fondo" points={puntos([0.6, 0.6, G], [3.8, 0.6, G], [3.8, 0.85, G], [0.85, 0.85, G], [0.85, 3.15, G], [0.6, 3.15, G])} />
      {[1.05, 1.88, 2.5].map((y) => (
        <Linea key={y} de={[0.75, y, G]} a={[3.7, y, G]} clase="mq-carril" />
      ))}
      <g className="mq-nadador" style={{ "--nx": `${nx - ax}px`, "--ny": `${ny - ay}px` }}>
        <g transform={`translate(${ax} ${ay})`}>
          <ellipse className="mq-estela" rx="8" ry="3.4" />
          <circle className="mq-cabeza" cy="-1.5" r="2.8" />
        </g>
      </g>
      {/* Sombrilla y silla */}
      <Caja x1={2.3} y1={3.55} x2={3.2} y2={3.85} z1={G} z2={G + 0.16} clase="mq-silla" />
      <g transform={`translate(${sx} ${sy})`}>
        <ellipse className="mq-sombra" rx="11" ry="5" />
        <rect x="-0.8" y="-20" width="1.6" height="20" className="mq-tronco" />
        <path className="mq-sombrilla" d="M-13 -17 Q0 -34 13 -17 Q6.5 -13 0 -13 Q-6.5 -13 -13 -17Z" />
        <path className="mq-sombrilla-luz" d="M-4.5 -13.4 Q-4 -23 0 -25.5 Q4 -23 4.5 -13.4 Q0 -12.8 -4.5 -13.4Z" />
      </g>
    </g>
  );
}

// Posición de cada parcela en el terreno (de atrás hacia adelante) y altura de su marcador
const PARCELAS = [
  { id: "hotel", x: 0.4, y: 0.4, alto: 7.1, dibujo: <Hotel /> },
  { id: "tenis", x: 5.2, y: 0.4, alto: 2.1, dibujo: <Tenis /> },
  { id: "futbol", x: 0.4, y: 5.2, alto: 2.1, dibujo: <Futbol /> },
  { id: "piscina", x: 5.2, y: 5.2, alto: 2.3, dibujo: <Piscina /> },
];

/**
 * Maqueta isométrica del club. Es un dibujo de apoyo: quien usa teclado o
 * lector de pantalla tiene los mismos lugares como botones en PanelReserva.
 */
export default function MaquetaClub({ activo, onElegir }) {
  return (
    <svg className="mq" viewBox="-206 -118 412 372" aria-hidden="true" focusable="false">
      <ellipse className="mq-sombra-suelo" cx="0" cy="146" rx="186" ry="96" />
      <Caja x1={0} y1={0} x2={10} y2={10} z1={-0.75} z2={-0.4} clase="mq-tierra" />
      <Caja x1={0} y1={0} x2={10} y2={10} z1={-0.4} z2={0} clase="mq-base" />
      <polygon className="mq-camino" points={plano(4.85, 0, 5.15, 10)} />
      <polygon className="mq-camino" points={plano(0, 4.85, 10, 5.15)} />

      {PARCELAS.map(({ id, x, y, alto, dibujo }) => {
        const [px, py] = punto(x, y);
        const [mx, my] = punto(2.2, 2.2, alto);
        return (
          <g key={id} transform={`translate(${px} ${py})`} onClick={() => onElegir(id)}
            className={`mq-parcela ${activo === id ? "activa" : ""}`}>
            <polygon className="mq-hueco" points={plano(0, 0, LADO, LADO)} />
            <g className="mq-alza">
              {dibujo}
              <g transform={`translate(${mx} ${my})`}>
                <g className="mq-marcador">
                  <path d="M0 0 C-4 -7 -9 -10 -9 -16 a9 9 0 0 1 18 0 C9 -10 4 -7 0 0Z" />
                  <circle cy="-16" r="3.6" />
                </g>
              </g>
            </g>
          </g>
        );
      })}

      <g className="mq-decorado">
        <Arbol x={5} y={9.6} s={0.85} />
        <Arbol x={9.6} y={5} s={0.85} />
        <Arbol x={5} y={5} s={0.7} />
      </g>
    </svg>
  );
}
