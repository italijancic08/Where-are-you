import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import { cargar, guardar } from '../save/guardado';
import { notificacion, tecla } from '../audio/sonidos';
import { letra, panel, retrato, ROSA } from '../ui/tema';

// x, y, ancho y alto de lo que ocupa cada cosa
type Cosa = { r: [number, number, number, number]; accion?: string; texto?: string; carta?: number; llaves?: boolean; puerta?: boolean };
const COSAS: Cosa[] = [
  { r: [180, 120, 115, 140], accion: 'Revisar la cama', texto: 'Solo la almohada. Acá no están.' },
  { r: [318, 100, 75, 55], accion: 'Abrir el ropero', texto: 'Entre la ropa había un sobre...', carta: 1 },
  { r: [430, 105, 120, 50], accion: 'Examinar', texto: 'Apuntes y la compu. Las llaves no.' },
  { r: [180, 330, 62, 130], accion: 'Revisar el sofá', texto: '¡Las llaves! Estaban entre los almohadones.', llaves: true },
  { r: [290, 370, 100, 55], accion: 'Examinar', texto: 'Un vaso y el control remoto. Nada de llaves.' },
  { r: [740, 265, 55, 85], accion: 'Abrir la heladera', texto: 'No, Zoe. No guardaste las llaves en la heladera.' },
  { r: [740, 360, 55, 120], accion: 'Revisar la mesada', texto: 'Platos, café... las llaves no.' },
  { r: [575, 440, 40, 40], accion: 'Mirar la maceta', texto: 'Debajo de la maceta hay algo escondido.', carta: 2 },
  { r: [445, 488, 70, 14], accion: 'Salir a la calle', puerta: true },
  { r: [600, 40, 210, 200] }, // baño
];

