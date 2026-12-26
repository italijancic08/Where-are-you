import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import { cargar, guardar } from '../save/guardado';
import { notificacion, tecla } from '../audio/sonidos';
import { MENSAJES, RESPUESTA } from '../dialogs/mensajes';
import { crearCelular } from '../ui/celular';
import { contorno, dibujarCasa } from '../ui/casa';
import { irA, presentar } from '../ui/transicion';
import { iluminarCasa } from '../ui/luz';
import { activarPausa } from '../ui/pausa';
import { mostrarCarta } from '../ui/carta';
import { tutorial } from '../ui/tutorial';
import { letra, panel, retrato, ROSA } from '../ui/tema';

// x, y, ancho y alto de lo que ocupa cada cosa
type Cosa = { r: [number, number, number, number]; accion?: string; texto?: string; carta?: number; llaves?: boolean; puerta?: boolean; mueble?: string };
const COSAS: Cosa[] = [
  { r: [180, 120, 115, 140], accion: 'Revisar la cama', texto: 'Solo la almohada. Acá no están.', mueble: 'n1-cama' },
  { r: [318, 100, 75, 55], accion: 'Abrir el ropero', texto: 'Entre la ropa había un sobre...', carta: 1, mueble: 'n1-ropero' },
  { r: [430, 105, 120, 50], accion: 'Examinar', texto: 'Apuntes y la compu. Las llaves no.', mueble: 'n1-escritorio' },
  { r: [180, 330, 62, 130], accion: 'Revisar el sofá', texto: '¡Las llaves! Estaban entre los almohadones.', llaves: true, mueble: 'n1-sofa' },
  { r: [290, 370, 100, 55], accion: 'Examinar', texto: 'Un vaso y el control remoto. Nada de llaves.', mueble: 'n1-mesa' },
  { r: [734, 265, 55, 85], accion: 'Abrir la heladera', texto: 'No, Zoe. Valen no va a poner las llaves en la heladera... Creo...', mueble: 'n1-heladera' },
  { r: [736, 360, 55, 120], accion: 'Revisar la mesada', texto: 'Platos, café... las llaves no.', mueble: 'n1-mesada' },
  { r: [575, 440, 40, 40], accion: 'Mirar la maceta', texto: 'Debajo de la maceta hay algo escondido.', carta: 2, mueble: 'n1-maceta' },
  { r: [445, 488, 70, 14], accion: 'Salir a la calle', puerta: true },
  { r: [600, 40, 210, 200] }, // baño
];

