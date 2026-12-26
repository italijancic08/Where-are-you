import Phaser from 'phaser';
import { contorno } from './casa';
import { letra } from './tema';

// Hotel Aurora en pixel art: se dibuja a 480x270 y se agranda al doble
type Pintor = ReturnType<typeof pincel>;
function pincel(c: CanvasRenderingContext2D) {
  const r = (k: string, x: number, y: number, w: number, h: number) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const o = (k: string, x: number, y: number, rx: number, ry = rx) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const luz = (x: number, y: number, R: number, k: string) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, k); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); };
  return { r, o, luz, c };
}
function lamina(s: Phaser.Scene, clave: string, dibujo: (p: Pintor) => void) {
  if (s.textures.exists(clave)) s.textures.remove(clave);
  const t = s.textures.createCanvas(clave, 480, 270)!;
  dibujo(pincel(t.getContext()));
  t.refresh().setFilter(Phaser.Textures.FilterMode.NEAREST);
  s.add.image(0, 0, clave).setOrigin(0).setScale(2);
}

// empapelado con rombos dorados, moldura y revestimiento de madera
function pared({ r }: Pintor, fondo: string, franja: string) {
  r(fondo, 0, 0, 480, 135);
  for (let x = 0; x < 480; x += 24) r(franja, x, 0, 10, 100);
  for (let y = 8; y < 96; y += 16) for (let x = 17; x < 480; x += 24) { r('#e0b45c', x, y, 1, 3); r('#e0b45c', x - 1, y + 1, 3, 1); }
  r('#f4cf7a', 0, 0, 480, 3); r('#8a5a2c', 0, 3, 480, 2);
  r('#4a2436', 0, 100, 480, 35); r('#f4cf7a', 0, 100, 480, 2);
  for (let x = 6; x < 480; x += 40) { r('#6a3648', x, 107, 30, 22); r('#3a1a2a', x + 2, 109, 26, 18); }
  r('#1e0f1c', 0, 130, 480, 5);
}
// camino de pétalos por el centro de la alfombra y velas parejas a los dos costados.
// (ax, ay) es el extremo cercano y (bx, by) el lejano; (dx, dy) es cuánto se separan las velas del centro
function petalos({ r, o, luz }: Pintor, ax: number, ay: number, bx: number, by: number, dx: number, dy: number, achique: number) {
  const punto = (k: number) => ({ x: ax + (bx - ax) * k, y: ay + (by - ay) * k, e: 1 - achique * k });
  for (let i = 0; i < 90; i++) {
    const { x, y, e } = punto(i / 89);
    const corrido = (((i * 37) % 21) - 10) / 10; // entre -1 y 1, siempre igual
    o(['#ff5fa2', '#e0344c', '#ff8fb8'][i % 3], x + corrido * dx * 0.55, y + corrido * dy * 0.55 + ((i * 13) % 5) - 2, 2.6 * e, 1.5 * e);
  }
  // de la más lejana a la más cercana, para que se superpongan bien
  for (let i = 5; i >= 0; i--) for (const lado of [-1, 1]) {
    const p = punto(0.04 + i * 0.184), x = Math.round(p.x + lado * dx * p.e), y = Math.round(p.y + lado * dy * p.e);
    const alto = Math.round(8 * p.e);
    luz(x, y - alto, 13 * p.e, '#ffcf6a77');
    o('#00000044', x, y + 1, 4 * p.e, 1.5 * p.e);
    r('#e0b45c', x - 2, y - 1, 5, 2);                 // platito
    r('#fff1e6', x - 1, y - alto, 3, alto - 1);
    r('#ffb33c', x, y - alto - 3, 1, 3);
  }
}
function aplique({ r, luz }: Pintor, x: number, y: number) {
  luz(x, y, 34, '#ffd98a66'); r('#ffe9a0', x - 4, y - 6, 9, 8); r('#fff8d8', x - 2, y - 4, 5, 4); r('#c8924a', x - 1, y + 2, 3, 7);
}
function cuadro({ r, o }: Pintor, x: number, y: number) {
  r('#e0b45c', x, y, 30, 24); r('#3d1470', x + 3, y + 3, 24, 18); o('#ffad66', x + 15, y + 14, 6); r('#2c146a', x + 3, y + 15, 24, 6); r('#ff8fc8', x + 7, y + 17, 16, 1);
}

