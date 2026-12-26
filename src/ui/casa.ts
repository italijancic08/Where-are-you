// Escenario del nivel 1: la casa de Zoe. Las posiciones coinciden con las cosas de Nivel1.ts.
import Phaser from 'phaser';
import { ANCHO } from '../config/juego';
import { arbusto, crearCopa, flor, hoja, mueble, pincel, planta, textura } from './cafe';

type Pincel = ReturnType<typeof pincel>;
const BORDE = '#241226';

// rectángulo de esquinas redondeadas con borde
function caja({ c }: Pincel, color: string, x: number, y: number, w: number, h: number, radio = 6) {
  c.beginPath(); c.roundRect(x, y, w, h, radio); c.fillStyle = color; c.fill();
  c.strokeStyle = BORDE; c.lineWidth = 2; c.stroke();
}
function corazon({ o, l }: Pincel, x: number, y: number, n: number) {
  o(n, x - 2.5, y, 3); o(n, x + 2.5, y, 3); l(n, 3, x - 4, y + 1, x, y + 6, x + 4, y + 1);
}

function fondo(p: Pincel) {
  const { c, r, o, l } = p;
  // jardín con pastito y flores
  r(0x2f4a3c, 0, 0, ANCHO, 540, false);
  for (let i = 0; i < 260; i++) {
    const x = (i * 37) % 836, y = (i * 83) % 540;
    l([0x3f6348, 0x4f7a52, 0x3f6348][i % 3], 2, x - 3, y - 4, x, y + 2, x + 3, y - 4);
  }
  for (let i = 0; i < 24; i++) flor(p, 12 + ((i * 53) % 126), 160 + ((i * 97) % 150), [0xff8fbc, 0xfff1e6, 0xc9a0ff][i % 3]);
  // vereda y calle
  r(0x8d7d9c, 838, 0, 40, 540, false); for (let y = 0; y < 540; y += 36) r(0x7d6e8c, 838, y, 40, 2, false);
  r(0x3c3358, 878, 0, 82, 540, false); r(0xfff1e6, 877, 0, 3, 540, false);
  for (let y = 20; y < 540; y += 60) r(0xd9a05a, 916, y, 5, 28, false);

  // muros, pared del fondo con empapelado y piso de tablas
  r(0x2a1830, 150, 26, 660, 478);
  r(0xd9a7a0, 165, 40, 630, 75, false);
  for (let x = 174; x < 795; x += 18) r(0xe3b6ae, x, 40, 6, 62, false);
  r(0xfff1e6, 165, 101, 630, 3, false); r(0xb9807c, 165, 104, 630, 11, false);
  r(0xa9674a, 165, 115, 630, 376, false);
  for (let y = 115, i = 0; y < 491; y += 22, i++) {
    r(i % 2 ? 0xa26244 : 0xae6c4e, 165, y, 630, Math.min(22, 491 - y), false);
    r(0x8a5238, 165, y, 630, 2, false);
    for (let x = 190 + ((i * 71) % 130); x < 790; x += 130) r(0x8a5238, x, y, 2, Math.min(22, 491 - y), false);
  }
  // ventanas con atardecer y cortinas
  for (const x of [200, 470]) {
    r(0xfff1e6, x, 46, 80, 54);
    for (const [i, n] of [0x7a3b85, 0xc2508a, 0xf8a35f].entries()) r(n, x + 5, 51 + i * 11, 70, 11, false);
    r(0x46286e, x + 5, 80, 70, 15, false); r(0xfff1e6, x + 38, 46, 4, 54, false);
    for (const lado of [0, 1]) {
      const cx = lado ? x + 80 : x, s = lado ? -1 : 1;
      c.beginPath(); c.moveTo(cx - s * 6, 44); c.lineTo(cx + s * 22, 44); c.quadraticCurveTo(cx + s * 4, 72, cx + s * 14, 104); c.lineTo(cx - s * 6, 104); c.closePath();
      c.fillStyle = '#c2508a'; c.fill(); c.strokeStyle = BORDE; c.lineWidth = 2; c.stroke();
      r(0xffe38a, cx + (lado ? -10 : 2), 74, 8, 4);
    }
    r(0x6b3a3c, x - 10, 42, 100, 4);
  }
  // cuadritos y repisa con libros
  r(0x7a4a3c, 402, 58, 30, 36); r(0xfff1e6, 406, 62, 22, 28, false); corazon(p, 417, 73, 0xd8283c);
  r(0x7a4a3c, 440, 66, 24, 24); r(0x6fe0e0, 443, 69, 18, 18, false); o(0xffe08a, 452, 76, 5); r(0x3f8a52, 443, 80, 18, 7, false);
  r(0x6b3a3c, 556, 82, 40, 5);
  for (const [i, n] of [0x6fe0e0, 0xff5fa2, 0xf2a65a, 0x9b7bd0].entries()) r(n, 560 + i * 8, 64 + (i % 2) * 4, 7, 18 - (i % 2) * 4);
  // cablecito de las luces
  c.beginPath(); c.moveTo(292, 46); c.quadraticCurveTo(375, 70, 462, 46); c.strokeStyle = BORDE; c.lineWidth = 1.5; c.stroke();

  // alfombra del dormitorio y felpudo del living
  const alfombra = (x: number, y: number, w: number, h: number, a: number, b: number) => {
    for (let fy = y + 6; fy < y + h - 4; fy += 7) { r(0xfff1e6, x - 8, fy, 8, 2, false); r(0xfff1e6, x + w, fy, 8, 2, false); }
    r(a, x, y, w, h); r(b, x + 8, y + 8, w - 16, h - 16, false); r(a, x + 13, y + 13, w - 26, h - 26, false);
    for (let dx = x + 34; dx < x + w - 24; dx += 30) l(b, 2, dx, y + h / 2 - 10, dx + 10, y + h / 2, dx, y + h / 2 + 10, dx - 10, y + h / 2, dx, y + h / 2 - 10);
  };
  alfombra(330, 225, 190, 90, 0xb8577e, 0xf0a0c0);
  alfombra(262, 345, 162, 110, 0xd9a066, 0xfbe0b0);

  // baño
  r(0x2a1830, 600, 40, 195, 200); r(0x8fa0c8, 612, 40, 183, 188, false);
  for (let x = 612, i = 0; x < 795; x += 23, i++) for (let y = 40, j = 0; y < 228; y += 23, j++)
    r((i + j) % 2 ? 0x97a9d2 : 0x8798c0, x, y, Math.min(23, 795 - x), Math.min(23, 228 - y), false);
  r(0x7889b4, 612, 40, 183, 62, false); r(0xfff1e6, 612, 100, 183, 4, false);
  // espejo, lavatorio con pie y repisa, contra la pared del fondo
  o(0xe8c36a, 646, 66, 17, 21, true); o(0xbfeaf4, 646, 66, 13, 17); l(0xfff1e6, 2, 639, 66, 649, 54);
  o(0x241226, 646, 134, 20, 4, false, 0.25);
  caja(p, '#f4f4f8', 640, 108, 12, 26, 3); caja(p, '#f4f4f8', 622, 92, 48, 20, 8); o(0xb8c8e0, 646, 99, 14, 4); r(0x9aa6b0, 643, 87, 6, 10);
  r(0x6b3a3c, 667, 76, 18, 3); r(0xff8fbc, 669, 64, 5, 12); r(0x6fe0e0, 677, 62, 5, 14);
  // inodoro contra la pared
  o(0x241226, 696, 140, 18, 5, false, 0.25);
  caja(p, '#f4f4f8', 679, 82, 34, 24, 4); r(0x9aa6b0, 692, 86, 8, 3);
  caja(p, '#f4f4f8', 687, 124, 18, 16, 3); o(0xf4f4f8, 696, 120, 16, 15, true); o(0xb8c8e0, 696, 120, 9, 9);
  // ducha y toalla colgadas en la pared
  r(0x9aa6b0, 764, 56, 4, 46); r(0x9aa6b0, 752, 54, 16, 4); o(0x9aa6b0, 752, 60, 6, 4, true);
  r(0x9aa6b0, 720, 62, 28, 3); r(0x6fe0e0, 723, 64, 22, 30); r(0xfff1e6, 723, 82, 22, 4, false);
  // bañera apoyada contra la pared derecha
  o(0x241226, 763, 222, 32, 5, false, 0.25);
  caja(p, '#f4f4f8', 734, 108, 58, 114, 18); caja(p, '#8fd6f0', 741, 118, 44, 94, 14);
  for (const [x, y, rad] of [[750, 130, 9], [763, 125, 10], [776, 132, 8], [757, 140, 6], [774, 202, 8], [762, 205, 6]]) o(0xfff1e6, x, y, rad);
  o(0xffd23a, 761, 172, 11, 8, true); o(0xffd23a, 768, 162, 6, 6, true); r(0xf28a2a, 773, 162, 6, 3, false); o(0x241226, 769, 160, 1);
  // alfombrita al lado de la bañera
  caja(p, '#ff8fbc', 696, 174, 32, 26, 8); for (let y = 180; y < 196; y += 7) r(0xfff1e6, 700, y, 24, 2, false);
  // tabique del baño
  r(0x2a1830, 600, 40, 12, 200, false); r(0x2a1830, 600, 228, 195, 12, false);

  // piso de la cocina
  for (let x = 660, i = 0; x < 795; x += 27, i++) for (let y = 250, j = 0; y < 491; y += 27, j++)
    r((i + j) % 2 ? 0xc9c2b6 : 0xe6ded0, x, y, Math.min(27, 795 - x), Math.min(27, 491 - y), false);
  r(0x8a5238, 658, 250, 3, 241, false);

  // puerta de calle con felpudo
  r(0xc79a68, 446, 470, 68, 17); for (let x = 452; x < 510; x += 9) r(0xa87c50, x, 473, 3, 11, false);
  r(0x6b3a3c, 445, 488, 70, 18); r(0x7a4a3c, 451, 492, 24, 10); r(0x7a4a3c, 481, 492, 14, 10); o(0xf4c542, 503, 497, 3, 3, true);
  // cantero de flores junto a la casa
  for (let x = 180, i = 0; x < 800; x += 58, i++) if (x < 420 || x > 540) arbusto(p, x, 521, i % 2 ? 0xff8fbc : 0xfff1e6);
}