export class Nivel1 extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private marca!: Phaser.GameObjects.Graphics;
  private borde?: Phaser.GameObjects.Image;
  private aviso!: Phaser.GameObjects.Container;
  private caja!: Phaser.GameObjects.Container;
  private frase!: Phaser.GameObjects.Text;
  private meta!: Phaser.GameObjects.Text;
  private cosa?: Cosa;
  private llaves = false;
  private enElCelular = true;
  private recoge = 0;
  private dir = 'down';
  private tocarCarta?: () => void;
  private ayudaPendiente = false;

  constructor() { super('Nivel1'); }

  create() {
    this.llaves = false; this.enElCelular = true; this.recoge = 0; this.cosa = undefined; this.tocarCarta = undefined; this.borde = undefined; this.ayudaPendiente = false; this.dir = 'down';
    guardar({ ...cargar(), nivel: 1 });
    dibujarCasa(this);
    iluminarCasa(this);
    activarPausa(this);
    for (const [anim, n] of [['idle', 2], ['walk', 4], ['pick', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) {
        const k = `zoe-${anim}-${d}-${i}`;
        if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite('zoe', d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    if (!this.textures.exists('zoe-phone-down-0'))
      this.textures.addCanvas('zoe-phone-down-0', sprite('zoe', 'down', 'phone', 0))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.zoe = this.add.image(420, 300, 'zoe-phone-down-0').setOrigin(0.5, 0.96).setScale(2.2).setDepth(3);
    this.sombra = this.add.ellipse(420, 300, 44, 12, 0x241226, 0.3).setDepth(2.99);
    this.marca = this.add.graphics().setDepth(6);
    this.aviso = this.add.container(0, 0).setDepth(20).setVisible(false);

    // objetivo
    const desde = this.children.length;
    panel(this.add.graphics().setDepth(30), 696, 12, 252, 66);
    this.add.circle(720, 34, 12, ROSA).setDepth(31);
    this.add.text(720, 34, '!', letra(17, '#ffffff', true)).setOrigin(0.5).setDepth(31);
    this.add.text(740, 20, 'Objetivo:', letra(16, '#ff8fc8', true)).setDepth(31);
    this.meta = this.add.text(740, 44, 'Encontrá las llaves de la moto', letra(13)).setDepth(31);

    const objetivo = this.children.list.slice(desde) as unknown as Phaser.GameObjects.Components.Visible[];
    objetivo.forEach((o) => o.setVisible(false));
    this.cameras.main.fadeIn(600, 18, 10, 36);
    presentar(this, 'Capítulo 1', 'La búsqueda');

    // cuadro de diálogo con retrato
    const fondo = panel(this.add.graphics(), 20, 372, 920, 154);
    const linea = this.add.graphics().fillStyle(ROSA).fillRect(176, 388, 2, 122).fillRect(196, 420, 724, 2);
    const nombre = this.add.text(196, 388, 'Zoe', letra(22, '#ff8fc8', true));
    this.frase = this.add.text(196, 432, '', { ...letra(19), wordWrap: { width: 710 } });
    const seguir = this.add.text(922, 508, 'E  Continuar ▶', letra(14)).setOrigin(1, 0.5);
    this.caja = this.add.container(0, 0, [fondo, ...retrato(this, 'zoe', 34, 384, 130), linea, nombre, this.frase, seguir]).setDepth(40);
    this.add.zone(20, 372, 920, 154).setOrigin(0).setInteractive().on('pointerdown', () => { if (this.caja.visible) this.caja.setVisible(false); });

    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.caja.setVisible(false);
    this.mensajes(() => {
      this.enElCelular = false;
      objetivo.forEach((o) => o.setVisible(true));
      this.decir('¿Dónde estarán las llaves?');
      this.ayudaPendiente = true;
    });
  }

  // Zoe está quieta mirando el celular mientras llegan los mensajes de Valen
  private mensajes(listo: () => void) {
    const { enviar, escribir, limpiar } = crearCelular(this);
    MENSAJES.forEach((m, i) => {
      this.time.delayedCall(1200 + i * 2200, () => { enviar(m, 'Valen'); notificacion(); });
    });
    this.time.delayedCall(1200 + MENSAJES.length * 2200, () => {
      let respondido = false;
      tutorial(this, 'Enter o clic para responder', () => respondido, 0);
      const responder = () => {
        if (respondido) return;
        respondido = true;
        escribir(RESPUESTA, 'Zoe', () => {
          this.time.delayedCall(1800, () => { limpiar(); listo(); });
        });
      };
      this.input.keyboard!.once('keydown-ENTER', responder);
      this.input.once('pointerup', responder);
    });
  }

  private decir(texto: string) { this.frase.setText(texto); this.caja.setVisible(true); }

  // etiqueta "E  Examinar" sobre lo que está cerca
  private avisar(cosa?: Cosa) {
    this.cosa = cosa;
    this.marca.clear();
    this.borde?.destroy();
    this.aviso.removeAll(true).setVisible(!!cosa);
    if (!cosa) return;
    const [x, y, w, h] = cosa.r;
    if (cosa.mueble) {
      const m = this.children.list.find((o) => (o as Phaser.GameObjects.Image).texture?.key === cosa.mueble) as Phaser.GameObjects.Image;
      this.borde = this.add.image(m.x - 4, m.y - 4, contorno(this, cosa.mueble)).setOrigin(0).setDepth(6);
    } else this.marca.lineStyle(3, 0xffe38a).strokeRoundedRect(x, y - 18, w, h + 22, 4); // la puerta, con su felpudo
    const t = this.add.text(42, 9, cosa.accion!, letra(15, '#ffffff', true));
    const ancho = t.width + 56;
    const g = panel(this.add.graphics(), 0, 0, ancho, 36);
    g.fillStyle(0xffffff).fillRoundedRect(9, 7, 23, 22, 5);
    const e = this.add.text(20, 18, 'E', letra(14, '#1b1230', true)).setOrigin(0.5);
    const zona = this.add.zone(0, 0, ancho, 36).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.accion());
    this.aviso.add([g, t, e, zona]).setPosition(Phaser.Math.Clamp(x + w / 2 - ancho / 2, 8, ANCHO - ancho - 8), Math.max(84, y - 44));
  }

  private accion() {
    if (this.tocarCarta) { this.tocarCarta(); return; }
    if (this.caja.visible) { this.caja.setVisible(false); return; }
    const c = this.cosa;
    if (!c || this.recoge > 0) return;
    if (c.puerta) {
      if (!this.llaves) { this.decir('Necesito encontrar las llaves de la moto primero.'); return; }
      guardar({ ...cargar(), nivel: 2 });
      this.enElCelular = true; // Zoe queda quieta durante la transición
      irA(this, 'Nivel2');
      return;
    }
    this.recoge = 700;
    let texto = c.texto!;
    if (c.llaves) {
      if (this.llaves) texto = 'Ya tengo las llaves...'; else notificacion();
      this.llaves = true;
      this.meta.setText('Salí a la calle por la puerta');
    }
    if (c.carta) {
      const p = cargar();
      if (!p.cartas.includes(c.carta)) { p.cartas.push(c.carta); guardar(p); notificacion(); }
    }
    const n = c.carta;
    this.time.delayedCall(700, () => {
      if (!n) { this.decir(texto); return; }
      this.tocarCarta = mostrarCarta(this, n, CARTAS[n], texto, () => { this.tocarCarta = undefined; });
    });
  }

  update(time: number, dt: number) {
    const t = this.teclas;
    const apretada = [t.E, t.ENTER, t.SPACE].map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean);
    if (this.enElCelular) return;
    if (apretada) this.accion();
    const libreUI = !this.caja.visible && this.recoge <= 0 && !this.tocarCarta;
    // la ayuda para moverse aparece cuando se cierra el primer diálogo
    if (this.ayudaPendiente && !this.caja.visible) {
      this.ayudaPendiente = false;
      const x0 = this.zoe.x, y0 = this.zoe.y;
      tutorial(this, 'Movete con WASD', () => Math.hypot(this.zoe.x - x0, this.zoe.y - y0) > 30);
    }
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
    // lo que está más abajo tapa a lo que está más arriba (profundidad = altura / 100)
    this.zoe.setTexture(clave).setDepth(this.zoe.y / 100);
    this.sombra.setPosition(this.zoe.x, this.zoe.y).setDepth(this.zoe.y / 100 - 0.01);
  }
}
