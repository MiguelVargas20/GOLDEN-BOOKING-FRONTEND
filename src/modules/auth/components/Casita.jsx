import { caraDerecha, caraIzquierda, plano, punto, puntos } from "./isometrico";

// El edificio del logo, piso por piso. m = margen de los muros respecto al
// terreno (más arriba, más angosto); z1 y z2 = alturas donde empieza y termina.
const TERRENO = 6;
const PISOS = [
  { m: 1.35, z1: 0.4, z2: 1.95, huecos: 5, puerta: true },
  { m: 1.8, z1: 2.5, z2: 3.65, huecos: 3 },
  { m: 2.22, z1: 4.2, z2: 5.2, huecos: 2 },
];
const ALERO = 0.5;
const TEJAS = [0.12, 0.27, 0.42, 0.58, 0.73, 0.88];

function Caja({ x1, y1, x2, y2, z1 = 0, z2, clase }) {
  return (
    <g className={clase}>
      <polygon className="cs-izq" points={caraIzquierda(y2, x1, x2, z1, z2)} />
      <polygon className="cs-der" points={caraDerecha(x2, y1, y2, z1, z2)} />
      <polygon className="cs-sup" points={plano(x1, y1, x2, y2, z2)} />
    </g>
  );
}

function Arbol({ x, y, s = 1, clase }) {
  const [px, py] = punto(x, y);
  return (
    <g transform={`translate(${px} ${py}) scale(${s})`} className={clase}>
      <ellipse className="cs-sombra" rx="11" ry="5" />
      <path className="cs-tronco" d="M-1.6 0 L-1 -11 L1 -11 L1.6 0Z" />
      <circle className="cs-copa" cx="-5.5" cy="-14" r="6.5" />
      <circle className="cs-copa" cx="5.5" cy="-15" r="6.8" />
      <circle className="cs-copa" cy="-21" r="7.6" />
      <path className="cs-copa-sombra" d="M0 -28.6 a7.6 7.6 0 0 1 6.6 7 a6.8 6.8 0 0 1 -2.4 13.2 a8 8 0 0 1 -4.2 -1Z" />
    </g>
  );
}

function Farol({ x, y, z }) {
  const [px, py] = punto(x, y, z);
  return (
    <g transform={`translate(${px} ${py})`}>
      <circle className="cs-farol-halo" cy="7" r="9" />
      <path className="cs-farol-hilo" d="M0 0 V4" />
      <rect className="cs-farol" x="-2.3" y="3.6" width="4.6" height="6.4" rx="2.1" />
    </g>
  );
}

function Techo({ m, z, remate }) {
  const a = m - ALERO, b = TERRENO - a, medio = TERRENO / 2;
  const c = remate ? medio : m + 0.42, d = TERRENO - c;
  const alto = z + (remate ? 1.45 : 0.56);
  const punta = z + 0.26, centro = z - 0.06, grueso = 0.13;

  // El borde del alero va recto de cada punta al centro: así se arquea como en el logo
  const alturaAlero = (t) => punta + (centro - punta) * (1 - Math.abs(t - 0.5) * 2);
  const enAlero = (t) => a + (b - a) * t;
  const enCumbre = (t) => c + (d - c) * t;

  return (
    <g>
      <polygon className="cs-alero" points={puntos([a, b, punta], [medio, b, centro], [b, b, punta],
        [b, b, punta - grueso], [medio, b, centro - grueso], [a, b, punta - grueso])} />
      <polygon className="cs-alero" points={puntos([b, a, punta], [b, medio, centro], [b, b, punta],
        [b, b, punta - grueso], [b, medio, centro - grueso], [b, a, punta - grueso])} />
      <polygon className="cs-techo-izq" points={puntos([a, b, punta], [medio, b, centro], [b, b, punta], [d, d, alto], [c, d, alto])} />
      <polygon className="cs-techo-der" points={puntos([b, a, punta], [b, medio, centro], [b, b, punta], [d, d, alto], [d, c, alto])} />
      {TEJAS.map((t) => {
        const [ix1, iy1] = punto(enCumbre(t), d, alto), [ix2, iy2] = punto(enAlero(t), b, alturaAlero(t));
        const [dx1, dy1] = punto(d, enCumbre(t), alto), [dx2, dy2] = punto(b, enAlero(t), alturaAlero(t));
        return (
          <g key={t} className="cs-teja">
            <line x1={ix1} y1={iy1} x2={ix2} y2={iy2} />
            <line x1={dx1} y1={dy1} x2={dx2} y2={dy2} />
          </g>
        );
      })}
      <Farol x={a + 0.12} y={b} z={punta - grueso} />
      <Farol x={b} y={a + 0.12} z={punta - grueso} />
    </g>
  );
}