export function dibujarLobby(s: Phaser.Scene) {
  lamina(s, 'hotel-lobby', (p) => {
    const { r, o, luz, c } = p;
    pared(p, '#6e2c5c', '#7a3466');
    // piso de mármol
    for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) {
      r((i + j) % 2 ? '#c9a98c' : '#eaded0', i * 30, 135 + j * 20, 30, 20);
      r('#ffffff55', i * 30 + 4 + (j * 7) % 12, 139 + j * 20, 9, 1);
    }
    // alfombra roja hacia la escalera
    const alfombra = (k: string, m: number) => { c.fillStyle = k; c.beginPath(); c.moveTo(215 - m, 270); c.lineTo(292 + m, 270); c.lineTo(456 + m, 135); c.lineTo(398 - m, 135); c.fill(); };
    alfombra('#e0b45c', 4); alfombra('#9c2444', 0);
    // ventana a la ciudad con cortinas
    r('#e0b45c', 10, 22, 46, 74); r('#1f0f4d', 13, 25, 40, 68); o('#fff1c8', 42, 36, 5);
    for (let i = 0; i < 5; i++) { const h = 16 + (i * 17) % 26; r('#14093a', 13 + i * 8, 93 - h, 8, h); r('#ffd98a', 16 + i * 8, 97 - h, 2, 2); r('#ff8fe0', 15 + i * 8, 87, 2, 2); }
    r('#e0b45c', 32, 25, 2, 68);
    for (const x of [6, 50]) { r('#b0305a', x, 20, 10, 80); r('#d8487a', x + 2, 20, 2, 80); r('#f4cf7a', x, 66, 10, 3); }
    // casillero de llaves detrás del mostrador
    r('#8a5a2c', 68, 50, 94, 42); r('#3a1a2a', 71, 53, 88, 36);
    for (let y = 55; y < 85; y += 12) for (let x = 74; x < 156; x += 14) { r('#8a5a2c', x - 2, y + 9, 13, 2); if ((x + y) % 3) { r('#ffd98a', x + 3, y, 3, 3); r('#ffd98a', x + 4, y + 3, 1, 4); } }
    // ascensor con marco dorado e indicador
    r('#e0b45c', 206, 50, 68, 85); r('#8d929a', 210, 55, 60, 80); r('#b8bcc4', 214, 55, 4, 80); r('#b8bcc4', 250, 55, 4, 80); r('#3a3742', 239, 55, 2, 80);
    o('#e0b45c', 240, 50, 16, 10); r('#1e0f1c', 232, 45, 16, 6); r('#ff3d5c', 238, 46, 4, 4);
    r('#e0b45c', 276, 96, 6, 10); r('#ff3d5c', 278, 99, 2, 2);
    cuadro(p, 290, 45); aplique(p, 188, 62); aplique(p, 344, 62);
    // planta en maceta
    r('#8c4a2c', 320, 118, 18, 17); r('#e0b45c', 318, 116, 22, 3);
    for (const [x, y, k] of [[329, 100, '#327048'], [321, 106, '#4a9156'], [338, 105, '#4a9156'], [328, 90, '#5fae66']] as const) o(k, x, y, 9, 11);
    // escalera: sube en perspectiva a través de un arco, hacia la luz de la terraza
    o('#e0b45c', 427, 70, 50, 24); r('#e0b45c', 377, 70, 100, 65);
    o('#1f0f2e', 427, 70, 46, 20); r('#1f0f2e', 381, 70, 92, 65);
    luz(427, 62, 30, '#ffd98a88');
    const forma = (k: string, ...p: number[]) => { c.fillStyle = k; c.beginPath(); p.forEach((v, i) => { if (!(i % 2)) c.lineTo(v, p[i + 1]); }); c.fill(); };
    for (let i = 6; i >= 0; i--) {
      // cada escalón: huella clara arriba, contrahuella en sombra abajo, más angosto cuanto más lejos
      const y = 126 - i * 9, m = 44 - i * 3;
      forma('#c88a62', 427 - m + 3, y, 427 + m - 3, y, 427 + m, y + 4, 427 - m, y + 4);
      r('#6e3c34', 427 - m, y + 4, m * 2, 5); r('#3f1f22', 427 - m, y + 8, m * 2, 1);
      const a = Math.round(m * 0.6);
      r('#c22f50', 427 - a, y, a * 2, 4); r('#861c38', 427 - a, y + 4, a * 2, 5);
      r('#f4cf7a', 427 - a - 2, y + 8, a * 2 + 4, 1); // varilla de bronce de la alfombra
    }
    // barandas: balaustres, pasamanos inclinado y postes al pie
    for (const lado of [-1, 1]) {
      for (let i = 0; i < 7; i++) { const x = 427 + lado * (43 - i * 3), y = 128 - i * 9; r('#b98a44', x - 1, y - 18, 2, 18); }
      forma('#7a4326', 427 + lado * 47, 106, 427 + lado * 23, 52, 427 + lado * 23, 56, 427 + lado * 47, 111);
      forma('#e0a868', 427 + lado * 47, 106, 427 + lado * 23, 52, 427 + lado * 23, 53, 427 + lado * 47, 108);
      const x = 427 + lado * 46;
      r('#7a4326', x - 3, 105, 7, 30); r('#e0a868', x - 2, 105, 2, 30); o('#f4cf7a', x + 0.5, 103, 4);
    }
    // araña de luces
    r('#e0b45c', 184, 0, 1, 8); r('#e0b45c', 170, 8, 30, 3);
    for (const x of [170, 184, 198]) { luz(x, 14, 18, '#ffe9a077'); r('#fff8d8', x - 2, 11, 4, 6); r('#9fe8e8', x, 18, 1, 3); }
    petalos(p, 253, 265, 424, 141, 31, 0, 0.3);
    // sillón con almohadones y mesita
    o('#00000033', 58, 240, 46, 6); r('#24807a', 24, 198, 68, 22); r('#2fa7a0', 20, 214, 76, 22); r('#4ac4bc', 22, 214, 72, 3);
    for (const x of [15, 90]) { r('#24807a', x, 206, 12, 30); r('#4ac4bc', x, 206, 12, 3); }
    r('#ff8fb8', 30, 202, 17, 14); r('#f4cf7a', 68, 202, 17, 14); r('#3a1a2a', 22, 236, 4, 5); r('#3a1a2a', 90, 236, 4, 5);
    luz(240, 150, 190, '#ffd98a18');
  });
}