// árbol de copa redonda con flores
function arbol(p: Pincel, x: number, y: number) {
  const { r, o, l } = p;
  o(0x241226, x, y + 62, 34, 8, false, 0.3);
  r(0x6b4434, x - 7, y, 14, 62); r(0x8a5a3c, x - 4, y + 2, 4, 56, false);
  l(0x6b4434, 6, x, y + 24, x - 20, y); l(0x6b4434, 6, x, y + 18, x + 20, y - 4);
  for (const [dx, dy, rad] of [[-30, -4, 24], [30, -6, 24], [0, -30, 30], [-18, -26, 22], [20, -28, 22], [0, -2, 28]]) o(0x9a3c6e, x + dx, y + dy, rad, rad, true);
  for (const [dx, dy, rad] of [[-26, -12, 17], [22, -16, 18], [-2, -38, 21], [-4, -12, 20]]) o(0xd8609a, x + dx, y + dy, rad);
  // florcitas repartidas en espiral por toda la copa
  for (let i = 1; i <= 16; i++) {
    const rad = Math.sqrt(i / 16), ang = i * 2.4;
    flor(p, x + Math.round(Math.cos(ang) * rad * 42), y - 18 + Math.round(Math.sin(ang) * rad * 30), i % 3 ? 0xf59ac0 : 0xfff1e6);
  }
  for (const [dx, dy] of [[-44, 60], [30, 64], [-12, 70], [46, 56]]) o(0xf59ac0, x + dx, y + dy, 3, 2);
}

