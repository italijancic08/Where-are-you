import Phaser from 'phaser';
import { ALTO, ANCHO, COLOR } from '../config/juego';
import { sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import { cargar, guardar } from '../save/guardado';
import { notificacion, tecla } from '../audio/sonidos';

const MUNDO = 2400, PISO = 330;
type Forma = 'cama' | 'ropero' | 'sofa' | 'mesa' | 'heladera' | 'mesada' | 'maceta';
// x, base (línea donde apoya), ancho, alto y fondo
type Mueble = { nombre: string; forma: Forma; x: number; base: number; w: number; h: number; f: number; color: number; texto: string; carta?: number; llaves?: boolean };

const MUEBLES: Mueble[] = [
  { nombre: 'Cama', forma: 'cama', x: 60, base: 390, w: 230, h: 60, f: 40, color: 0xe2668f, texto: 'Solo la almohada. Acá no están.' },
  { nombre: 'Ropero', forma: 'ropero', x: 390, base: 355, w: 130, h: 220, f: 26, color: 0x7a4a3c, texto: 'Entre la ropa había un sobre...', carta: 1 },
  { nombre: 'Sofá', forma: 'sofa', x: 760, base: 375, w: 240, h: 70, f: 36, color: 0x5b3a8c, texto: '¡Las llaves! Estaban entre los almohadones.', llaves: true },
  { nombre: 'Mesa', forma: 'mesa', x: 920, base: 465, w: 130, h: 55, f: 30, color: 0x9a6a48, texto: 'Un vaso y el control remoto. Nada de llaves.' },
  { nombre: 'Heladera', forma: 'heladera', x: 1260, base: 362, w: 100, h: 200, f: 28, color: 0xdfe6ea, texto: 'No, Zoe. No guardaste las llaves en la heladera.' },
  { nombre: 'Mesada', forma: 'mesada', x: 1420, base: 362, w: 250, h: 90, f: 30, color: 0x6fb8b8, texto: 'Platos, café... las llaves no.' },
  { nombre: 'Maceta', forma: 'maceta', x: 2060, base: 385, w: 74, h: 60, f: 26, color: 0xc0643c, texto: 'Debajo de la maceta hay algo escondido.', carta: 2 },
];

const tono = (c: number, k: number) => Phaser.Display.Color.GetColor(
  Math.min(255, ((c >> 16) & 255) * k), Math.min(255, ((c >> 8) & 255) * k), Math.min(255, (c & 255) * k));

// Caja en 3/4: cara superior clara, costado oscuro y frente
function caja(g: Phaser.GameObjects.Graphics, x: number, base: number, w: number, h: number, f: number, c: number) {
  const y = base - h, d = f * 0.6;
  const cara = (color: number, p: number[]) => {
    const v = [0, 2, 4, 6].map((i) => new Phaser.Math.Vector2(p[i], p[i + 1]));
    g.fillStyle(color).fillPoints(v, true); g.lineStyle(3, 0x1a0f1e).strokePoints(v, true);
  };
  cara(tono(c, 1.25), [x, y, x + d, y - f, x + w + d, y - f, x + w, y]);
  cara(tono(c, 0.65), [x + w, y, x + w + d, y - f, x + w + d, base - f, x + w, base]);
  cara(c, [x, y, x + w, y, x + w, base, x, base]);
}

export class Nivel1 extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private aviso!: Phaser.GameObjects.Text;
  private dialogo!: Phaser.GameObjects.Text;
  private estado!: Phaser.GameObjects.Text;
  private llaves = false;
  private tiempo = 0;
  private recoge = 0;
  private dir = 'right';

  constructor() { super('Nivel1'); }

  create() {
    this.llaves = false; this.recoge = 0;
    this.fondo();
    MUEBLES.forEach((m) => this.mueble(m));
    for (const [anim, n] of [['idle', 2], ['walk', 4], ['pick', 4]] as const)
      for (const dir of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) {
        const k = `zoe-${anim}-${dir}-${i}`;
        if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite('zoe', dir, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    this.sombra = this.add.ellipse(200, 450, 84, 20, 0x000000, 0.35);
    this.zoe = this.add.image(200, 450, 'zoe-idle-right-0').setOrigin(0.5, 0.96);
    this.cameras.main.setBounds(0, 0, MUNDO, ALTO).startFollow(this.zoe, true, 0.12, 1, 0, 180);

    const letra = { fontFamily: 'monospace', fontSize: '18px', color: COLOR.claro };
    const fijo = (x: number, y: number, extra = {}) => this.add.text(x, y, '', { ...letra, ...extra }).setScrollFactor(0).setDepth(1000);
    this.estado = fijo(16, 12, { backgroundColor: '#1b1035cc', padding: { x: 10, y: 6 } });
    this.aviso = fijo(ANCHO / 2, 70, { backgroundColor: '#46286e', padding: { x: 16, y: 10 } }).setOrigin(0.5).setInteractive().on('pointerdown', () => this.accion());
    this.dialogo = fijo(ANCHO / 2, 180, { backgroundColor: '#1b1035ee', padding: { x: 24, y: 18 }, align: 'center', wordWrap: { width: 560 } })
      .setOrigin(0.5).setVisible(false).setInteractive().on('pointerdown', () => this.dialogo.setVisible(false));
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.hud();
    this.mostrar('Zoe: ¿Dónde estaran las llaves?\nFlechas o WASD para moverte (o usando el touchpad).');
  }

  private fondo() {
    const g = this.add.graphics().setDepth(0);
    const r = (c: number, x: number, y: number, w: number, h: number) => g.fillStyle(c).fillRect(x, y, w, h);
    const ventana = (x: number) => { r(0xfff1e6, x, 90, 130, 130); r(0xf7836a, x + 8, 98, 114, 114); r(0xffd27a, x + 8, 170, 114, 42); r(0xfff1e6, x + 62, 98, 6, 114); };
    [['Habitación', 0xd98aa6, 0x9a6a58], ['Living', 0xe8b98a, 0x8a5a44], ['Cocina', 0x9cc7c4, 0xc9c2b6]].forEach(([nombre, pared, piso], i) => {
      const x = i * 600;
      r(pared as number, x, 0, 600, PISO); r(tono(pared as number, 0.7), x, PISO - 16, 600, 16); r(piso as number, x, PISO, 600, ALTO - PISO);
      this.add.text(x + 300, 40, nombre as string, { fontFamily: 'monospace', fontSize: '18px', color: '#2a1846' }).setOrigin(0.5).setDepth(1);
    });
    // patio: atardecer, cerco, pasto y palmera
    [0x4a2674, 0x7a3285, 0xb34286, 0xe25c7c, 0xfdae66].forEach((c, i) => r(c, 1800, i * 66, 600, 66));
    for (let x = 1800; x < 2400; x += 34) r(0x3b265f, x, 230, 24, 100);
    r(0x4f7a48, 1800, PISO, 600, ALTO - PISO);
    r(0x2d1d4e, 1920, 100, 14, 230);
    [[-70, 10], [-45, -30], [0, -45], [45, -30], [70, 10]].forEach(([dx, dy]) => g.lineStyle(12, 0x1d4a38).lineBetween(1927, 105, 1927 + dx, 105 + dy));
    ventana(150); ventana(1060); ventana(1470);
    r(0x6b3a3c, 660, 100, 110, 80); r(0x6fe0e0, 668, 108, 94, 64);
    // tablas del piso en perspectiva
    g.lineStyle(2, 0x000000, 0.18);
    for (let x = 0; x <= 1800; x += 75) g.lineBetween(x, PISO, x - (x % 600 - 300) * 0.35, ALTO);
    for (const y of [360, 405, 470]) g.lineBetween(0, y, 1800, y);
    // divisiones entre ambientes, con profundidad
    for (const x of [600, 1200, 1800]) { r(0x2a1846, x - 9, 0, 18, PISO); g.fillStyle(0x46286e).fillTriangle(x - 9, PISO, x + 9, PISO, x - 30, PISO + 34); }
    caja(g, 2340, 440, 30, 210, 90, 0xf2a65a);
    this.add.text(2355, 190, 'Salida', { fontFamily: 'monospace', fontSize: '16px', color: COLOR.claro, backgroundColor: '#000a' }).setOrigin(0.5).setDepth(1);
  }

  private mueble(m: Mueble) {
    const g = this.add.graphics().setDepth(m.base);
    const { x, base, w, h, f, color: c } = m;
    g.fillStyle(0x000000, 0.25).fillEllipse(x + w / 2 + 12, base - 4, w + 40, 26);
    if (m.forma === 'cama') { caja(g, x, base, w, h, f, 0x7a4a3c); caja(g, x + 6, base - h, w - 12, 22, f - 6, c); caja(g, x + 14, base - h - 22, 60, 16, 20, 0xfff1e6); }
    else if (m.forma === 'sofa') { caja(g, x + 10, base - 30, w - 20, h + 30, 14, c); caja(g, x, base, w, 44, f, c); caja(g, x, base - 44, 30, 34, f, c); caja(g, x + w - 30, base - 44, 30, 34, f, c); }
    else if (m.forma === 'mesa') { g.fillStyle(0x4a2f23).fillRect(x + 8, base - h, 12, h).fillRect(x + w - 20, base - h, 12, h); caja(g, x, base - h + 12, w, 12, f, c); }
    else if (m.forma === 'maceta') { caja(g, x, base, w, h, f, c); [[20, -20], [38, -50], [58, -24], [40, -16]].forEach(([dx, dy]) => g.fillStyle(0x3f8a52).fillEllipse(x + dx, base - h + dy, 34, 50)); }
    else {
      caja(g, x, base, w, h, f, c);
      g.lineStyle(3, 0x1a0f1e, 0.7);
      if (m.forma === 'heladera') g.lineBetween(x, base - h * 0.62, x + w, base - h * 0.62);
      else for (let v = x + (m.forma === 'ropero' ? w / 2 : 62); v < x + w; v += 62) g.lineBetween(v, base - h + 8, v, base - 8);
      g.fillStyle(0x1a0f1e).fillRect(x + w / 2 - 12, base - h / 2, 6, 22);
    }
  }

  private hud() { this.estado.setText(`Llaves: ${this.llaves ? 'sí' : 'no'}   Cartas: ${cargar().cartas.length}/4`); }
  private mostrar(texto: string) { this.dialogo.setText(texto).setVisible(true); }
  private cerca(): Mueble | undefined {
    const { x, y } = this.zoe;
    return MUEBLES.find((m) => x > m.x - 50 && x < m.x + m.w + 50 && y > m.base - m.f - 35 && y < m.base + 50);
  }

  private accion() {
    if (this.dialogo.visible) { this.dialogo.setVisible(false); return; }
    const m = this.cerca();
    if (!m) return;
    this.recoge = 700;
    let texto = m.texto;
    if (m.llaves) { if (this.llaves) texto = 'Ya tengo las llaves.'; else notificacion(); this.llaves = true; }
    if (m.carta) {
      const p = cargar();
      if (!p.cartas.includes(m.carta)) { p.cartas.push(m.carta); guardar(p); notificacion(); }
      texto += `\n\n${CARTAS[m.carta]}`;
    }
    this.time.delayedCall(700, () => this.mostrar(texto));
    this.hud();
  }

  update(_: number, dt: number) {
    const t = this.teclas, J = Phaser.Input.Keyboard.JustDown;
    if ([t.E, t.ENTER, t.SPACE].map((k) => J(k)).some(Boolean) && this.recoge <= 0) this.accion();
    const m = this.cerca(), libreUI = !this.dialogo.visible && this.recoge <= 0;
    this.aviso.setText(m ? `Revisar: ${m.nombre.toLowerCase()} (E)` : '').setVisible(!!m && libreUI);

    let dx = 0, dy = 0;
    if (libreUI) {
      dx = +(t.D.isDown || t.RIGHT.isDown) - +(t.A.isDown || t.LEFT.isDown);
      dy = +(t.S.isDown || t.DOWN.isDown) - +(t.W.isDown || t.UP.isDown);
      const p = this.input.activePointer;
      const enAviso = this.aviso.visible && Math.abs(p.x - this.aviso.x) < this.aviso.width / 2 && Math.abs(p.y - this.aviso.y) < 30;
      if (!dx && !dy && p.isDown && !enAviso && p.getDuration() > 120) {
        const vx = p.x + this.cameras.main.scrollX - this.zoe.x, vy = p.y - this.zoe.y + 60;
        if (Math.abs(vx) > 20) dx = Math.sign(vx);
        if (p.y > PISO && Math.abs(p.y - this.zoe.y) > 14) dy = Math.sign(p.y - this.zoe.y);
        else if (!dx && Math.abs(vy) > 200) dy = Math.sign(vy);
      }
    }
    if (dx || dy) {
      const paso = 0.24 * Math.min(dt, 50);
      const libre = (x: number, y: number) => y > 350 && y < 525 && x > 30 && x < MUNDO - 30
        && !MUEBLES.some((o) => x > o.x - 24 && x < o.x + o.w + 24 && y > o.base - o.f && y < o.base + 8);
      if (libre(this.zoe.x + dx * paso, this.zoe.y)) this.zoe.x += dx * paso;
      if (libre(this.zoe.x, this.zoe.y + dy * paso * 0.65)) this.zoe.y += dy * paso * 0.65;
      this.dir = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    const antes = Math.floor(this.tiempo / 140);
    this.tiempo += dt;
    this.recoge -= dt;
    let clave = `zoe-idle-${this.dir}-${Math.floor(this.tiempo / 600) % 2}`;
    if (this.recoge > 0) clave = `zoe-pick-down-${Math.min(3, Math.floor((700 - this.recoge) / 175))}`;
    else if (dx || dy) {
      const cuadro = Math.floor(this.tiempo / 140);
      clave = `zoe-walk-${this.dir}-${cuadro % 4}`;
      if (cuadro !== antes && cuadro % 2) tecla();
    }
    // más cerca de la cámara, más grande
    const escala = 3.6 + ((this.zoe.y - 350) / 175) * 0.8;
    this.zoe.setTexture(clave).setScale(escala).setDepth(this.zoe.y);
    this.sombra.setPosition(this.zoe.x, this.zoe.y - 2).setScale(escala / 4).setDepth(this.zoe.y - 1);

    if (this.zoe.x > 2300 && libreUI) {
      if (!this.llaves) { this.zoe.x = 2290; this.mostrar('Necesito encontrar las llaves de la moto primero.'); return; }
      guardar({ ...cargar(), nivel: 2 });
      window.location.href = './prototipo/viaje.html';
    }
  }
}
