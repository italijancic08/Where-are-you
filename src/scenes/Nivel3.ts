import Phaser from 'phaser';
import { ALTO, ANCHO, COLOR } from '../config/juego';
import { face, sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import { cargar, guardar } from '../save/guardado';
import { notificacion } from '../audio/sonidos';

const MUNDO = 1920, PISO = 330;
type Punto = { id: string; x: number; y: number; aviso: string };
const PUNTOS: Punto[] = [
  { id: 'barra', x: 250, y: 370, aviso: 'Hablar con el mozo' },
  { id: 'mesa', x: 620, y: 440, aviso: 'Revisar la mesa' },
  { id: 'rocola', x: 900, y: 370, aviso: 'Revisar la rocola' },
  { id: 'palmera', x: 1400, y: 390, aviso: 'Revisar la palmera' },
  { id: 'cano', x: 1800, y: 420, aviso: 'Hablar' },
];

export class Nivel3 extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private aviso!: Phaser.GameObjects.Text;
  private dialogo!: Phaser.GameObjects.Text;
  private cola: string[] = [];
  private foto = false;
  private retrato!: Phaser.GameObjects.Image;
  private alCerrar?: () => void;
  private cerrarFoto?: () => void;
  private dir = 'right';

  constructor() { super('Nivel3'); }
  preload() { this.load.image('pista', 'assets/fotos/pista.png'); }

  create() {
    this.foto = false; this.cola = []; this.alCerrar = undefined; this.cerrarFoto = undefined;
    guardar({ ...cargar(), nivel: 3 });
    const g = this.add.graphics();
    const r = (c: number, x: number, y: number, w: number, h: number) => g.fillStyle(c).fillRect(x, y, w, h);
    // salón
    r(0x6fb8b8, 0, 0, 1100, PISO); r(0xfff1e6, 0, PISO - 60, 1100, 60); r(0xd9a0a8, 0, PISO, 1100, ALTO - PISO);
    for (let x = 0; x < 1100; x += 60) for (let y = PISO; y < ALTO; y += 60) if ((x + y - PISO) % 120 === 0) r(0xfff1e6, x, y, 60, 60);
    r(0x7a4a3c, 130, 250, 250, 100); r(0xff5fa2, 120, 240, 270, 16);            // barra
    r(0x7a4a3c, 560, 400, 130, 16); r(0x4a2f23, 618, 416, 14, 50);              // mesa
    r(0x8a2f52, 860, 200, 90, 150); r(0xffe9a0, 872, 214, 66, 50);              // rocola
    // terraza frente al mar
    [0x46286e, 0x7a3b85, 0xc2508a, 0xf8a35f].forEach((c, i) => r(c, 1100, i * 55, 820, 55));
    r(0x1d5f86, 1100, 220, 820, 110); r(0xb98a62, 1100, PISO, 820, ALTO - PISO);
    for (let x = 1100; x < MUNDO; x += 50) r(0xfff1e6, x, 285, 8, 45);
    r(0xfff1e6, 1100, 282, 820, 8);
    r(0x6b3a3c, 1415, 190, 18, 180);                                            // palmera
    [[-60, 5], [-30, -35], [30, -35], [60, 5]].forEach(([dx, dy]) => g.lineStyle(14, 0x1d4a38).lineBetween(1424, 195, 1424 + dx, 195 + dy));
    this.add.text(480, 70, 'CAFÉ FLAMINGO', { fontFamily: 'monospace', fontSize: '34px', color: COLOR.rosa }).setOrigin(0.5);

    for (const [anim, n] of [['idle', 2], ['walk', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) this.textura('zoe', d, anim, i);
    for (let i = 0; i < 2; i++) this.textura('cano', 'down', 'idle', i);
    const cano = this.add.image(1800, 420, 'cano-idle-down-0').setOrigin(0.5, 0.96).setScale(4.2).setDepth(420);
    this.time.addEvent({ delay: 600, loop: true, callback: () => cano.setTexture(cano.texture.key.endsWith('0') ? 'cano-idle-down-1' : 'cano-idle-down-0') });
    this.zoe = this.add.image(60, 440, 'zoe-idle-right-0').setOrigin(0.5, 0.96).setScale(4);
    this.cameras.main.setBounds(0, 0, MUNDO, ALTO).startFollow(this.zoe, true, 0.12, 1);

    const fijo = (y: number) => this.add.text(ANCHO / 2, y, '', {
      fontFamily: 'monospace', fontSize: '18px', color: COLOR.claro, backgroundColor: '#1b1035ee',
      padding: { x: 20, y: 12 }, align: 'center', wordWrap: { width: 600 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1000).setVisible(false).setInteractive();
    this.aviso = fijo(40).on('pointerdown', () => this.accion());
    this.dialogo = fijo(130).on('pointerdown', () => this.accion());
    for (const q of ['zoe', 'cano'])
      if (!this.textures.exists(`cara-${q}`)) this.textures.addCanvas(`cara-${q}`, face(q))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.retrato = this.add.image(90, 130, 'cara-zoe').setScale(2).setScrollFactor(0).setDepth(1001).setVisible(false);
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.decir('Zoe: ¿Valen...? No está. Alguien tiene que saber algo.');
  }

  private textura(quien: string, d: string, anim: string, i: number) {
    const k = `${quien}-${anim}-${d}-${i}`;
    if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite(quien, d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  private decir(...lineas: string[]) {
    this.cola = lineas.slice(1);
    this.mostrar(lineas[0]);
  }
  private mostrar(texto: string) {
    this.dialogo.setText(texto).setVisible(true);
    const quien = /^(Zoe|Cano):/.exec(texto)?.[1].toLowerCase();
    if (quien) this.retrato.setTexture(`cara-${quien}`);
    this.retrato.setVisible(!!quien);
  }
  private carta(n: number, donde: string) {
    const p = cargar();
    if (!p.cartas.includes(n)) { p.cartas.push(n); guardar(p); notificacion(); }
    this.decir(`${donde} (${p.cartas.length}/4 cartas)`, CARTAS[n]);
  }
  private cerca() { return PUNTOS.find((p) => Math.abs(this.zoe.x - p.x) < 100 && Math.abs(this.zoe.y - p.y) < 80); }

  private accion() {
    if (this.cerrarFoto) { this.cerrarFoto(); return; }
    if (this.dialogo.visible) {
      const sig = this.cola.shift();
      if (sig) this.mostrar(sig);
      else { this.dialogo.setVisible(false); this.retrato.setVisible(false); const fin = this.alCerrar; this.alCerrar = undefined; fin?.(); }
      return;
    }
    const p = this.cerca();
    if (!p) return;
    if (p.id === 'barra') this.decir('Mozo: ¿Buscás a Valen? Se fue hace un rato.', 'Mozo: Le dejó algo a un amigo suyo, Cano. Rulos, lentes negros... está en la terraza.');
    else if (p.id === 'mesa') this.carta(3, 'Debajo de la taza había un sobre.');
    else if (p.id === 'palmera') this.carta(4, 'Atada a la palmera había otra carta.');
    else if (p.id === 'rocola') this.decir('La rocola marca la canción “Drive”. Qué casualidad...');
    else if (this.foto) this.decir('Cano: ¡Dale, Zoe! Te está esperando en el Hotel Aurora.');
    else {
      this.foto = true;
      this.alCerrar = () => this.entregar();
      this.decir('Zoe: ¡Cano! ¿Viste a Valen?', 'Cano: Te estaba esperando. Me dejó esto para vos.');
    }
  }

  // La foto queda en pantalla hasta que se toca algo (con un mínimo para que no se cierre sin querer)
  private entregar() {
    notificacion();
    const foto = this.add.image(ANCHO / 2, 260, 'pista').setScrollFactor(0).setDepth(900);
    foto.setScale(360 / foto.height);
    const ayuda = this.add.text(ANCHO / 2, 490, 'Tocá para guardar la foto', {
      fontFamily: 'monospace', fontSize: '18px', color: COLOR.claro, backgroundColor: '#1b1035ee', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(900).setVisible(false);
    const desde = this.time.now;
    const cerrar = () => {
      if (this.time.now - desde < 1500) return;
      this.input.off('pointerdown', cerrar);
      this.cerrarFoto = undefined;
      foto.destroy(); ayuda.destroy();
      this.decir('Cano: Valen está en la terraza del Hotel Aurora. “Arriba, donde se ve todo”.', 'Continuará... Nivel 4: Por fin juntos.');
    };
    this.cerrarFoto = cerrar;
    this.input.on('pointerdown', cerrar);
    this.time.delayedCall(1500, () => { if (ayuda.active) ayuda.setVisible(true); });
  }

  update(_: number, dt: number) {
    const t = this.teclas;
    if ([t.E, t.ENTER, t.SPACE].map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean)) this.accion();
    const p = this.cerca(), libre = !this.dialogo.visible && !this.cerrarFoto;
    this.aviso.setText(p ? `${p.aviso} (E)` : '').setVisible(!!p && libre);
    let dx = 0, dy = 0;
    if (libre) {
      dx = +(t.D.isDown || t.RIGHT.isDown) - +(t.A.isDown || t.LEFT.isDown);
      dy = +(t.S.isDown || t.DOWN.isDown) - +(t.W.isDown || t.UP.isDown);
      const m = this.input.activePointer;
      // en el celular: mantené el dedo hacia donde querés ir
      if (!dx && !dy && m.isDown && m.y > 80 && m.getDuration() > 120) {
        const vx = m.x + this.cameras.main.scrollX - this.zoe.x, vy = m.y - this.zoe.y;
        if (Math.abs(vx) > 20) dx = Math.sign(vx);
        if (Math.abs(vy) > 20) dy = Math.sign(vy);
      }
    }
    const paso = 0.24 * Math.min(dt, 50);
    this.zoe.x = Phaser.Math.Clamp(this.zoe.x + dx * paso, 30, MUNDO - 30);
    this.zoe.y = Phaser.Math.Clamp(this.zoe.y + dy * paso * 0.65, 365, 525);
    if (dx || dy) this.dir = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    const a = dx || dy ? `walk-${this.dir}-${Math.floor(this.time.now / 140) % 4}` : `idle-${this.dir}-${Math.floor(this.time.now / 600) % 2}`;
    this.zoe.setTexture(`zoe-${a}`).setDepth(this.zoe.y);
  }
}