// mostrador: va por delante del conserje
export function dibujarMostrador(s: Phaser.Scene) {
  lamina(s, 'hotel-mostrador', ({ r, o, luz }) => {
    r('#e0b45c', 62, 124, 106, 5); r('#fff1c8', 62, 124, 106, 1); r('#6b3a3c', 66, 129, 98, 34); r('#3a1a2a', 66, 160, 98, 3);
    for (const x of [70, 101, 132]) { r('#8a4a48', x, 133, 28, 25); r('#54282e', x + 2, 135, 24, 21); }
    o('#e0b45c', 150, 122, 6, 4); r('#fff1c8', 149, 117, 3, 2);                         // timbre
    r('#327048', 72, 116, 12, 4); r('#e0b45c', 77, 120, 2, 4); luz(78, 120, 16, '#ffe9a077'); // lámpara
  });
}

export function dibujarPasillo(s: Phaser.Scene) {
  lamina(s, 'hotel-pasillo', (p) => {
    const { r, o, luz } = p;
    pared(p, '#352468', '#3f2c78');
    // alfombra del pasillo
    r('#4a2436', 0, 135, 480, 135); r('#8c2f4a', 0, 147, 480, 111);
    for (const y of [151, 251]) r('#e0b45c', 0, y, 480, 2);
    for (let y = 165; y < 248; y += 20) for (let x = (y % 40) / 2; x < 480; x += 24) { r('#a8405c', x + 3, y, 4, 8); r('#a8405c', x + 1, y + 2, 8, 4); }
    const marco = (x: number) => { r('#e0b45c', x - 4, 45, 58, 90); r('#f4cf7a', x - 6, 42, 62, 5); };
    for (const x of [85, 225]) {
      marco(x); r('#5c3440', x, 50, 50, 85);
      for (const y of [72, 104]) { r('#784854', x + 6, y, 38, 26); r('#4a2834', x + 9, y + 3, 32, 20); }
      r('#ffe9a0', x + 40, 96, 4, 4);
    }
    r('#ff3d5c', 262, 98, 9, 16); r('#fff1e6', 264, 103, 5, 1); r('#fff1e6', 264, 107, 5, 1); // cartel de no molestar
    // puerta de vidrio a la terraza
    marco(375); r('#1f0f4d', 375, 50, 50, 85); r('#97248c', 375, 98, 50, 20); r('#ff7a7a', 375, 112, 50, 10); r('#2c146a', 375, 122, 50, 13);
    o('#ffe08a', 400, 112, 8, 7); for (let i = 0; i < 14; i++) r('#e8d8ff', 378 + (i * 19) % 44, 66 + (i * 11) % 28, 1, 1);
    for (let x = 378; x < 425; x += 8) { const y = 78 + Math.round(Math.sin((x - 375) / 16) * 5); luz(x, y, 6, '#ffe9a0aa'); r('#fff8d8', x, y, 2, 2); }
    r('#2fa7a0', 399, 50, 2, 85); r('#2fa7a0', 375, 122, 50, 3); r('#ffe9a0', 394, 100, 3, 8); r('#ffe9a0', 403, 100, 3, 8);
    luz(400, 140, 60, '#ff8fc855');
    cuadro(p, 30, 48); cuadro(p, 165, 48); cuadro(p, 305, 48);
    for (const x of [68, 206, 346, 456]) aplique(p, x, 66);
    // mesita con florero
    r('#8a5a2c', 166, 112, 28, 4); r('#8a5a2c', 170, 116, 3, 19); r('#8a5a2c', 187, 116, 3, 19); r('#6fe0e0', 176, 102, 8, 10);
    for (const [x, y] of [[176, 97], [184, 96], [180, 91]]) { r('#327048', x, y, 1, 7); o('#ff4f8b', x, y, 3); }
    petalos(p, 90, 226, 398, 160, 0, 17, 0.25);
  });
}

