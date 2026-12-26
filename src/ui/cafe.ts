// Escenario del nivel 3: vereda, Café Flamingo y terraza frente al mar, visto como la casa del nivel 1.
// Se dibuja una sola vez en texturas, así no pesa en el celular.
import Phaser from 'phaser';
import { dibujarTriax } from './moto';

export const MUNDO = 1680;
export type Pincel = ReturnType<typeof pincel>;

export function pincel(c: CanvasRenderingContext2D) {
  const color = (n: number, a = 1) => `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  // rectángulo con borde oscuro, como en la casa
  const r = (n: number, x: number, y: number, w: number, h: number, borde = true) => {
    c.fillStyle = color(n); c.fillRect(x, y, w, h);
    if (borde) { c.strokeStyle = '#241226'; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
  };
  const o = (n: number, x: number, y: number, rx: number, ry = rx, borde = false, a = 1) => {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color(n, a); c.fill();
    if (borde) { c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke(); }
  };
  const l = (n: number, grosor: number, ...p: number[]) => {
    c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = color(n); c.lineWidth = grosor; c.stroke();
  };
  return { c, r, o, l };
}

export function textura(s: Phaser.Scene, clave: string, w: number, h: number, dibujar: (p: Pincel) => void) {
  if (s.textures.exists(clave)) return;
  const t = s.textures.createCanvas(clave, w, h)!;
  dibujar(pincel(t.getContext()));
  t.refresh();
  t.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Un mueble usa coordenadas del mundo; "base" es su línea de apoyo (define quién tapa a quién)
export function mueble(s: Phaser.Scene, clave: string, x: number, y: number, w: number, h: number, base: number, dibujar: (p: Pincel) => void) {
  textura(s, clave, w, h, (p) => { p.c.translate(-x, -y); dibujar(p); });
  return s.add.image(x, y, clave).setOrigin(0).setDepth(base);
}

// hoja puntiaguda con nervadura, que sale de (x, y) con un ángulo en grados
export function hoja({ c }: Pincel, x: number, y: number, largo: number, ancho: number, angulo: number, color: string) {
  c.save(); c.translate(x, y); c.rotate((angulo * Math.PI) / 180);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(largo * 0.45, -ancho, largo, 0); c.quadraticCurveTo(largo * 0.45, ancho, 0, 0);
  c.fillStyle = color; c.fill(); c.strokeStyle = '#17382a'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(3, 0); c.lineTo(largo * 0.8, 0); c.strokeStyle = 'rgba(200,240,180,0.55)'; c.lineWidth = 1; c.stroke();
  c.restore();
}
export function flor({ o }: Pincel, x: number, y: number, n: number) {
  for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) o(n, x + dx, y + dy, 3);
  o(0xffe38a, x, y, 2);
}
export function arbusto(p: Pincel, x: number, y: number, n: number) {
  p.o(0x1f4a34, x, y + 2, 24, 11, true);
  for (let i = 0; i < 13; i++) hoja(p, x + ((i * 17) % 34) - 17, y + 5 - ((i * 7) % 9), 13, 5, -160 + ((i * 47) % 140), ['#2f7a48', '#3f8a52', '#56a664'][i % 3]);
  flor(p, x - 10, y - 2, n); flor(p, x + 11, y + 3, n);
}
export function planta(p: Pincel, x: number, y: number) {
  const { c, r, o } = p;
  o(0x241226, x, y + 27, 22, 5, false, 0.28);
  // hojas: las de atrás más oscuras y largas
  for (const [a, l] of [[-175, 27], [-5, 27], [-145, 32], [-35, 32], [-112, 37], [-68, 36], [-90, 40]]) hoja(p, x, y + 2, l, 9, a, '#2f7a48');
  for (const [a, l] of [[-160, 22], [-20, 22], [-125, 28], [-55, 28], [-95, 27]]) hoja(p, x, y + 3, l, 8, a, '#47995a');
  for (const [a, l] of [[-140, 15], [-42, 16], [-85, 17]]) hoja(p, x, y + 4, l, 6, a, '#6cbc6e');
  flor(p, x - 13, y - 17, 0xff5fa2); flor(p, x + 14, y - 11, 0xff8fbc); flor(p, x + 2, y - 27, 0xff5fa2);
  // maceta con forma, borde y guarda
  c.beginPath(); c.moveTo(x - 17, y + 6); c.lineTo(x + 17, y + 6); c.lineTo(x + 12, y + 27); c.lineTo(x - 12, y + 27); c.closePath();
  c.fillStyle = '#c0643c'; c.fill(); c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke();
  r(0xd8784c, x - 19, y + 1, 38, 7); r(0xf0a070, x - 16, y + 2, 16, 2, false);
  r(0xfff1e6, x - 14, y + 14, 28, 4, false); for (let i = -12; i < 12; i += 8) r(0x3f9d9d, x + i, y + 14, 4, 4, false);
  r(0x9a4a2c, x + 7, y + 9, 5, 16, false);
}

function fondo({ c, r, o, l }: Pincel) {
  // jardín y calle
  r(0x2f4a3c, 0, 0, MUNDO, 540, false);
  for (let i = 0; i < 160; i++) o(i % 3 ? 0x3f6348 : 0x4f7a52, 155 + ((i * 97) % 840), i % 2 ? 3 + (i % 4) * 4 : 514 + (i % 6) * 4, 3);
  r(0x3c3358, 0, 0, 70, 540, false); r(0x8d7d9c, 70, 0, 80, 540, false);
  for (let y = 20; y < 540; y += 60) r(0xd9a05a, 30, y, 5, 28, false);
  for (let y = 0; y < 540; y += 36) r(0x7d6e8c, 70, y, 80, 2, false);
  r(0xfff1e6, 68, 0, 4, 540, false);
  for (let x = 182, i = 0; x < 990; x += 66, i++) arbusto({ c, r, o, l }, x + ((i * 13) % 17), 529, i % 2 ? 0xff8fbc : 0xfff1e6);

  // ---- café ----
  r(0x2a1830, 150, 20, 850, 490);
  r(0x5fb3b3, 165, 34, 820, 108);
  for (let x = 172; x < 985; x += 24) r(0x6fc0bd, x, 34, 8, 108, false);
  r(0xfff1e6, 165, 118, 820, 8, false); r(0xc2508a, 165, 126, 820, 16, false);
  // piso damero
  for (let x = 165, i = 0; x < 985; x += 32, i++)
    for (let y = 142, j = 0; y < 495; y += 32, j++)
      r((i + j) % 2 ? 0xd9a0a8 : 0xfbe6dc, x, y, Math.min(32, 985 - x), Math.min(32, 495 - y), false);
  // estantes detrás de la barra
  for (const y of [70, 108]) {
    r(0x7a4a3c, 184, y, 250, 7);
    for (let x = 192, i = 0; x < 420; x += 19, i++) {
      if (y === 70) { r([0x6fe0e0, 0xff5fa2, 0xf2a65a, 0x3f8a52][i % 4], x, y - 22, 9, 22); r(0xfff1e6, x + 2, y - 28, 5, 6); }
      else r(i % 2 ? 0xfff1e6 : 0xffd6e4, x, y - 12, 11, 12);
    }
  }
  // cartel y ventanas
  r(0x2a1846, 458, 40, 188, 42);
  for (const x of [730, 800]) {
    r(0xfff1e6, x, 44, 58, 68);
    for (const [i, n] of [0x7a3b85, 0xc2508a, 0xf8a35f, 0x1d5f86].entries()) r(n, x + 5, 49 + i * 14, 48, 14, false);
    r(0xfff1e6, x + 27, 44, 4, 68, false);
  }
  // alfombra central, felpudos y puertas
  r(0x8a2f52, 640, 250, 170, 210); r(0xc2508a, 650, 260, 150, 190, false); r(0xff8fbc, 660, 270, 130, 170, false); r(0xc2508a, 668, 278, 114, 154, false);
  r(0xa9674a, 148, 298, 19, 96, false); r(0x6b3a5c, 172, 312, 40, 68);
  r(0xa9674a, 983, 288, 19, 106, false); r(0x6b3a5c, 938, 306, 38, 70);

  // ---- terraza ----
  [0x46286e, 0x7a3b85, 0xc2508a, 0xf2737a, 0xf8a35f].forEach((n, i) => r(n, 1000, i * 22, 680, 22, false));
  o(0xffe08a, 1150, 104, 34); o(0xffe9a0, 1150, 104, 26);
  for (let x = 1010, i = 0; x < 1680; x += 34, i++) r(0x5b3a8c, x, 110 - 14 - ((i * 37) % 26), 28, 40, false);
  // Hotel Aurora
  r(0x2a1846, 1300, 18, 70, 92); r(0xff5fa2, 1296, 14, 78, 6); r(0x17102c, 1312, 4, 46, 10, false);
  for (let y = 34; y < 104; y += 13) for (let x = 1308; x < 1362; x += 14) r((x + y) % 3 ? 0xffe9a0 : 0x6fe0e0, x, y, 7, 7, false);
  // mar y playa
  r(0x1d5f86, 1000, 110, 680, 75, false);
  for (let i = 0; i < 70; i++) r(0x4f9ab8, 1005 + ((i * 89) % 660), 114 + ((i * 29) % 62), 16, 2, false);
  for (let i = 0; i < 12; i++) r(0xffd08a, 1150 - 30 + ((i * 23) % 50), 113 + i * 6, 16, 2, false);
  r(0xe8c38e, 1525, 185, 90, 355, false); r(0x1d5f86, 1615, 185, 65, 355, false);
  for (let y = 185; y < 540; y += 26) { o(0xfff1e6, 1615, y + 13, 7, 15); o(0x9fe8e8, 1630, y, 3, 8); }
  for (let i = 0; i < 60; i++) r(0xc99f6c, 1532 + ((i * 41) % 70), 195 + ((i * 67) % 330), 3, 3, false);
  // deck de madera
  r(0xb98a62, 1000, 185, 525, 325, false);
  for (let y = 207, i = 0; y < 510; y += 22, i++) {
    r(0x9a6e4c, 1000, y, 525, 2, false);
    for (let x = 1020 + (i % 3) * 50; x < 1520; x += 150) r(0x9a6e4c, x, y - 20, 2, 20, false);
  }
  r(0x6b4434, 1000, 510, 525, 12);
  // barandas
  for (let x = 1002; x < 1525; x += 28) r(0xfff1e6, x, 160, 7, 28);
  r(0xfff1e6, 1000, 156, 528, 8);
  for (let y = 190; y < 505; y += 30) r(0xfff1e6, 1515, y, 10, 20);
  l(0xfff1e6, 4, 1520, 186, 1520, 510);
  // pared y puertas
  r(0x2a1830, 985, 20, 15, 268); r(0x2a1830, 985, 394, 15, 116); r(0x2a1830, 150, 20, 15, 278); r(0x2a1830, 150, 394, 15, 116);
  // cable de las luces
  c.beginPath(); c.moveTo(1004, 20);
  for (let x = 1004; x < 1520; x += 129) c.quadraticCurveTo(x + 64, 58, x + 129, 20);
  c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke();
  // postes
  for (const x of [1004, 1516]) r(0x6b4434, x - 4, 16, 8, 148);
}

// copa de palmera (textura 'n3-copa'), con el centro en (90, 80)
export function crearCopa(s: Phaser.Scene): void {
  textura(s, 'n3-copa', 180, 140, (p) => {
    const { c, o } = p;
    c.translate(90, 80);
    const rama = (dx: number, dy: number, sube: number, color: string) => {
      const mx = dx * 0.5, my = dy * 0.5 - sube;
      for (let i = 1; i <= 11; i++) {
        const t = i / 12, x = 2 * (1 - t) * t * mx + t * t * dx, y = 2 * (1 - t) * t * my + t * t * dy;
        const ang = (Math.atan2(2 * (1 - t) * my + 2 * t * (dy - my), 2 * (1 - t) * mx + 2 * t * (dx - mx)) * 180) / Math.PI;
        const largo = 27 * Math.sin(Math.PI * (0.12 + t * 0.8));
        hoja(p, x, y, largo, 4, ang + 48, color); hoja(p, x, y, largo, 4, ang - 48, color);
      }
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, my, dx, dy); c.strokeStyle = '#a8c86a'; c.lineWidth = 2.5; c.stroke();
    };
    rama(-52, -34, 26, '#1f5a44'); rama(46, -40, 24, '#1f5a44'); rama(0, -58, 6, '#1f5a44');
    rama(-70, 8, 40, '#2f7a48'); rama(70, 4, 40, '#2f7a48');
    rama(-48, 34, 34, '#47995a'); rama(52, 32, 34, '#47995a');
    for (const [x, y] of [[-9, 7], [9, 8], [0, 13]]) { o(0x6b4434, x, y, 8, 8, true); o(0xa9774e, x - 2, y - 2, 2.5); }
  });
}

export function dibujarCafe(s: Phaser.Scene): void {
  textura(s, 'n3-fondo', MUNDO, 540, fondo);
  s.add.image(0, 0, 'n3-fondo').setOrigin(0).setDepth(0);

  // pizarra y corcho
  mueble(s, 'n3-pizarra', 458, 86, 94, 52, 1, ({ r }) => {
    r(0x7a4a3c, 460, 88, 90, 48); r(0x233a34, 465, 93, 80, 38, false);
    for (const [y, w] of [[99, 54], [108, 68], [117, 46], [124, 60]]) r(0xfff1e6, 471, y, w, 2, false);
  });
  mueble(s, 'n3-corcho', 610, 86, 104, 52, 1, ({ r, o }) => {
    r(0x7a4a3c, 612, 88, 100, 48); r(0xc79a68, 617, 93, 90, 38, false);
    [[622, 97, -1], [644, 100, 1], [678, 96, -1]].forEach(([x, y]) => { r(0xfff1e6, x, y, 18, 24); r(0x8a8690, x + 2, y + 2, 14, 15, false); o(0xd8283c, x + 9, y, 3); });
  });
  // barra
  mueble(s, 'n3-barra', 190, 168, 270, 92, 256, ({ c, r, o }) => {
    r(0x7a4a3c, 200, 214, 240, 42); for (let x = 212; x < 430; x += 38) r(0x8f5c40, x, 222, 26, 28);
    r(0xff5fa2, 194, 198, 252, 18); r(0xff8fbc, 196, 200, 248, 5, false);
    r(0xd9d6d6, 204, 170, 46, 36); r(0x3a3742, 210, 180, 34, 14); o(0xff5fa2, 217, 175, 3); o(0x6fe0e0, 228, 175, 3); r(0xfff1e6, 222, 196, 10, 8);
    // torta en un solo plato, tapada con campana de vidrio
    o(0xfff1e6, 408, 199, 27, 5, true);
    r(0xe8a35a, 394, 186, 28, 12); r(0xfff1e6, 394, 191, 28, 3, false); r(0xff8fbc, 394, 183, 28, 5); o(0xd8283c, 408, 181, 3, 3, true);
    c.beginPath(); c.ellipse(408, 198, 23, 24, 0, Math.PI, Math.PI * 2);
    c.fillStyle = 'rgba(207,239,242,0.35)'; c.fill(); c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.ellipse(408, 196, 17, 18, 0, Math.PI * 1.1, Math.PI * 1.35); c.strokeStyle = '#ffffff'; c.stroke();
    o(0xfff1e6, 408, 173, 4, 3, true);
    for (const x of [268, 368]) { r(0xfff1e6, x, 196, 12, 11); o(0x6b4434, x + 6, 197, 4, 2); }
  });
  for (const [i, x] of [235, 315, 395].entries())
    mueble(s, `n3-banco${i}`, x - 16, 262, 32, 34, 292, ({ r, o }) => { r(0x9aa6b0, x - 3, 274, 6, 18); r(0x3a3742, x - 10, 289, 20, 4); o(0xd8283c, x, 272, 14, 8, true); });

  // mesas con sillas
  const mesa = (clave: string, x: number, y: number, encima: (p: Pincel) => void) =>
    mueble(s, clave, x - 60, y - 56, 120, 84, y + 16, (p) => {
      const { r, o } = p;
      o(0x241226, x, y + 18, 46, 8, false, 0.25);
      // sillas de perfil: s = -1 la de la izquierda (mira a la derecha), s = 1 la de la derecha (mira a la izquierda)
      for (const s of [-1, 1]) {
        const en = (desde: number, ancho: number) => (s < 0 ? x - desde : x + desde - ancho);
        o(0x241226, x + s * 41, y + 24, 19, 4, false, 0.25);
        r(0x5f382f, en(56, 5), y - 30, 5, 54);            // pata trasera y respaldo
        r(0x5f382f, en(34, 4), y + 6, 4, 18);             // pata delantera
        r(0x5f382f, en(54, 22), y + 16, 22, 3, false);    // travesaño
        r(0x3f4f8a, en(54, 9), y - 30, 9, 30);            // respaldo acolchado
        r(0x7d92d6, en(48, 2), y - 26, 2, 22, false);
        r(0x7a4a3c, en(57, 32), y + 5, 32, 5);            // asiento
        r(0x566ab0, en(52, 27), y - 2, 27, 8);
        r(0x7d92d6, en(50, 23), y - 1, 23, 2, false);
      }
      r(0x6b4434, x - 4, y, 8, 20); r(0x6b4434, x - 14, y + 17, 28, 5);
      o(0x9a6a48, x, y - 2, 32, 17, true); o(0xfff1e6, x, y - 6, 29, 14, true);
      encima(p);
    });
  mesa('n3-mesa1', 530, 270, ({ r }) => { for (const [dx, n] of [[-14, 0xff8fbc], [8, 0xf2a65a]]) { r(n, 530 + dx, 250, 9, 16); r(0x6fe0e0, 533 + dx, 241, 2, 10, false); } });
  mesa('n3-mesa2', 530, 420, ({ r }) => { r(0xd9d6d6, 518, 404, 14, 14); r(0x6fe0e0, 538, 412, 14, 6); });
  mesa('n3-mesa3', 725, 350, ({ c, r, o, l }) => {
    // florero con rosa
    l(0x3f8a52, 2, 713, 340, 713, 327); o(0xd8283c, 713, 325, 5, 5, true); r(0x6fe0e0, 709, 337, 9, 12);
    // taza apoyada en su plato
    o(0xfff1e6, 735, 348, 13, 5, true);
    l(0x241226, 5, 741, 339, 746, 340, 745, 345, 740, 346); l(0xfff1e6, 2, 741, 339, 746, 340, 745, 345, 740, 346);
    c.beginPath(); c.moveTo(728, 336); c.lineTo(742, 336); c.lineTo(740, 347); c.quadraticCurveTo(735, 350, 730, 347); c.closePath();
    c.fillStyle = '#fff1e6'; c.fill(); c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke();
    o(0xfff1e6, 735, 336, 7, 3, true); o(0x6b4434, 735, 336, 5, 2);
  });

  // sillón con gato
  mueble(s, 'n3-sillon', 180, 416, 190, 80, 488, ({ r }) => {
    r(0x8a2f52, 190, 430, 170, 30); for (let x = 196; x < 350; x += 42) r(0xa83a64, x, 434, 36, 22);
    r(0xc2508a, 190, 458, 170, 22); r(0x8a2f52, 182, 444, 14, 40); r(0x8a2f52, 354, 444, 14, 40);
  });
  // gato dormido hecho un ovillo
  mueble(s, 'n3-gato', 258, 430, 80, 50, 489, ({ o, l }) => {
    o(0x241226, 303, 472, 30, 5, false, 0.3);
    o(0xf2a65a, 307, 460, 23, 13, true);                                   // cuerpo
    for (const x of [303, 312, 321]) l(0xc96f2e, 3, x, 449, x + 3, 457);    // rayas
    l(0x241226, 9, 328, 463, 321, 472, 303, 473, 290, 470);                 // cola (borde)
    l(0xf2a65a, 6, 328, 463, 321, 472, 303, 473, 291, 470);
    l(0xfff1e6, 6, 295, 471, 289, 470);                                     // punta blanca
    for (const [a, b, d] of [[272, 447, -1], [292, 447, 1]]) {              // orejas
      const punta = a + d * 1;
      l(0x241226, 9, a - 3, b + 5, punta, b - 5, a + 5, b + 4);
      l(0xf2a65a, 5, a - 2, b + 5, punta, b - 2, a + 4, b + 4);
      o(0xff8fbc, a + 1, b + 1, 2);
    }
    o(0xf2a65a, 283, 458, 14, 12, true);                                    // cabeza
    for (const x of [279, 283, 287]) l(0xc96f2e, 2, x, 447, x, 452);
    o(0xfff1e6, 283, 464, 8, 5);                                            // hocico
    l(0x241226, 2, 273, 457, 276, 459, 279, 457); l(0x241226, 2, 287, 457, 290, 459, 293, 457); // ojos cerrados
    o(0xd8607a, 283, 461, 2, 1.5); l(0x241226, 1, 280, 464, 281.5, 465, 283, 463, 284.5, 465, 286, 464);
    for (const d of [-1, 1]) { l(0xfff1e6, 1, 283 + d * 9, 463, 283 + d * 18, 461); l(0xfff1e6, 1, 283 + d * 9, 465, 283 + d * 17, 467); }
  });
  // rocola
  mueble(s, 'n3-rocola', 851, 82, 88, 136, 214, ({ c, r, o, l }) => {
    const arco = (x: number, y: number, ancho: number, base: number, color: string, borde = true) => {
      c.beginPath(); c.moveTo(x, base); c.lineTo(x, y + ancho / 2); c.arc(x + ancho / 2, y + ancho / 2, ancho / 2, Math.PI, 0); c.lineTo(x + ancho, base); c.closePath();
      c.fillStyle = color; c.fill();
      if (borde) { c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke(); }
    };
    o(0x241226, 895, 213, 44, 5, false, 0.3);
    r(0x3a2030, 859, 205, 12, 9); r(0x3a2030, 919, 205, 12, 9);
    arco(855, 86, 80, 208, '#8a2f52');                   // mueble de madera
    arco(859, 90, 72, 205, '#e8c36a');                   // cromado
    arco(862, 93, 66, 205, '#ff5fa2');                   // tubos de luz
    arco(870, 101, 50, 205, '#e8c36a');
    arco(873, 104, 44, 148, '#2a1846');                  // vidrio
    o(0x17131d, 895, 128, 17, 17, true); for (const rad of [13, 9]) { c.beginPath(); c.arc(895, 128, rad, 0, Math.PI * 2); c.strokeStyle = '#4a4458'; c.lineWidth = 1; c.stroke(); }
    o(0xff5fa2, 895, 128, 6); o(0xfff1e6, 895, 128, 2);
    l(0xd9d6d6, 2, 912, 114, 909, 126, 902, 133); o(0xd9d6d6, 912, 114, 3);
    l(0xfff1e6, 2, 878, 124, 881, 114, 888, 108);        // brillo del vidrio
    r(0xfff1e6, 871, 150, 48, 18);                       // lista de canciones
    for (let y = 153; y < 166; y += 5) { r(0xc2508a, 875, y, 17, 2, false); r(0x46286e, 898, y, 17, 2, false); }
    r(0x22202a, 871, 170, 48, 8); for (let x = 875, i = 0; x < 916; x += 8, i++) r([0x6fe0e0, 0xffe38a, 0xff5fa2][i % 3], x, 172, 5, 4, false);
    r(0x46286e, 871, 180, 48, 25);                       // parlante
    for (let a = -75; a <= 75; a += 25) l(0xe8c36a, 2, 895, 205, 895 + Math.sin((a * Math.PI) / 180) * 23, 205 - Math.cos((a * Math.PI) / 180) * 23);
    o(0xe8c36a, 895, 204, 7, 6, true);
  });
  mueble(s, 'n3-planta1', 915, 406, 80, 76, 472, (p) => planta(p, 955, 448));
  mueble(s, 'n3-planta2', 160, 116, 80, 76, 178, (p) => planta(p, 200, 158));
  mueble(s, 'n3-planta3', 548, 108, 80, 76, 172, (p) => planta(p, 588, 150));
  // flamenco decorativo
  mueble(s, 'n3-flamenco', 938, 168, 46, 94, 256, ({ c, o, l, r }) => {
    c.translate(8, 0);
    r(0x46286e, 938, 248, 34, 10); l(0xff5fa2, 3, 954, 248, 954, 220); l(0xff5fa2, 3, 960, 222, 968, 232, 958, 238);
    o(0xff5fa2, 952, 214, 17, 11, true); l(0xff8fbc, 6, 942, 212, 938, 196, 950, 184); o(0xff8fbc, 952, 184, 7, 7, true); l(0x22202a, 4, 957, 186, 964, 191);
  });

  // ---- terraza ----
  const sombrilla = (clave: string, x: number, y: number, n: number) =>
    mueble(s, clave, x - 60, y - 110, 120, 140, y + 14, ({ c, r, o }) => {
      o(0x241226, x, y + 16, 40, 8, false, 0.25);
      r(0x6b4434, x - 3, y - 76, 6, 94); o(0xfff1e6, x, y - 2, 30, 14, true); r(0xff8fbc, x + 6, y - 18, 9, 14);
      c.save(); c.beginPath(); c.moveTo(x - 56, y - 66); c.quadraticCurveTo(x, y - 136, x + 56, y - 66); c.closePath(); c.clip();
      for (let i = 0; i < 8; i++) r(i % 2 ? n : 0xfff1e6, x - 56 + i * 14, y - 110, 14, 50, false);
      c.restore();
      c.beginPath(); c.moveTo(x - 56, y - 66); c.quadraticCurveTo(x, y - 136, x + 56, y - 66); c.closePath(); c.strokeStyle = '#241226'; c.lineWidth = 2; c.stroke();
    });
  sombrilla('n3-sombrilla1', 1110, 300, 0xff5fa2);
  sombrilla('n3-sombrilla2', 1130, 450, 0x3f9d9d);
  sombrilla('n3-sombrilla3', 1340, 460, 0xf2a65a);
  // palmera en cantero (la copa va aparte para que se meza)
  mueble(s, 'n3-palmera', 1210, 190, 110, 170, 352, (p) => {
    const { r, o, l } = p;
    o(0x241226, 1265, 353, 46, 7, false, 0.28);
    // tronco curvo en anillos que se afinan
    for (let i = 0; i < 12; i++) {
      const y = 320 - i * 10, ancho = 22 - i * 0.7, x = 1265 - Math.sin((i / 11) * Math.PI) * 7;
      r(0x8a5a3c, x - ancho / 2, y, ancho, 12);
      r(0xb07a4e, x - ancho / 2 + 2, y + 2, ancho * 0.4, 8, false);
      r(0x6b4230, x + ancho / 2 - 5, y + 2, 4, 9, false);
      l(0x4a2c24, 2, x - ancho / 2 + 1, y + 3, x, y + 7, x + ancho / 2 - 1, y + 3);
    }
    // cantero con azulejos, tierra y pastito
    r(0xc0643c, 1228, 328, 74, 24); r(0xf0a070, 1224, 322, 82, 9); r(0xfff1e6, 1229, 337, 72, 8, false);
    for (let x = 1232; x < 1296; x += 12) r(0x3f9d9d, x, 338, 6, 6, false);
    for (let i = 0; i < 16; i++) hoja(p, 1232 + i * 4.4, 323, 8 + (i % 3) * 3, 3, -130 + ((i * 37) % 80), i % 2 ? '#47995a' : '#6cbc6e');
    flor(p, 1236, 318, 0xff5fa2); flor(p, 1292, 317, 0xfff1e6);
    // sobre atado al tronco
    r(0xd8283c, 1252, 287, 24, 3, false); r(0xfff1e6, 1257, 291, 16, 12); l(0xc2508a, 1, 1257, 291, 1265, 298, 1273, 291);
  });
  crearCopa(s);
  const copa = s.add.image(1265, 208, 'n3-copa').setOrigin(0.5, 80 / 140).setDepth(353);
  s.tweens.add({ targets: copa, angle: { from: -2, to: 2 }, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  mueble(s, 'n3-catalejo', 1380, 160, 70, 76, 228, ({ l, r, o }) => {
    l(0x3a3742, 4, 1400, 226, 1412, 196, 1424, 226); l(0x3a3742, 4, 1412, 196, 1412, 228);
    l(0xe8c36a, 12, 1398, 200, 1432, 180); o(0x6fe0e0, 1434, 179, 6, 7, true); r(0x22202a, 1392, 198, 8, 8);
  });
  mueble(s, 'n3-tablas', 1450, 360, 66, 116, 468, ({ r, o }) => {
    for (const [x, n] of [[1464, 0x6fe0e0], [1486, 0xff5fa2], [1506, 0xffe38a]]) { o(n, x, 418, 9, 48, true); r(0xfff1e6, x - 2, 380, 4, 76, false); }
    r(0x6b4434, 1452, 450, 62, 10);
  });

  // moto Corven Triax 150, el mismo dibujo de la muestra
  textura(s, 'n3-moto', 96, 72, ({ c }) => dibujarTriax(c));
  s.add.ellipse(73, 293, 128, 10, 0x241226, 0.3).setDepth(289);
  s.add.image(1, 192, 'n3-moto').setOrigin(0).setScale(1.5).setDepth(292);
  mueble(s, 'n3-cartel', 76, 408, 56, 74, 478, ({ r, o }) => { r(0x6b4434, 100, 440, 6, 36); r(0x2a1846, 80, 412, 46, 32); o(0xff5fa2, 103, 424, 7); r(0xfff1e6, 90, 434, 26, 3, false); o(0x241226, 103, 477, 12, 3, false, 0.3); });
}

// Detalles con movimiento: neón, vapor, notas, luces, olas y gaviotas
export function animarCafe(s: Phaser.Scene): void {
  const neon = s.add.text(552, 61, 'CAFÉ FLAMINGO', { fontFamily: 'monospace', fontSize: '22px', fontStyle: 'bold', color: '#ffb3d4', resolution: 2 })
    .setOrigin(0.5).setShadow(0, 0, '#ff2f8f', 12, true, true).setDepth(1);
  s.tweens.add({ targets: neon, alpha: 0.7, duration: 900, yoyo: true, repeat: -1 });
  s.add.text(103, 424, '🏍', { fontSize: '14px' }).setOrigin(0.5).setDepth(479);
  s.add.text(1335, 9, 'AURORA', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#6fe0e0', resolution: 3 }).setOrigin(0.5).setDepth(1);

  // lucecitas
  for (let i = 0; i <= 32; i++) {
    const t = (i % 8) / 8, x = 1004 + i * 16.1;
    const luz = s.add.circle(x, 22 + 76 * t * (1 - t), 3, [0xffe38a, 0xff8fbc, 0x6fe0e0][i % 3]).setDepth(1);
    s.tweens.add({ targets: luz, alpha: 0.35, duration: 500 + (i % 5) * 160, yoyo: true, repeat: -1 });
  }
  // luz cálida
  for (const [x, y] of [[320, 250], [720, 340], [1250, 330]])
    for (const rad of [110, 75, 40]) s.add.circle(x, y, rad, 0xffc070, 0.045).setDepth(1400);
  // vapor y notas musicales
  const subir = (x: number, y: number, texto: string, color: string, cada: number) =>
    s.time.addEvent({ delay: cada, loop: true, callback: () => {
      const t = s.add.text(x + Phaser.Math.Between(-8, 8), y, texto, { fontSize: '15px', color }).setOrigin(0.5).setDepth(1300);
      s.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 1400, onComplete: () => t.destroy() });
    } });
  subir(227, 172, '~', '#ffffff', 650);
  subir(732, 328, '~', '#ffffff', 800);
  subir(895, 90, '♪', '#ffe38a', 700);
  // rocola: burbujas en los tubos y un brillo girando en el disco
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? 924 : 866;
    const b = s.add.circle(x, 200, 2.5, 0xfff1e6, 0.9).setDepth(215);
    s.tweens.add({ targets: b, y: 132, alpha: 0.2, duration: 1600, delay: i * 210, repeat: -1 });
  }
  const brillo = s.add.circle(895, 118, 1.5, 0xfff1e6).setDepth(215);
  s.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 1800, repeat: -1, onUpdate: (t) => brillo.setPosition(895 + Math.cos(t.getValue()!) * 11, 128 + Math.sin(t.getValue()!) * 11) });
  subir(286, 438, 'z', '#ffffff', 1500);
  // olas y reflejos
  for (let i = 0; i < 16; i++) {
    const ola = s.add.rectangle(1020 + ((i * 131) % 640), 118 + ((i * 17) % 34), 22, 2, 0x9fe8e8).setDepth(1);
    s.tweens.add({ targets: ola, x: ola.x + 18, alpha: 0.1, duration: 1100 + (i % 4) * 250, yoyo: true, repeat: -1 });
  }
  for (let y = 200; y < 530; y += 55) {
    const espuma = s.add.ellipse(1616, y, 10, 40, 0xfff1e6, 0.8).setDepth(1);
    s.tweens.add({ targets: espuma, x: 1602, alpha: 0.2, duration: 1500, delay: y * 3, yoyo: true, repeat: -1 });
  }
  for (const [i, y] of [34, 62, 48].entries()) {
    const g = s.add.text(1030 + i * 200, y, 'ᨓ', { fontSize: '16px', color: '#fff1e6' }).setDepth(1);
    s.tweens.add({ targets: g, x: g.x + 180, y: y - 12, duration: 7000 + i * 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
