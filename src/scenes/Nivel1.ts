import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import { cargar, guardar } from '../save/guardado';
import { notificacion, tecla } from '../audio/sonidos';
import { letra, panel, retrato, ROSA } from '../ui/tema';

// Todo está medido sobre la ilustración (1672x941) y se pasa a pantalla con K
const K = ANCHO / 1672;
type R4 = [number, number, number, number];
type Cosa = { r: R4; accion: string; texto?: string; carta?: number; llaves?: boolean; puerta?: boolean };
const escalar = (r: R4) => r.map((v) => v * K) as R4;
// de dos esquinas a x, y, ancho, alto
const caja = ([a, b, c, d]: R4): R4 => [a, b, c - a, d - b];
const COSAS: Cosa[] = ([
  { r: [432, 320, 515, 465], accion: 'Examinar', texto: 'Había un sobre entre los perfumes...', carta: 1 },
  { r: [440, 590, 695, 795], accion: 'Revisar el estante', texto: 'Arriba del estante hay otra carta.', carta: 2 },
  { r: [935, 190, 1110, 450], accion: 'Revisar la cama', texto: 'Solo el gato durmiendo. Acá no están.' },
  { r: [750, 140, 840, 285], accion: 'Examinar', texto: 'Libros y más libros. Las llaves no.' },
  { r: [1100, 620, 1195, 715], accion: 'Revisar el cajón', texto: '¡Las llaves! Estaban en el cajón.', llaves: true },
  { r: [850, 760, 935, 885], accion: 'Salir a la calle', puerta: true },
] as Cosa[]).map((c) => ({ ...c, r: caja(escalar(c.r)) }));
// zonas donde Zoe puede pisar
const PISO: R4[] = ([
  [520, 290, 930, 420], [570, 415, 930, 515], [750, 480, 808, 875],
  [700, 600, 728, 875], [640, 800, 728, 875], [715, 815, 760, 855],
  [800, 745, 850, 795], [840, 725, 1255, 795], [840, 790, 1040, 875],
] as R4[]).map(escalar);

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

  preload() { this.load.image('casa', 'assets/fondos/casa.jpg'); }

  create() {
    this.llaves = false; this.recoge = 0; this.cosa = undefined; this.dir = 'down';
    this.add.image(0, 0, 'casa').setOrigin(0).setDisplaySize(ANCHO, ALTO);
    for (const [anim, n] of [['idle', 2], ['walk', 4], ['pick', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) {
        const k = `zoe-${anim}-${d}-${i}`;
        if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite('zoe', d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    this.zoe = this.add.image(770 * K, 420 * K, 'zoe-idle-down-0').setOrigin(0.5, 0.96).setScale(1.8).setDepth(5);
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
    const cerca = libreUI ? COSAS.filter((c) => lejos(c) < 30).sort((a, b) => lejos(a) - lejos(b))[0] : undefined;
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
    const paso = 0.17 * Math.min(dt, 50);
    const libre = (px: number, py: number) => PISO.some(([a, b, c, d]) => px >= a && px <= c && py >= b && py <= d);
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