export class Nivel1 extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private marca!: Phaser.GameObjects.Graphics;
  private aviso!: Phaser.GameObjects.Container;
  private caja!: Phaser.GameObjects.Container;
  private frase!: Phaser.GameObjects.Text;
  private meta!: Phaser.GameObjects.Text;
  private cosa?: Cosa;
  private llaves = false;
  private recoge = 0;
  private dir = 'down';

  constructor() { super('Nivel1'); }

  create() {
    this.llaves = false; this.recoge = 0; this.cosa = undefined; this.dir = 'down';
    this.casa();
    for (const [anim, n] of [['idle', 2], ['walk', 4], ['pick', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) {
        const k = `zoe-${anim}-${d}-${i}`;
        if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite('zoe', d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    this.zoe = this.add.image(420, 300, 'zoe-idle-down-0').setOrigin(0.5, 0.96).setScale(2.2).setDepth(5);
    this.marca = this.add.graphics().setDepth(4);
    this.aviso = this.add.container(0, 0).setDepth(20).setVisible(false);

    // objetivo
    panel(this.add.graphics().setDepth(30), 696, 12, 252, 66);
    this.add.circle(720, 34, 12, ROSA).setDepth(31);
    this.add.text(720, 34, '!', letra(17, '#ffffff', true)).setOrigin(0.5).setDepth(31);
    this.add.text(740, 20, 'Objetivo:', letra(16, '#ff8fc8', true)).setDepth(31);
    this.meta = this.add.text(740, 44, 'Encontrá las llaves de la moto', letra(13)).setDepth(31);

    // cuadro de diálogo con retrato
    const fondo = panel(this.add.graphics(), 20, 372, 920, 154);
    const linea = this.add.graphics().fillStyle(ROSA).fillRect(176, 388, 2, 122).fillRect(196, 420, 724, 2);
    const nombre = this.add.text(196, 388, 'Zoe', letra(22, '#ff8fc8', true));
    this.frase = this.add.text(196, 432, '', { ...letra(19), wordWrap: { width: 710 } });
    const seguir = this.add.text(922, 508, 'E  Continuar ▶', letra(14)).setOrigin(1, 0.5);
    this.caja = this.add.container(0, 0, [fondo, ...retrato(this, 'zoe', 34, 384, 130), linea, nombre, this.frase, seguir]).setDepth(40);
    this.add.zone(20, 372, 920, 154).setOrigin(0).setInteractive().on('pointerdown', () => { if (this.caja.visible) this.caja.setVisible(false); });

    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.decir('¿Dónde estarán las llaves? (Flechas o WASD, o mantené el dedo hacia donde querés ir)');
  }

  private casa() {
    const g = this.add.graphics();
    const r = (c: number, x: number, y: number, w: number, h: number, borde = true) => {
      g.fillStyle(c).fillRect(x, y, w, h);
      if (borde) g.lineStyle(2, 0x241226).strokeRect(x, y, w, h);
    };
    const o = (c: number, x: number, y: number, rx: number) => g.fillStyle(c).fillCircle(x, y, rx);
    // jardín, vereda y calle
    r(0x2f4a3c, 0, 0, ANCHO, ALTO, false); r(0x8d7d9c, 838, 0, 40, ALTO, false); r(0x3c3358, 878, 0, 82, ALTO, false);
    for (let i = 0; i < 70; i++) o(0x3f6348, (i * 37) % 140, (i * 83) % ALTO, 4);
    for (let y = 20; y < ALTO; y += 60) r(0xd9a05a, 916, y, 5, 28, false);
    r(0xd8608f, 893, 300, 50, 100); r(0x46286e, 900, 325, 36, 45);
    for (const [px, py] of [[70, 110], [80, 380]]) {
      r(0x6b4434, px - 6, py, 12, 90);
      for (const [dx, dy] of [[-45, 5], [-30, -30], [5, -42], [36, -24], [45, 12]]) g.lineStyle(13, 0x1f5a44).lineBetween(px, py, px + dx, py + dy);
    }
    // casa: muros, pared del fondo y piso de madera
    r(0x2a1830, 150, 26, 660, 478); r(0xd9a7a0, 165, 40, 630, 75); r(0xa9674a, 165, 115, 630, 376);
    for (let y = 135; y < 491; y += 22) r(0x93563f, 165, y, 630, 2, false);
    for (const x of [200, 470]) { r(0xfff1e6, x, 48, 80, 52); r(0xc2508a, x + 6, 54, 68, 40, false); r(0x46286e, x + 6, 76, 68, 18, false); }
    for (let x = 300; x < 460; x += 22) o(0xffe38a, x, 52 + (x % 44 ? 5 : 0), 3);
    // baño y cocina
    r(0x2a1830, 600, 40, 195, 200); r(0x8fa0c8, 612, 40, 183, 188);
    for (let x = 612; x < 795; x += 26) r(0x7889b4, x, 40, 1, 188, false);
    for (let y = 66; y < 228; y += 26) r(0x7889b4, 612, y, 183, 1, false);
    r(0xf4f4f8, 730, 60, 55, 110); r(0x8fd6f0, 737, 67, 41, 96); r(0xf4f4f8, 630, 60, 40, 28); o(0xf4f4f8, 650, 180, 18);
    r(0xc9c2b6, 660, 250, 135, 241, false);
    // alfombras
    r(0xb8577e, 330, 225, 190, 90); r(0xd9a066, 260, 345, 165, 110);
    // cama
    r(0x7a4a3c, 180, 112, 115, 148); r(0xe2668f, 186, 160, 103, 94); r(0xfff1e6, 186, 120, 103, 40); r(0xffd6e4, 196, 126, 36, 24); r(0xffd6e4, 242, 126, 36, 24);
    // ropero y escritorio
    r(0x7a4a3c, 318, 66, 75, 90); r(0x5f382f, 355, 72, 2, 78, false); o(0xe8c36a, 348, 112, 3); o(0xe8c36a, 364, 112, 3);
    r(0x8f5c40, 430, 105, 120, 50); r(0x22202a, 465, 90, 50, 32); r(0x6fe0e0, 470, 95, 40, 22, false); r(0xd9d6d6, 470, 132, 40, 10);
    // sofá y mesa
    r(0x3f4f8a, 180, 330, 62, 130); r(0x566ab0, 200, 345, 40, 49); r(0x566ab0, 200, 396, 40, 49);
    r(0x7a4a3c, 290, 370, 100, 55); r(0x9a6a48, 290, 366, 100, 45); r(0xfff1e6, 310, 380, 12, 14); r(0x22202a, 345, 385, 28, 9);
    // heladera, mesada
    r(0xe4ebef, 740, 265, 55, 85); r(0x9aa6b0, 747, 275, 4, 25, false); r(0x6fb8b8, 740, 360, 55, 120); r(0x3a3742, 748, 372, 38, 36); o(0xfff1e6, 767, 440, 14);
    // maceta, plantas y puerta
    for (const [x, y] of [[595, 455], [180, 290], [580, 130]]) {
      r(0xc0643c, x - 16, y, 32, 24);
      for (const [dx, dy] of [[-12, -6], [0, -16], [12, -6]]) o(0x3f8a52, x + dx, y + dy, 12);
    }
    r(0x6b3a3c, 445, 488, 70, 18); r(0xf4c542, 500, 494, 6, 5, false);
    // luz cálida
    for (const [x, y] of [[300, 180], [620, 340], [350, 400]]) for (const rad of [90, 60, 32]) g.fillStyle(0xffc070, 0.05).fillCircle(x, y, rad);
  }

  private decir(texto: string) { this.frase.setText(texto); this.caja.setVisible(true); }

  // etiqueta "E  Examinar" sobre lo que está cerca
  private avisar(cosa?: Cosa) {
    this.cosa = cosa;
    this.marca.clear();
    this.aviso.removeAll(true).setVisible(!!cosa);
    if (!cosa) return;
    const [x, y, w, h] = cosa.r;
    this.marca.lineStyle(3, 0xffe38a).strokeRoundedRect(x - 4, y - 4, w + 8, h + 8, 6);
    const t = this.add.text(42, 9, cosa.accion!, letra(15, '#ffffff', true));
    const ancho = t.width + 56;
    const g = panel(this.add.graphics(), 0, 0, ancho, 36);
    g.fillStyle(0xffffff).fillRoundedRect(9, 7, 23, 22, 5);
    const e = this.add.text(20, 18, 'E', letra(14, '#1b1230', true)).setOrigin(0.5);
    const zona = this.add.zone(0, 0, ancho, 36).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.accion());
    this.aviso.add([g, t, e, zona]).setPosition(Phaser.Math.Clamp(x + w / 2 - ancho / 2, 8, ANCHO - ancho - 8), Math.max(84, y - 44));
  }

  private accion() {
    if (this.caja.visible) { this.caja.setVisible(false); return; }
    const c = this.cosa;
    if (!c || this.recoge > 0) return;
    if (c.puerta) {
      if (!this.llaves) { this.decir('Necesito encontrar las llaves de la moto primero.'); return; }
      guardar({ ...cargar(), nivel: 2 });
      window.location.href = './prototipo/viaje.html';
      return;
    }
    this.recoge = 700;
    let texto = c.texto!;
    if (c.llaves) {
      if (this.llaves) texto = 'Ya tengo las llaves.'; else notificacion();
      this.llaves = true;
      this.meta.setText('Salí a la calle por la puerta');
    }
    if (c.carta) {
      const p = cargar();
      if (!p.cartas.includes(c.carta)) { p.cartas.push(c.carta); guardar(p); notificacion(); }
      texto += `\n${CARTAS[c.carta]}`;
    }
    this.time.delayedCall(700, () => this.decir(texto));
  }

  update(time: number, dt: number) {
    const t = this.teclas;
    if ([t.E, t.ENTER, t.SPACE].map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean)) this.accion();
    const libreUI = !this.caja.visible && this.recoge <= 0;
    const { x, y } = this.zoe;
    const lejos = ({ r: [a, b, w, h] }: Cosa) => Math.hypot(x - Phaser.Math.Clamp(x, a, a + w), y - Phaser.Math.Clamp(y, b, b + h));
    const cerca = libreUI ? COSAS.filter((c) => c.accion && lejos(c) < 34).sort((a, b) => lejos(a) - lejos(b))[0] : undefined;
    if (cerca !== this.cosa) this.avisar(cerca);

    let dx = 0, dy = 0;
    if (libreUI) {
      dx = +(t.D.isDown || t.RIGHT.isDown) - +(t.A.isDown || t.LEFT.isDown);
      dy = +(t.S.isDown || t.DOWN.isDown) - +(t.W.isDown || t.UP.isDown);
      const p = this.input.activePointer;
      if (!dx && !dy && p.isDown && p.getDuration() > 150) {
        const vx = p.x - x, vy = p.y - y;
        if (Math.abs(vx) > 18) dx = Math.sign(vx);
        if (Math.abs(vy) > 18) dy = Math.sign(vy);
      }
    }
    const paso = 0.19 * Math.min(dt, 50);
    const libre = (px: number, py: number) => px > 180 && px < 782 && py > 145 && py < 486
      && !COSAS.some(({ r: [a, b, w, h], puerta }) => !puerta && px > a - 14 && px < a + w + 14 && py > b - 4 && py < b + h + 10);
    if (dx && libre(x + dx * paso, y)) this.zoe.x += dx * paso;
    if (dy && libre(this.zoe.x, y + dy * paso)) this.zoe.y += dy * paso;
    if (dx || dy) this.dir = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';

    this.recoge -= dt;
    let clave = `zoe-idle-${this.dir}-${Math.floor(time / 600) % 2}`;
    if (this.recoge > 0) clave = `zoe-pick-down-${Math.min(3, Math.floor((700 - this.recoge) / 175))}`;
    else if (dx || dy) {
      clave = `zoe-walk-${this.dir}-${Math.floor(time / 140) % 4}`;
      if (Math.floor(time / 280) !== Math.floor((time - dt) / 280)) tecla();
    }
    this.zoe.setTexture(clave);
  }
}
