// Iluminación dinámica con capas aditivas: liviana, sin el sistema de luces de Phaser
import Phaser from 'phaser';

const PROF = 1400; // por encima de los personajes, por debajo de los contornos
const SUMA = Phaser.BlendModes.ADD;

// resplandor redondo y difuso, teñible
export function halo(s: Phaser.Scene, x: number, y: number, radio: number, color: number, alfa: number, prof = PROF) {
  if (!s.textures.exists('luz-halo')) {
    const t = s.textures.createCanvas('luz-halo', 128, 128)!, c = t.context;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); t.refresh();
  }
  return s.add.image(x, y, 'luz-halo').setDisplaySize(radio * 2, radio * 2).setTint(color).setAlpha(alfa).setBlendMode(SUMA).setDepth(prof);
}

// rayo que sale de una abertura (x, y, ancho) y cae en el piso (xf, yf, anchof), con polvillo flotando
export function rayo(s: Phaser.Scene, clave: string, x: number, y: number, ancho: number, xf: number, yf: number, anchof: number, alfa = 0.23, polvo = 14, prof = PROF, color = 0xffd08a) {
  const izq = Math.min(x, xf) - 20, arr = y - 10;
  const w = Math.max(x + ancho, xf + anchof) - izq + 20, h = yf - arr + 20;
  if (!s.textures.exists(clave)) {
    const t = s.textures.createCanvas(clave, w, h)!, c = t.context;
    const g = c.createLinearGradient(x - izq, y - arr, xf - izq, yf - arr);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    // varias pasadas cada vez más angostas: borde suave que anda en cualquier navegador
    for (let i = 0; i < 5; i++) {
      const m = i * 4;
      c.globalAlpha = 0.24;
      c.beginPath();
      c.moveTo(x - izq + m, y - arr); c.lineTo(x + ancho - izq - m, y - arr);
      c.lineTo(xf + anchof - izq - m * 2, yf - arr); c.lineTo(xf - izq + m * 2, yf - arr);
      c.fill();
    }
    t.refresh();
  }
  const luz = s.add.image(izq, arr, clave).setOrigin(0).setTint(color).setAlpha(alfa).setBlendMode(SUMA).setDepth(prof);
  s.tweens.add({ targets: luz, alpha: alfa * 0.6, duration: Phaser.Math.Between(2600, 3800), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  for (let i = 0; i < polvo; i++) {
    const k = Phaser.Math.FloatBetween(0.15, 0.85);
    const px = Phaser.Math.Linear(x, xf, k) + Phaser.Math.FloatBetween(0.1, 0.9) * Phaser.Math.Linear(ancho, anchof, k);
    const p = s.add.rectangle(px, Phaser.Math.Linear(y, yf, k), 2, 2, color, 0).setBlendMode(SUMA).setDepth(prof);
    s.tweens.add({ targets: p, x: px - Phaser.Math.Between(6, 22), y: p.y + Phaser.Math.Between(10, 30), alpha: 0.8,
      duration: Phaser.Math.Between(1800, 3600), delay: Phaser.Math.Between(0, 2500), yoyo: true, repeat: -1 });
  }
}

export function iluminarCafe(s: Phaser.Scene) {
  // sol del atardecer por las dos ventanas
  rayo(s, 'luz-ventana1', 732, 46, 54, 520, 430, 100);
  rayo(s, 'luz-ventana2', 802, 46, 54, 660, 470, 100);
  // rayos sobre la terraza, desde el sol
  rayo(s, 'luz-sol1', 1135, 104, 20, 1030, 480, 110, 0.18, 8);
  rayo(s, 'luz-sol2', 1155, 104, 20, 1240, 500, 130, 0.18, 8);
  halo(s, 1150, 104, 75, 0xffc070, 0.3);
  // la rocola cambia de color
  const rocola = halo(s, 895, 160, 95, 0xff5fa2, 0.2);
  s.tweens.addCounter({ from: 0, to: 360, duration: 6000, repeat: -1, onUpdate: (t) =>
    rocola.setTint(Phaser.Display.Color.HSVToRGB((t.getValue()! % 360) / 360, 0.65, 1).color) });
  // neón del cartel
  const neon = halo(s, 552, 61, 100, 0xff2f8f, 0.16).setDisplaySize(230, 80);
  s.tweens.add({ targets: neon, alpha: 0.08, duration: 900, yoyo: true, repeat: -1 });
}

// llama o lámpara que titila
function titilar(s: Phaser.Scene, x: number, y: number, radio: number, alfa: number, prof: number, color = 0xffb45a) {
  const luz = halo(s, x, y, radio, color, alfa, prof);
  s.tweens.add({ targets: luz, alpha: alfa * 0.55, scale: luz.scale * 0.9, duration: Phaser.Math.Between(180, 520), yoyo: true, repeat: -1 });
}

export function iluminarCasa(s: Phaser.Scene) {
  const P = 5.5; // debajo del celular, el diálogo y los carteles
  rayo(s, 'luz-casa1', 206, 52, 68, 190, 330, 120, 0.22, 12, P);
  rayo(s, 'luz-casa2', 476, 52, 68, 360, 370, 130, 0.22, 12, P);
  // lucecitas del cable
  for (const [x, y] of [[305, 52], [340, 59], [377, 60], [414, 59], [449, 52]]) titilar(s, x, y, 16, 0.35, P, 0xffd98a);
}

export function iluminarLobby(s: Phaser.Scene) {
  const P = 6;
  rayo(s, 'luz-luna-lobby', 26, 50, 80, 110, 470, 170, 0.2, 10, P, 0x8fb0ff);
  for (const [x, y] of [[376, 124], [688, 124]]) titilar(s, x, y, 60, 0.22, P);
  halo(s, 368, 26, 100, 0xffe9a0, 0.2, P);
  halo(s, 854, 120, 90, 0xffd98a, 0.18, P);
  // velas del camino, en las mismas posiciones del dibujo
  for (let i = 0; i < 6; i++) for (const lado of [-1, 1]) {
    const k = 0.04 + i * 0.184, e = 1 - 0.3 * k;
    titilar(s, 2 * (253 + 171 * k + lado * 31 * e), 2 * (265 - 124 * k - 8 * e), 22 * e, 0.4, P);
  }
}

export function iluminarPasillo(s: Phaser.Scene) {
  const P = 6;
  rayo(s, 'luz-puerta', 752, 100, 96, 560, 490, 190, 0.22, 14, P, 0xc9a0ff);
  for (const x of [136, 412, 692, 912]) titilar(s, x, 132, 62, 0.22, P);
  for (let i = 0; i < 6; i++) for (const lado of [-1, 1]) {
    const k = 0.04 + i * 0.184, e = 1 - 0.25 * k;
    titilar(s, 2 * (90 + 308 * k), 2 * (226 - 66 * k + lado * 17 * e - 8 * e), 22 * e, 0.4, P);
  }
}

// escena final: resplandor y rayos de luna, detrás del diálogo
export function iluminarFinal(s: Phaser.Scene) {
  const luna = halo(s, 480, 228, 210, 0xffe6c0, 0.16, 2);
  s.tweens.add({ targets: luna, alpha: 0.08, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  rayo(s, 'luz-final1', 420, 250, 40, 180, 530, 170, 0.12, 10, 2, 0xffe6c0);
  rayo(s, 'luz-final2', 500, 250, 40, 620, 530, 170, 0.12, 10, 2, 0xffe6c0);
}

// viaje: brillo en el horizonte y destellos que pasan según la velocidad
// (de día, el sol entre las palmeras; de noche, los faroles)
export function iluminarViaje(s: Phaser.Scene, noche: boolean) {
  const base = noche ? 0.1 : 0.16;
  const cielo = halo(s, 480, 170, 260, noche ? 0x8fb0ff : 0xffc070, base, 1);
  const paso = halo(s, 0, 0, 230, noche ? 0xffd27a : 0xffa860, 0, 1);
  let avance = 0;
  return (dt: number, v: number) => {
    avance += dt * v * 0.03;
    const f = avance % 1, lado = Math.floor(avance) % 2 ? 1 : -1;
    paso.setPosition(480 + lado * (90 + f * 520), 170 + f * 240).setAlpha(Math.sin(f * Math.PI) * 0.26 * Math.min(1, v / 20));
    cielo.setAlpha(base + Math.sin(avance * 2) * 0.03);
  };
}