// Contorno amarillo que sigue la silueta de un mueble (sin contar su sombra)
export function contorno(s: Phaser.Scene, clave: string): string {
  const k = `${clave}-borde`;
  if (s.textures.exists(k)) return k;
  const origen = s.textures.get(clave).getSourceImage() as HTMLCanvasElement;
  const lienzo = () => { const l = document.createElement('canvas'); l.width = origen.width + 8; l.height = origen.height + 8; return l; };
  const forma = lienzo(), f = forma.getContext('2d')!;
  f.drawImage(origen, 4, 4);
  const datos = f.getImageData(0, 0, forma.width, forma.height);
  for (let i = 3; i < datos.data.length; i += 4) datos.data[i] = datos.data[i] > 180 ? 255 : 0;
  f.putImageData(datos, 0, 0);
  const t = s.textures.createCanvas(k, forma.width, forma.height)!, c = t.getContext();
  for (let a = 0; a < 16; a++) c.drawImage(forma, Math.round(Math.cos((a * Math.PI) / 8) * 3), Math.round(Math.sin((a * Math.PI) / 8) * 3));
  c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffe38a'; c.fillRect(0, 0, forma.width, forma.height);
  c.globalCompositeOperation = 'destination-out'; c.drawImage(forma, 0, 0);
  t.refresh().setFilter(Phaser.Textures.FilterMode.NEAREST);
  return k;
}

