import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { sprite } from '../characters/personajes';
import { cancionFinal } from '../audio/cancion';
import { notificacion, paso as sonidoPaso } from '../audio/sonidos';
import * as TXT from '../dialogs/hotel';
import { cargar } from '../save/guardado';
import { crearInterfaz, Zona } from '../ui/dialogo';
import { crearCelular } from '../ui/celular';
import { letra } from '../ui/tema';
import { irA, presentar } from '../ui/transicion';

type Cosa = { r: Zona; accion: string; usar: () => void };

// Nivel 4, segunda parte: recepción y pasillo del Hotel Aurora
export class Nivel4Hotel extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private ui!: ReturnType<typeof crearInterfaz>;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private piso: 'lobby' | 'pasillo' = 'lobby';
  private cosas: Cosa[] = [];
  private cosa?: Cosa;
  private hablado = false;
  private saliendo = false;
  private dir = 'up';
  private enElCelular = false;

  constructor() { super('Nivel4Hotel'); }

  init(datos: { piso?: 'lobby' | 'pasillo' }) { this.piso = datos.piso ?? 'lobby'; }

  create() {
    this.cosa = undefined;
    this.saliendo = false;
    this.hablado = false;
    cancionFinal.empezar();
    for (const [anim, n] of [['idle', 2], ['walk', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) this.textura('zoe', d, anim, i);
    this.textura('mozo', 'down', 'idle', 0);
    this.cameras.main.setBounds(0, 0, ANCHO, ALTO);
    this.cameras.main.fadeIn(700, 18, 10, 36);

    const lobby = this.piso === 'lobby';
    if (lobby) this.lobby(); else this.pasillo();

    const [x, y] = lobby ? [480, 490] : [120, 430];
    this.dir = lobby ? 'up' : 'right';
    this.sombra = this.add.ellipse(x, y, 44, 12, 0x241226, 0.35);
    this.zoe = this.add.image(x, y, `zoe-idle-${this.dir}-0`).setOrigin(0.5, 0.96).setScale(2.4);

    this.ui = crearInterfaz(this);
    this.ui.contarCartas(cargar().cartas.length);
    this.ui.objetivo(lobby ? 'Encontrá a Valen: preguntá en recepción' : 'Seguí los papelitos hasta la terraza');
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.enElCelular = lobby;
    if (lobby) this.mensajear(); else this.ui.decir(TXT.PASILLO);
    presentar(this, 'Hotel Aurora', lobby ? 'Encontrá a Valen' : 'Último piso');
  }

  // al llegar, Zoe le escribe a Valen antes de ponerse a buscar
  private mensajear() {
    const k = 'zoe-phone-down-0';
    if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite('zoe', 'down', 'phone', 0))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.zoe.setTexture(k).setDepth(this.zoe.y / 100);
    const { enviar, escribir, limpiar } = crearCelular(this);
    this.time.delayedCall(2000, () => escribir('¿Dónde estás?', 'Zoe', () => {
      this.time.delayedCall(1500, () => { enviar('Buscame', 'Valen'); notificacion(); });
      this.time.delayedCall(4500, () => {
        limpiar();
        this.enElCelular = false;
        this.ui.decir(TXT.ENTRADA);
      });
    }));
  }

  private textura(quien: string, d: string, anim: string, i: number) {
    const k = `${quien}-${anim}-${d}-${i}`;
    if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite(quien, d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  // pared, zócalo y piso en damero, con pétalos marcando el camino
  private cuarto(pared: number, claro: number, oscuro: number, petalos: [number, number][]) {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(pared).fillRect(0, 0, ANCHO, 270);
    for (let x = 0; x < ANCHO; x += 40) g.fillStyle(0xffffff, 0.05).fillRect(x, 0, 18, 250);
    g.fillStyle(0xffe08a).fillRect(0, 250, ANCHO, 6).fillStyle(0x2a1c38).fillRect(0, 256, ANCHO, 14);
    for (let y = 270; y < ALTO; y += 45) for (let x = 0; x < ANCHO; x += 60)
      g.fillStyle(((x / 60 + (y - 270) / 45) % 2) ? oscuro : claro).fillRect(x, y, 60, 45);
    petalos.forEach(([x, y], i) => {
      for (let j = 0; j < 4; j++) g.fillStyle(j % 2 ? 0xff5fa2 : 0xd8283c).fillEllipse(x + ((i + j) * 17) % 34 - 17, y + (j * 11) % 22 - 11, 9, 6);
    });
    return g;
  }

  private lobby() {
    const g = this.cuarto(0x7a3b6a, 0xe9d9c4, 0xc9a98c, [[520, 450], [590, 410], [660, 375], [730, 345], [800, 315]]);
    // recepción
    this.add.image(230, 290, 'mozo-idle-down-0').setOrigin(0.5, 0.96).setScale(2.4);
    this.add.graphics().fillStyle(0x6b3a3c).fillRect(130, 250, 200, 76).fillStyle(0xffe08a).fillRect(130, 250, 200, 8);
    this.add.text(230, 292, 'RECEPCIÓN', letra(15, '#ffe9a0', true)).setOrigin(0.5);
    // ascensor
    g.fillStyle(0x8d929a).fillRect(420, 110, 120, 160).fillStyle(0x3a3742).fillRect(478, 110, 4, 160);
    this.add.text(480, 180, 'FUERA DE\nSERVICIO', { ...letra(13, '#1b1230', true), align: 'center', backgroundColor: '#fff1e6', padding: { x: 5, y: 4 } }).setOrigin(0.5);
    // escalera
    for (let i = 0; i < 7; i++) g.fillStyle(i % 2 ? 0x8c4a5c : 0xa85a6c).fillRect(770 + i * 8, 250 - i * 22, 160 - i * 16, 22);
    this.add.text(850, 225, '▲ TERRAZA', letra(16, '#ffe38a', true)).setOrigin(0.5);
    // sillón y planta
    g.fillStyle(0x2fa7a0).fillRoundedRect(40, 420, 150, 60, 14).fillStyle(0x24807a).fillRoundedRect(40, 400, 150, 30, 12);
    g.fillStyle(0x8c4a2c).fillRect(640, 236, 34, 34).fillStyle(0x327048).fillCircle(657, 214, 30).fillStyle(0x4a9156).fillCircle(647, 204, 18);
    this.add.text(ANCHO / 2, 50, 'HOTEL AURORA', letra(30, '#ff8fc8', true)).setOrigin(0.5);

    this.cosas = [
      { r: [130, 280, 200, 50], accion: 'Hablar con el conserje', usar: () => this.ui.decir(this.hablado ? TXT.CONSERJE_OTRA : TXT.CONSERJE, () => {
        if (!this.hablado) { this.hablado = true; notificacion(); this.ui.objetivo('Subí por la escalera'); }
      }) },
      { r: [430, 270, 100, 20], accion: 'Llamar al ascensor', usar: () => this.ui.decir(TXT.ASCENSOR) },
      { r: [780, 270, 140, 30], accion: 'Subir la escalera', usar: () => {
        if (!this.hablado) { this.ui.decir(TXT.ESPERA); return; }
        this.saliendo = true;
        this.cameras.main.fadeOut(600, 18, 10, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ piso: 'pasillo' }));
      } },
      { r: [40, 410, 150, 60], accion: 'Examinar', usar: () => this.ui.decir(TXT.SILLON) },
    ];
  }

  private pasillo() {
    const g = this.cuarto(0x3c2a6a, 0x8c2f4a, 0x7a2842, [[220, 430], [330, 415], [450, 390], [570, 360], [690, 330], [780, 305]]);
    const puerta = (x: number, nombre: string, color: number) => {
      g.fillStyle(0xffe08a).fillRect(x - 6, 94, 112, 176).fillStyle(color).fillRect(x, 100, 100, 170);
      g.fillStyle(0xffe9a0).fillCircle(x + 82, 190, 6);
      this.add.text(x + 50, 124, nombre, letra(18, '#fff1e6', true)).setOrigin(0.5);
    };
    puerta(170, '101', 0x5c3440);
    puerta(450, '102', 0x5c3440);
    puerta(750, 'TERRAZA', 0x2fa7a0);
    // globos de corazón en la puerta correcta
    for (const [x, y] of [[730, 120], [875, 105], [890, 165]]) {
      g.lineStyle(2, 0xfff1e6, 0.7).lineBetween(x, y, 800, 250);
      this.add.text(x, y, '♥', letra(46, '#ff4f8b', true)).setOrigin(0.5);
    }
    this.cosas = [
      { r: [180, 270, 80, 20], accion: 'Escuchar en la 101', usar: () => this.ui.decir(TXT.PUERTA_101) },
      { r: [460, 270, 80, 20], accion: 'Mirar la 102', usar: () => this.ui.decir(TXT.PUERTA_102) },
      { r: [760, 270, 80, 20], accion: 'Salir a la terraza', usar: () => { this.saliendo = true; notificacion(); irA(this, 'Nivel4', 1500); } },
    ];
  }

  update(time: number, dt: number) {
    const t = this.teclas;
    const apretada = [t.E, t.ENTER, t.SPACE].map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean);
    if (this.saliendo || this.enElCelular) return;
    if (apretada) { if (this.ui.abierto) this.ui.avanzar(); else this.cosa?.usar(); }

    const libre = !this.ui.abierto;
    const { x, y } = this.zoe;
    const lejos = ({ r: [a, b, w, h] }: Cosa) => Math.hypot(x - Phaser.Math.Clamp(x, a, a + w), y - Phaser.Math.Clamp(y, b, b + h));
    const cerca = libre ? this.cosas.filter((c) => lejos(c) < 45).sort((a, b) => lejos(a) - lejos(b))[0] : undefined;
    if (cerca !== this.cosa) {
      this.cosa = cerca;
      this.ui.avisar(cerca?.r, cerca?.accion, () => { if (!this.saliendo) cerca?.usar(); });
    }

    let dx = 0, dy = 0;
    if (libre) {
      dx = +(t.D.isDown || t.RIGHT.isDown) - +(t.A.isDown || t.LEFT.isDown);
      dy = +(t.S.isDown || t.DOWN.isDown) - +(t.W.isDown || t.UP.isDown);
      const p = this.input.activePointer;
      if (!dx && !dy && p.isDown && p.getDuration() > 150) {
        if (Math.abs(p.x - x) > 18) dx = Math.sign(p.x - x);
        if (Math.abs(p.y - y) > 18) dy = Math.sign(p.y - y);
      }
    }
    const paso = 0.23 * Math.min(dt, 50) * (dx && dy ? Math.SQRT1_2 : 1);
    this.zoe.x = Phaser.Math.Clamp(x + dx * paso, 30, ANCHO - 30);
    this.zoe.y = Phaser.Math.Clamp(y + dy * paso, this.piso === 'lobby' && this.zoe.x > 110 && this.zoe.x < 350 ? 345 : 290, ALTO - 10);
    if (dx || dy) this.dir = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';

    const andando = dx || dy;
    this.zoe.setTexture(andando ? `zoe-walk-${this.dir}-${Math.floor(time / 140) % 4}` : `zoe-idle-${this.dir}-${Math.floor(time / 600) % 2}`);
    if (andando && Math.floor(time / 280) !== Math.floor((time - dt) / 280)) sonidoPaso();
    this.zoe.setDepth(this.zoe.y / 100);
    this.sombra.setPosition(this.zoe.x, this.zoe.y).setDepth(this.zoe.y / 100 - 0.01);
  }
}