function Piso({ m, z1, z2, huecos, puerta, nivel, remate }) {
  const a = m, b = TERRENO - m, paso = (b - a) / huecos, alto = z2 - z1;
  return (
    <g className="cs-piso" style={{ "--nivel": nivel }}>
      <Caja x1={a} y1={a} x2={b} y2={b} z1={z1} z2={z2} clase="cs-muro" />
      {Array.from({ length: huecos }, (_, i) => {
        const p = a + paso * (i + 0.2), q = a + paso * (i + 0.8);
        const base = z1 + alto * 0.24, tope = z1 + alto * 0.74;
        const espera = { transitionDelay: `${((i * 5 + nivel * 3) % 7) * 0.09}s` };
        const esPuerta = puerta && i === 2;
        return (
          <g key={i}>
            {esPuerta
              ? <polygon className="cs-puerta" points={caraIzquierda(b, p - 0.06, q + 0.06, z1, tope + 0.05)} />
              : <polygon className="cs-ventana" style={espera} points={caraIzquierda(b, p, q, base, tope)} />}
            <polygon className="cs-ventana" style={espera} points={caraDerecha(b, p, q, base, tope)} />
          </g>
        );
      })}
      {/* Sombra que el alero deja sobre el muro */}
      <polygon className="cs-muro-sombra" points={caraIzquierda(b, a, b, z2 - alto * 0.16, z2)} />
      <polygon className="cs-muro-sombra" points={caraDerecha(b, a, b, z2 - alto * 0.16, z2)} />
      <Techo m={m} z={z2} remate={remate} />
    </g>
  );
}

/** La casita del logo en isométrico. Al hacer clic se encienden o apagan sus luces. */
export default function Casita({ onAlternarLuces }) {
  const [rx, ry] = punto(3, 3, 6.72);
  const [lx, ly] = punto(3, 5.2, 0);
  return (
    <svg className="cs" viewBox="-128 -102 256 262" focusable="false">
      <ellipse className="cs-sombra-suelo" cx="0" cy="92" rx="112" ry="56" />
      <Caja x1={0} y1={0} x2={TERRENO} y2={TERRENO} z1={-0.85} z2={-0.4} clase="cs-tierra" />
      <Caja x1={0} y1={0} x2={TERRENO} y2={TERRENO} z1={-0.4} z2={0} clase="cs-pasto" />
      <polygon className="cs-camino" points={plano(2.6, 4.6, 3.4, TERRENO)} />
      <polygon className="cs-orilla" points={puntos([4.95, 3.5, 0], [5.6, 3.6, 0], [5.8, 4.4, 0], [5.6, 5.4, 0], [4.9, 5.7, 0], [4.4, 5.3, 0], [4.8, 4.5, 0])} />
      <polygon className="cs-agua" points={puntos([5.05, 3.65, 0], [5.5, 3.73, 0], [5.67, 4.4, 0], [5.48, 5.3, 0], [4.93, 5.55, 0], [4.57, 5.25, 0], [4.95, 4.5, 0])} />

      <Arbol x={0.55} y={3} s={0.85} clase="cs-verde" />
      <Arbol x={3} y={0.5} s={0.8} clase="cs-verde" />

      <g className="cs-edificio" onClick={onAlternarLuces}>
        <Caja x1={0.95} y1={0.95} x2={5.05} y2={5.05} z2={0.2} clase="cs-piedra" />
        <Caja x1={1.15} y1={1.15} x2={4.85} y2={4.85} z1={0.2} z2={0.4} clase="cs-piedra" />
        <Caja x1={2.55} y1={5.05} x2={3.45} y2={5.3} z2={0.12} clase="cs-piedra" />
        {PISOS.map((piso, i) => <Piso key={piso.m} {...piso} nivel={i} remate={i === PISOS.length - 1} />)}
        <g className="cs-piso" style={{ "--nivel": 2 }}>
          <path className="cs-remate" transform={`translate(${rx} ${ry})`} d="M0 -13 C3.4 -8 3.6 -5 1.6 -2 L2.6 3 H-2.6 L-1.6 -2 C-3.6 -5 -3.4 -8 0 -13Z" />
        </g>
      </g>

      <ellipse className="cs-luz-suelo" cx={lx} cy={ly} rx="34" ry="17" />
      <Arbol x={1} y={5.3} clase="cs-cerezo" />
    </svg>
  );
}