export function dibujarCasa(s: Phaser.Scene): void {
  textura(s, 'n1-fondo', ANCHO, 540, fondo);
  s.add.image(0, 0, 'n1-fondo').setOrigin(0).setDepth(0);
  // cada mueble se ordena por su línea de apoyo
  const poner = (clave: string, x: number, y: number, w: number, h: number, base: number, dibujar: (p: Pincel) => void) =>
    mueble(s, clave, x, y, w, h, base, dibujar).setDepth(base / 100);

  poner('n1-cama', 172, 90, 132, 178, 262, (p) => {
    const { r, o, l } = p;
    o(0x241226, 240, 260, 64, 6, false, 0.25);
    caja(p, '#7a4a3c', 178, 96, 119, 36, 14); caja(p, '#9a6248', 188, 102, 99, 22, 9); corazon(p, 237, 109, 0xff8fbc);
    caja(p, '#7a4a3c', 180, 118, 115, 138, 8);
    caja(p, '#fff1e6', 186, 122, 103, 126, 8);
    for (const x of [191, 241]) { caja(p, '#ffd6e4', x, 127, 43, 27, 10); l(0xfff1e6, 2, x + 8, 134, x + 24, 132); }
    caja(p, '#e2668f', 186, 164, 103, 84, 8);
    r(0xfff1e6, 187, 164, 101, 13); r(0xff8fbc, 187, 177, 101, 4, false);
    for (let y = 192, i = 0; y < 244; y += 19, i++) for (let x = 200 + (i % 2) * 12; x < 282; x += 25) corazon(p, x, y, 0xffb3d4);
    caja(p, '#7a4a3c', 178, 244, 119, 16, 6); r(0x9a6248, 190, 249, 95, 3, false);
    // osito
    for (const x of [255, 273]) o(0xb8834f, x, 147, 6, 6, true);
    o(0xc9945c, 264, 155, 11, 10, true); o(0xc9945c, 264, 170, 10, 9, true); o(0xf0d0a0, 264, 158, 5, 4);
    o(0x241226, 260, 152, 1.5); o(0x241226, 268, 152, 1.5); o(0x241226, 264, 156, 2); r(0xd8283c, 258, 163, 12, 3, false);
  });

  poner('n1-ropero', 310, 54, 92, 108, 155, (p) => {
    const { r, o, l } = p;
    o(0x241226, 355, 156, 44, 5, false, 0.25);
    r(0x3a2030, 322, 149, 8, 9); r(0x3a2030, 380, 149, 8, 9);
    r(0x7a4a3c, 318, 66, 75, 85); caja(p, '#8f5c40', 312, 57, 87, 13, 4); r(0x5f382f, 318, 142, 75, 9);
    for (const x of [322, 357]) { r(0x8f5c40, x, 73, 32, 66); r(0x9a6a48, x + 4, 78, 24, 56, false); }
    r(0xbfeaf4, 362, 80, 22, 44); l(0xfff1e6, 2, 366, 100, 378, 86); l(0xfff1e6, 2, 370, 112, 380, 100);
    for (const y of [82, 90, 98]) l(0x6b3a3c, 2, 328, y, 348, y);
    for (const x of [350, 361]) o(0xe8c36a, x, 112, 3, 3, true);
    l(0xff5fa2, 3, 327, 112, 331, 130); l(0xff5fa2, 3, 331, 112, 327, 130);
  });

  poner('n1-escritorio', 424, 68, 134, 94, 155, (p) => {
    const { r, o, l } = p;
    o(0x241226, 490, 156, 64, 5, false, 0.25);
    r(0x5f382f, 434, 128, 8, 28); r(0x5f382f, 538, 128, 8, 28);
    r(0x7a4a3c, 500, 126, 46, 28); for (const y of [131, 143]) { r(0x8f5c40, 504, y, 38, 9); o(0xe8c36a, 523, y + 4, 2); }
    caja(p, '#a8714f', 428, 108, 124, 20, 4); r(0xc08a64, 431, 111, 118, 3, false);
    // notebook con foto de los dos
    caja(p, '#22202a', 462, 77, 54, 35, 4); r(0x6fe0e0, 466, 81, 46, 27, false); r(0x46286e, 466, 98, 46, 10, false);
    o(0x241226, 482, 93, 5); o(0x241226, 494, 92, 5); r(0xfff1e6, 478, 97, 9, 9, false); r(0x22202a, 490, 96, 9, 10, false); corazon(p, 504, 86, 0xff5fa2);
    caja(p, '#d9d6d6', 460, 113, 58, 11, 3); for (let x = 465; x < 512; x += 6) r(0x8a8690, x, 116, 3, 4, false);
    // velador, taza y libros
    r(0x3a3742, 434, 106, 16, 5); l(0x3a3742, 3, 442, 106, 436, 92, 446, 84); caja(p, '#ffd23a', 438, 78, 20, 12, 5); o(0xffe9a0, 448, 93, 11, 6, false, 0.5);
    r(0xfff1e6, 524, 104, 10, 12); l(0xfff1e6, 2, 534, 107, 538, 110, 534, 113); corazon(p, 529, 108, 0xd8283c);
    r(0x6fe0e0, 538, 98, 12, 5); r(0xff5fa2, 536, 103, 16, 5); r(0xf2a65a, 537, 93, 14, 5);
  });

  poner('n1-sofa', 172, 314, 80, 156, 460, (p) => {
    const { r, o, l } = p;
    o(0x241226, 214, 460, 38, 7, false, 0.25);
    caja(p, '#31407a', 176, 326, 30, 138, 12);
    caja(p, '#3f4f8a', 190, 330, 52, 130, 8);
    for (const y of [344, 396]) { caja(p, '#566ab0', 198, y, 42, 50, 9); l(0x7d92d6, 2, 205, y + 8, 232, y + 8); o(0x31407a, 219, y + 26, 2.5); }
    caja(p, '#46589a', 180, 319, 66, 26, 11); caja(p, '#46589a', 180, 440, 66, 26, 11);
    r(0x7d92d6, 192, 324, 42, 3, false); r(0x7d92d6, 192, 445, 42, 3, false);
    // almohadones y manta
    p.c.save(); p.c.translate(207, 358); p.c.rotate(-0.25); caja(p, '#ff8fbc', -13, -13, 26, 26, 8); corazon(p, 0, -3, 0xfff1e6); p.c.restore();
    p.c.save(); p.c.translate(207, 428); p.c.rotate(0.3); caja(p, '#ffd23a', -12, -12, 24, 24, 8); l(0xf2a65a, 2, -7, -7, 7, 7); l(0xf2a65a, 2, 7, -7, -7, 7); p.c.restore();
    caja(p, '#fff1e6', 182, 376, 20, 36, 5); for (let y = 382; y < 410; y += 8) r(0x6fb8b8, 184, y, 16, 3, false);
  });

  poner('n1-mesa', 282, 346, 118, 88, 425, (p) => {
    const { r, o, l } = p;
    o(0x241226, 340, 424, 58, 7, false, 0.25);
    for (const x of [293, 379]) r(0x5f382f, x, 398, 8, 27);
    caja(p, '#7a4a3c', 290, 392, 100, 19, 6); caja(p, '#a8714f', 288, 362, 104, 37, 9);
    l(0xbf8a62, 1, 298, 372, 336, 369, 380, 374); l(0xbf8a62, 1, 296, 390, 344, 393, 382, 388);
    // revista, control y taza
    r(0xff8fbc, 316, 370, 24, 17); r(0xfff1e6, 319, 373, 18, 3, false); corazon(p, 328, 379, 0xfff1e6);
    caja(p, '#22202a', 345, 383, 30, 10, 3); o(0xd8283c, 350, 388, 2); for (let x = 358; x < 372; x += 5) r(0x9aa6b0, x, 386, 3, 3, false);
    r(0xfff1e6, 299, 374, 11, 13); l(0xfff1e6, 2, 310, 377, 314, 380, 310, 383); o(0x6b4434, 304, 375, 4.5, 2);
    // florero
    l(0x3f8a52, 2, 368, 370, 364, 354); l(0x3f8a52, 2, 369, 370, 376, 357);
    flor(p, 364, 352, 0xff5fa2); flor(p, 376, 356, 0xfff1e6); caja(p, '#6fe0e0', 362, 364, 13, 15, 5);
  });

  // heladera de perfil, derecha, con las puertas mirando a la izquierda (hacia la cocina)
  poner('n1-heladera', 726, 242, 72, 114, 350, (p) => {
    const { r, o, l } = p;
    o(0x241226, 764, 348, 32, 5, false, 0.25);
    r(0x3a3742, 745, 343, 8, 8); r(0x3a3742, 782, 343, 8, 8);
    // manijas que sobresalen al frente
    caja(p, '#7a8690', 733, 262, 7, 18, 2); caja(p, '#7a8690', 733, 292, 7, 28, 2);
    // puertas: congelador arriba y heladera abajo
    caja(p, '#f6fafc', 738, 248, 11, 36, 4); caja(p, '#f6fafc', 738, 286, 11, 60, 4);
    // costado del mueble, con su tapa y la rejilla del motor
    caja(p, '#dbe3e8', 748, 248, 45, 98, 4);
    r(0xf6fafc, 750, 250, 41, 9, false); r(0xc5d0d8, 783, 259, 8, 85, false); l(0xc5d0d8, 1, 750, 260, 790, 260);
    for (let y = 324; y < 340; y += 5) r(0x9aa6b0, 758, y, 24, 2, false);
    // un par de imanes en el costado
    corazon(p, 764, 276, 0xd8283c); o(0x6fe0e0, 776, 290, 3, 3, true);
  });

  poner('n1-mesada', 728, 344, 68, 148, 480, (p) => {
    const { r, o, l } = p;
    p.c.translate(-4, 0); // que no se meta en la pared
    caja(p, '#5ea3a3', 740, 360, 55, 122, 4);
    for (const y of [398, 440]) { r(0x6fb8b8, 745, y, 22, 36); r(0xfff1e6, 760, y + 10, 3, 16, false); }
    caja(p, '#f0e6d8', 738, 356, 59, 124, 4); r(0xd8cbb8, 742, 360, 4, 116, false);
    // anafe con olla
    r(0x3a3742, 749, 366, 42, 46); for (const [x, y] of [[760, 377], [780, 377], [760, 400], [780, 400]]) { o(0x17131d, x, y, 8); o(0x8a8690, x, y, 4); }
    o(0xd8283c, 768, 386, 14, 14, true); o(0xf06a6a, 768, 384, 9, 9); o(0xfff1e6, 768, 384, 3); r(0x22202a, 781, 383, 13, 5);
    // bacha y tabla con pan
    caja(p, '#b8c8d0', 752, 420, 34, 28, 8); o(0x8a98a4, 769, 436, 4); l(0x6a7884, 4, 790, 428, 778, 430);
    caja(p, '#c79a68', 748, 454, 40, 22, 4); o(0xe0a85a, 764, 464, 12, 7, true); l(0xf6d090, 2, 758, 462, 762, 466); l(0xf6d090, 2, 766, 460, 770, 464);
  });

  // plantas (la de la carta es la de abajo)
  poner('n1-maceta', 554, 408, 84, 80, 478, (pi) => planta(pi, 595, 450));
  poner('n1-planta1', 154, 252, 80, 76, 318, (pi) => planta(pi, 192, 291));
  poner('n1-planta2', 540, 86, 80, 76, 154, (pi) => planta(pi, 580, 126));

  // jardín: árbol florecido, arbustos y palmera
  textura(s, 'n1-arbol', 130, 150, (p) => arbol(p, 65, 72));
  s.add.image(68, 92, 'n1-arbol').setOrigin(0.5, 72 / 150).setDepth(1.6);
  textura(s, 'n1-jardin', 150, 540, (p) => {
    for (const [x, y, n] of [[24, 196, 0xff8fbc], [122, 250, 0xfff1e6], [30, 300, 0xc9a0ff], [118, 500, 0xff8fbc], [28, 505, 0xfff1e6], [120, 30, 0xc9a0ff]]) arbusto(p, x, y, n);
    const { r, o, l } = p;
    o(0x241226, 80, 476, 28, 7, false, 0.3);
    for (let i = 0; i < 10; i++) {
      const y = 462 - i * 10, w = 19 - i * 0.6, x = 80 - Math.sin((i / 9) * Math.PI) * 6;
      r(0x8a5a3c, x - w / 2, y, w, 12); r(0xb07a4e, x - w / 2 + 2, y + 2, w * 0.4, 8, false);
      l(0x4a2c24, 2, x - w / 2 + 1, y + 3, x, y + 7, x + w / 2 - 1, y + 3);
    }
    for (let i = 0; i < 12; i++) hoja(p, 58 + i * 4, 476, 9 + (i % 3) * 3, 3, -135 + ((i * 41) % 90), i % 2 ? '#47995a' : '#6cbc6e');
  });
  s.add.image(0, 0, 'n1-jardin').setOrigin(0).setDepth(1);
  crearCopa(s);
  const copa = s.add.image(80, 366, 'n3-copa').setOrigin(0.5, 80 / 140).setScale(0.85).setDepth(1.1);
  s.tweens.add({ targets: copa, angle: { from: -2.5, to: 2.5 }, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  // detalles con movimiento: luces, vapor y burbujas
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const luz = s.add.circle(292 + 170 * t, 46 + 48 * t * (1 - t) + 3, 3, [0xffe38a, 0xff8fbc, 0x6fe0e0][i % 3]).setDepth(0.5);
    s.tweens.add({ targets: luz, alpha: 0.35, duration: 500 + (i % 4) * 180, yoyo: true, repeat: -1 });
  }
  const subir = (x: number, y: number, texto: string, cada: number, depth: number) =>
    s.time.addEvent({ delay: cada, loop: true, callback: () => {
      const t = s.add.text(x + Phaser.Math.Between(-5, 5), y, texto, { fontSize: '13px', color: '#ffffff' }).setOrigin(0.5).setDepth(depth);
      s.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 1400, onComplete: () => t.destroy() });
    } });
  subir(304, 368, '~', 800, 4.3);
  subir(764, 374, '~', 600, 4.9);
  subir(763, 150, '○', 900, 0.6);
  // luz cálida
  for (const [x, y] of [[300, 180], [620, 340], [350, 400]])
    for (const rad of [90, 60, 32]) s.add.circle(x, y, rad, 0xffc070, 0.045).setDepth(5.5);
}