// corazón de globo que sube y baja
export function globo(s: Phaser.Scene, x: number, y: number, i: number) {
  const hilo = s.add.graphics().lineStyle(2, 0xfff1e6, 0.6).lineBetween(x, y + 16, 800, 250);
  const corazon = s.add.text(x, y, '♥', letra(46, ['#ff4f8b', '#ff8fc8', '#d8283c'][i % 3], true)).setOrigin(0.5);
  s.tweens.add({ targets: corazon, y: y - 7, duration: 1100 + i * 180, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return [hilo, corazon];
}

// siluetas de lo interactuable, en las mismas medidas del dibujo (480x270): [x, y, ancho, alto]
type Rect = [number, number, number, number];
const puerta = (x: number): Rect[] => [[x - 4, 45, 58, 90], [x - 6, 42, 62, 5]];
const SILUETAS = {
  sillon: [[24, 198, 68, 22], [20, 214, 76, 22], [15, 206, 12, 30], [90, 206, 12, 30], [30, 202, 17, 14], [68, 202, 17, 14], [22, 236, 4, 5], [90, 236, 4, 5]] as Rect[],
  ascensor: [[206, 50, 68, 85]] as Rect[],
  escalera: [[377, 70, 100, 65]] as Rect[],
  puerta101: puerta(85),
  puerta102: puerta(225),
  terraza: puerta(375),
  conserje: [] as Rect[], // usa el dibujo del personaje
};
export type Silueta = keyof typeof SILUETAS;

// contorno amarillo que sigue la forma del objeto, como en el nivel 1
export function marcar(s: Phaser.Scene, id: Silueta): Phaser.GameObjects.Image {
  const clave = `hotel-silueta-${id}`;
  if (!s.textures.exists(clave)) {
    const t = s.textures.createCanvas(clave, 960, 540)!, c = t.context;
    for (const [x, y, w, h] of SILUETAS[id]) c.fillRect(x * 2, y * 2, w * 2, h * 2);
    // partes redondeadas: el indicador del ascensor y el arco de la escalera
    const arco = id === 'ascensor' ? [240, 50, 16, 10] : id === 'escalera' ? [427, 70, 50, 24] : undefined;
    if (arco) { const [x, y, rx, ry] = arco; c.beginPath(); c.ellipse(x * 2, y * 2, rx * 2, ry * 2, 0, 0, Math.PI * 2); c.fill(); }
    if (id === 'conserje') {
      const img = s.textures.get('mozo-idle-down-0').getSourceImage() as HTMLCanvasElement;
      const w = img.width * 2.4, h = img.height * 2.4;
      c.imageSmoothingEnabled = false;
      c.drawImage(img, 230 - w * 0.5, 290 - h * 0.96, w, h);
    }
    t.refresh();
  }
  const borde = s.add.image(-4, -4, contorno(s, clave)).setOrigin(0).setDepth(1.5);
  // al conserje lo tapa el mostrador
  if (id === 'conserje') borde.setCrop(0, 0, borde.width, 252);
  return borde;
}
