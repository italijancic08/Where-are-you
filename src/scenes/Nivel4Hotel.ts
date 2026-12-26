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
import { dibujarLobby, dibujarMostrador, dibujarPasillo, globo, marcar, Silueta } from '../ui/hotel';
import { iluminarLobby, iluminarPasillo } from '../ui/luz';
import { activarPausa } from '../ui/pausa';

type Cosa = { id: Silueta; r: Zona; accion: string; usar: () => void };

// Nivel 4, segunda parte: recepción y pasillo del Hotel Aurora
export class Nivel4Hotel extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private ui!: ReturnType<typeof crearInterfaz>;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private piso: 'lobby' | 'pasillo' = 'lobby';
  private cosas: Cosa[] = [];
  private cosa?: Cosa;
  private borde?: Phaser.GameObjects.Image;
  private hablado = false;
  private saliendo = false;
  private dir = 'up';
  private enElCelular = false;

  constructor() { super('Nivel4Hotel'); }

  init(datos: { piso?: 'lobby' | 'pasillo' }) { this.piso = datos.piso ?? 'lobby'; }

  create() {
    this.cosa = undefined;
    this.borde = undefined;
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
    if (lobby) iluminarLobby(this); else iluminarPasillo(this);
    activarPausa(this);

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

  private lobby() {
    dibujarLobby(this);
    this.add.image(230, 290, 'mozo-idle-down-0').setOrigin(0.5, 0.96).setScale(2.4);
    dibujarMostrador(this);
    this.add.text(230, 292, 'RECEPCIÓN', letra(14, '#ffe9a0', true)).setOrigin(0.5);
    this.add.text(480, 180, 'FUERA DE\nSERVICIO', { ...letra(13, '#1b1230', true), align: 'center', backgroundColor: '#fff1e6', padding: { x: 5, y: 4 } }).setOrigin(0.5).setAngle(-5);
    this.add.text(854, 122, '▲ TERRAZA', letra(14, '#ffe38a', true)).setOrigin(0.5).setStroke('#3a1a2a', 4);
    this.add.text(525, 40, 'HOTEL AURORA', letra(27, '#fff1fb', true)).setOrigin(0.5).setStroke('#c22ac0', 5).setShadow(0, 0, '#ff4fd0', 14, true, true);
    this.cosas = [
      { id: 'conserje', r: [130, 280, 200, 50], accion: 'Hablar con el conserje', usar: () => this.ui.decir(this.hablado ? TXT.CONSERJE_OTRA : TXT.CONSERJE, () => {
        if (!this.hablado) { this.hablado = true; notificacion(); this.ui.objetivo('Subí por la escalera'); }
      }) },
      { id: 'ascensor', r: [430, 270, 100, 20], accion: 'Llamar al ascensor', usar: () => this.ui.decir(TXT.ASCENSOR) },
      { id: 'escalera', r: [780, 270, 140, 30], accion: 'Subir la escalera', usar: () => {
        if (!this.hablado) { this.ui.decir(TXT.ESPERA); return; }
        this.saliendo = true;
        this.cameras.main.fadeOut(600, 18, 10, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ piso: 'pasillo' }));
      } },
      { id: 'sillon', r: [40, 410, 150, 60], accion: 'Examinar', usar: () => this.ui.decir(TXT.SILLON) },
    ];
  }

  private pasillo() {
    dibujarPasillo(this);
    for (const [x, nombre] of [[220, '101'], [500, '102'], [800, 'TERRAZA']] as const)
      this.add.text(x, 118, nombre, letra(16, '#3a1a2a', true)).setOrigin(0.5).setBackgroundColor('#f4cf7a').setPadding(7, 3);
    // globos de corazón en la puerta correcta
    [[730, 130], [872, 112], [890, 175]].forEach(([x, y], i) => globo(this, x, y, i));
    this.cosas = [
      { id: 'puerta101', r: [180, 270, 80, 20], accion: 'Escuchar en la 101', usar: () => this.ui.decir(TXT.PUERTA_101) },
      { id: 'puerta102', r: [460, 270, 80, 20], accion: 'Mirar la 102', usar: () => this.ui.decir(TXT.PUERTA_102) },
      { id: 'terraza', r: [760, 270, 80, 20], accion: 'Salir a la terraza', usar: () => { this.saliendo = true; notificacion(); irA(this, 'Nivel4', 1500); } },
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
      this.ui.avisar(cerca?.r, cerca?.accion, () => { if (!this.saliendo) cerca?.usar(); }, false);
      this.borde?.destroy();
      this.borde = cerca && marcar(this, cerca.id);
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
