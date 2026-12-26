import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { sprite } from '../characters/personajes';
import { CARTAS } from '../dialogs/cartas';
import * as TXT from '../dialogs/nivel3';
import { cargar, guardar } from '../save/guardado';
import { notificacion, paso as sonidoPaso } from '../audio/sonidos';
import { boton } from '../controls/boton';
import { musica } from '../audio/musica';
import { irA, presentar } from '../ui/transicion';
import { mostrarCarta } from '../ui/carta';
import { letra, panel } from '../ui/tema';
import { crearInterfaz, Linea, Zona } from '../ui/dialogo';
import { animarCafe, dibujarCafe, MUNDO } from '../ui/cafe';
import { contorno } from '../ui/casa';
import { iluminarCafe } from '../ui/luz';
import { activarPausa } from '../ui/pausa';

// r: zona de alcance; marco: contorno amarillo, ajustado al dibujo
type Cosa = { id: string; r: Zona; marco: Zona; accion: string; alcance?: number; agacha?: boolean };
const COSAS: Cosa[] = [
  { id: 'mozo', r: [196, 176, 248, 80], marco: [298, 112, 46, 86], accion: 'Hablar con el mozo', alcance: 52 },
  { id: 'cano', r: [1436, 248, 48, 96], marco: [1436, 236, 48, 106], accion: 'Hablar con Cano' },
  { id: 'mesa3', r: [680, 325, 90, 45], marco: [668, 320, 114, 56], accion: 'Revisar la mesa', agacha: true },
  { id: 'palmera', r: [1232, 300, 66, 52], marco: [1224, 286, 82, 66], accion: 'Revisar la palmera', agacha: true },
  { id: 'rocola', r: [857, 120, 66, 94], marco: [855, 86, 80, 128], accion: 'Mirar la rocola' },
  { id: 'pizarra', r: [460, 88, 90, 70], marco: [460, 88, 90, 48], accion: 'Leer la pizarra' },
  { id: 'corcho', r: [612, 88, 100, 70], marco: [612, 88, 100, 48], accion: 'Ver las fotos' },
  { id: 'gato', r: [272, 444, 48, 28], marco: [268, 440, 66, 36], accion: 'Acariciar al gato', agacha: true, alcance: 46 },
  { id: 'mesa1', r: [485, 245, 90, 45], marco: [473, 240, 114, 56], accion: 'Examinar' },
  { id: 'mesa2', r: [485, 395, 90, 45], marco: [473, 390, 114, 56], accion: 'Examinar' },
  { id: 'flamenco', r: [936, 180, 36, 78], marco: [944, 176, 36, 82], accion: 'Examinar' },
  { id: 'catalejo', r: [1390, 176, 52, 52], marco: [1391, 172, 50, 56], accion: 'Usar el catalejo' },
  { id: 'tabla', r: [1452, 372, 62, 96], marco: [1454, 370, 62, 98], accion: 'Examinar' },
  { id: 'sombrilla', r: [1310, 430, 60, 45], marco: [1284, 360, 112, 118], accion: 'Sentir la brisa' },
  { id: 'moto', r: [12, 208, 132, 86], marco: [10, 208, 128, 84], accion: 'Mirar la moto' },
];
// zonas caminables: vereda, puerta, salón, puerta y terraza
const PISOS: Zona[] = [[80, 200, 60, 282], [126, 318, 70, 66], [180, 156, 794, 330], [950, 314, 82, 70], [1018, 196, 488, 302]];
// lo que no se puede atravesar (según la posición de los pies)
const SOLIDOS: Zona[] = [
  [165, 140, 290, 126], [218, 272, 34, 20], [298, 272, 34, 20], [378, 272, 34, 20],
  [464, 262, 132, 26], [464, 412, 132, 26], [659, 342, 132, 26], [180, 438, 188, 52],
  [855, 150, 70, 66], [934, 450, 42, 28], [180, 156, 42, 24], [568, 156, 40, 18], [936, 228, 36, 28],
  [1085, 290, 50, 24], [1105, 440, 50, 24], [1315, 450, 50, 24], [1230, 318, 70, 36],
  [1388, 208, 50, 22], [1450, 440, 66, 30], [10, 262, 136, 32], [80, 458, 48, 24], [1444, 328, 32, 24],
];
// dibujo al que sigue el contorno de cada cosa (mozo, Cano, moto y palmera van aparte)
const DIBUJOS: Record<string, string> = {
  mesa1: 'n3-mesa1', mesa2: 'n3-mesa2', mesa3: 'n3-mesa3', rocola: 'n3-rocola', pizarra: 'n3-pizarra', corcho: 'n3-corcho',
  gato: 'n3-gato', flamenco: 'n3-flamenco', catalejo: 'n3-catalejo', tabla: 'n3-tablas', sombrilla: 'n3-sombrilla3',
};
const dentro = (x: number, y: number, [a, b, w, h]: Zona) => x >= a && x <= a + w && y >= b && y <= b + h;

export class Nivel3 extends Phaser.Scene {
  private zoe!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private cano!: Phaser.GameObjects.Image;
  private mozo!: Phaser.GameObjects.Image;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private ui!: ReturnType<typeof crearInterfaz>;
  private cosa?: Cosa;
  private borde?: Phaser.GameObjects.Image;
  private hablado = false;
  private foto = false;
  private final = false;
  private ocupado = false;
  private recoge = 0;
  private dir = 'right';
  private cancion!: ReturnType<typeof musica>;
  private tema = 0;
  private miroRocola = false;
  private tocarFoto?: () => void;

  constructor() { super('Nivel3'); }
  preload() { this.load.image('pista', 'assets/fotos/pista.png'); }

  create() {
    this.hablado = this.foto = this.final = this.ocupado = false;
    this.recoge = 0; this.tema = 0; this.miroRocola = false; this.dir = 'right'; this.cosa = undefined; this.borde = undefined; this.tocarFoto = undefined;
    guardar({ ...cargar(), nivel: 3 });

    dibujarCafe(this);
    animarCafe(this);
    iluminarCafe(this);
    activarPausa(this);
    // la canción del café se apaga al salir del nivel
    this.cancion = musica(this, TXT.ROCOLA[0].ruta, 0.5);

    for (const [anim, n] of [['idle', 2], ['walk', 4], ['pick', 4]] as const)
      for (const d of ['down', 'up', 'left', 'right']) for (let i = 0; i < n; i++) this.textura('zoe', d, anim, i);
    for (const q of ['cano', 'mozo']) for (const d of ['down', 'left', 'right']) for (let i = 0; i < 2; i++) this.textura(q, d, 'idle', i);
    const persona = (quien: string, x: number, y: number) => {
      this.add.ellipse(x, y, 44, 12, 0x241226, 0.3).setDepth(y - 1);
      return this.add.image(x, y, `${quien}-idle-down-0`).setOrigin(0.5, 0.96).setScale(2.2).setDepth(y);
    };
    this.mozo = persona('mozo', 320, 212);
    this.cano = persona('cano', 1460, 340);
    this.sombra = this.add.ellipse(115, 372, 44, 12, 0x241226, 0.3);
    this.zoe = this.add.image(115, 372, 'zoe-idle-right-0').setOrigin(0.5, 0.96).setScale(2.2);

    this.cameras.main.setBounds(0, 0, MUNDO, ALTO).startFollow(this.zoe, true, 0.1, 1);
    this.cameras.main.fadeIn(700, 27, 16, 53);
    presentar(this, 'Capítulo 3', 'La sorpresa');

    this.ui = crearInterfaz(this);
    this.ui.objetivo('Preguntá por Valen en el café');
    this.ui.contarCartas(cargar().cartas.length);
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.ui.decir(TXT.INTRO);
  }

  private textura(quien: string, d: string, anim: string, i: number) {
    const k = `${quien}-${anim}-${d}-${i}`;
    if (!this.textures.exists(k)) this.textures.addCanvas(k, sprite(quien, d, anim, i))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  private carta(n: number, donde: string) {
    const p = cargar();
    const nueva = !p.cartas.includes(n);
    if (nueva) {
      p.cartas.push(n);
      guardar(p);
      notificacion();
    }
    this.ocupado = true;
    this.tocarFoto = mostrarCarta(this, n, CARTAS[n], nueva ? donde : 'Acá estaba esta carta', () => {
      this.tocarFoto = undefined;
      this.ocupado = false;
      this.ui.contarCartas(p.cartas.length);
    });
  }

  private accion() {
    if (this.tocarFoto) { this.tocarFoto(); return; }
    if (this.ui.abierto) { this.ui.avanzar(); return; }
    const c = this.cosa;
    if (!c || this.ocupado || this.recoge > 0) return;
    if (c.agacha) {
      this.recoge = 700;
      this.ocupado = true;
      this.time.delayedCall(700, () => { this.ocupado = false; this.usar(c.id); });
    } else this.usar(c.id);
  }

  private usar(id: string) {
    if (id === 'mozo') {
      this.mirar(this.mozo);
      if (this.foto) this.ui.decir(TXT.MOZO_FIN);
      else if (this.hablado) this.ui.decir(TXT.MOZO_OTRA);
      else this.ui.decir(TXT.MOZO, () => { this.hablado = true; if (!this.foto) this.ui.objetivo('Buscá al chico en la terraza'); });
    } else if (id === 'cano') {
      this.mirar(this.cano);
      if (this.foto) this.ui.decir(TXT.CANO_OTRA);
      else {
        const lineas: Linea[] = this.hablado ? TXT.CANO : [...TXT.CANO_SIN_MOZO, ...TXT.CANO];
        this.ui.decir(lineas, () => this.entregar());
      }
    } else if (id === 'mesa3') this.carta(3, 'Debajo del platito había un sobre...');
    else if (id === 'palmera') this.carta(4, 'Atada a la palmera había otra carta...');
    else if (id === 'moto') this.salir();
    else if (id === 'rocola' && this.miroRocola) this.cambiarTema();
    else {
      if (id === 'rocola') this.miroRocola = true;
      this.ui.decir(TXT.EXAMINAR[id]);
    }
  }

  // desde la segunda vez, la rocola alterna entre los dos temas
  private cambiarTema() {
    this.tema = (this.tema + 1) % TXT.ROCOLA.length;
    this.cancion.cambiar(TXT.ROCOLA[this.tema].ruta);
    notificacion();
    this.ui.decir([TXT.ROCOLA[this.tema].linea]);
  }

  // Zoe y el personaje se miran
  private mirar(otro: Phaser.GameObjects.Image) {
    const dx = otro.x - this.zoe.x;
    this.dir = Math.abs(dx) > 40 ? (dx < 0 ? 'left' : 'right') : otro.y < this.zoe.y ? 'up' : 'down';
    const quien = otro === this.cano ? 'cano' : 'mozo';
    otro.setData('mira', Math.abs(dx) > 40 ? (dx < 0 ? 'right' : 'left') : 'down').setTexture(`${quien}-idle-${otro.getData('mira')}-0`);
  }

  // La foto se ve de frente; al tocar se da vuelta y al tocar otra vez se guarda
  private entregar() {
    notificacion();
    this.ocupado = true;
    const fijo = <T extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(o: T, z = 0) => { o.setScrollFactor(0).setDepth(2200 + z); return o; };
    const velo = fijo(this.add.rectangle(0, 0, ANCHO, ALTO, 0x120a24, 0.85).setOrigin(0));
    const imagen = this.add.image(0, -14, 'pista');
    imagen.setScale(390 / imagen.height);
    const w = imagen.displayWidth + 28;
    const marco = this.add.rectangle(0, 0, w, 446, 0xfff1e6);
    const pie = this.add.text(0, 201, 'Nosotros ♥', { fontFamily: 'cursive', fontSize: '20px', color: '#3a2440', resolution: 2 }).setOrigin(0.5);
    const carta = fijo(this.add.container(ANCHO / 2, 242, [marco, imagen, pie]), 1);
    const ayuda = fijo(this.add.text(ANCHO / 2, 505, 'Tocá o apretá E para dar vuelta la foto', letra(16)).setOrigin(0.5), 1);
    carta.setScale(0.2).setAngle(-12);
    this.tweens.add({ targets: carta, scale: 1, angle: -2, duration: 450, ease: 'Back.out' });

    let dorso = false, desde = this.time.now;
    const zona = fijo(this.add.zone(0, 0, ANCHO, ALTO).setOrigin(0).setInteractive({ useHandCursor: true }), 2);
    const tocar = () => {
      if (this.time.now - desde < 700) return;
      desde = this.time.now;
      if (!dorso) {
        dorso = true;
        this.tweens.add({ targets: carta, scaleX: 0, duration: 180, yoyo: true, onYoyo: () => {
          imagen.setVisible(false); pie.setVisible(false);
          carta.add(this.add.text(0, 0, TXT.DORSO, { fontFamily: 'cursive', fontSize: '26px', color: '#3a2440', align: 'center', resolution: 2, lineSpacing: 6 }).setOrigin(0.5));
        } });
        ayuda.setText('Tocá o apretá E para guardarla');
        return;
      }
      [velo, carta, ayuda, zona].forEach((o) => o.destroy());
      this.tocarFoto = undefined;
      this.ocupado = false;
      this.foto = true;
      this.ui.objetivo('Volvé a la moto, en la vereda');
      this.ui.decir(TXT.CANO_FOTO);
    };
    zona.on('pointerdown', tocar);
    this.tocarFoto = tocar;
  }

  private salir() {
    if (!this.foto) { this.ui.decir([['zoe', 'La moto de Valen. No me voy hasta saber dónde está.']]); return; }
    const faltan = 4 - cargar().cartas.length;
    this.ocupado = true;
    this.final = true;
    const subir = () => { guardar({ ...cargar(), nivel: 4 }); irA(this, 'Nivel4Viaje', 2500); };
    if (!faltan) { subir(); return; }
    const piezas: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Text)[] = [
      this.add.graphics().fillStyle(0x120a24, 0.8).fillRect(0, 0, ANCHO, ALTO),
      panel(this.add.graphics(), 220, 130, 520, 290),
      this.add.text(ANCHO / 2, 190, `Te ${faltan === 1 ? 'falta 1 carta' : `faltan ${faltan} cartas`} de amor`, letra(24, '#ffe38a', true)).setOrigin(0.5),
      this.add.text(ANCHO / 2, 232, '¿Te vas igual?', letra(18)).setOrigin(0.5),
    ];
    const cerrar = () => {
      piezas.forEach((o) => o.destroy());
      this.ocupado = this.final = false;
    };
    piezas.push(
      boton(this, 300, 'Seguir buscando', cerrar),
      boton(this, 366, 'Ir al Hotel Aurora', () => { piezas.forEach((o) => o.destroy()); subir(); }),
    );
    piezas.forEach((o) => o.setScrollFactor(0).setDepth(2300));
  }

  // imagen agrandada en su propia textura, para que el contorno no quede más grueso
  private agrandar(img: Phaser.GameObjects.Image) {
    const clave = `${img.texture.key}-x${img.scaleX}`;
    if (!this.textures.exists(clave)) {
      const t = this.textures.createCanvas(clave, Math.round(img.displayWidth), Math.round(img.displayHeight))!;
      t.context.imageSmoothingEnabled = false;
      t.context.drawImage(img.texture.getSourceImage() as HTMLCanvasElement, 0, 0, t.width, t.height);
      t.refresh();
    }
    return clave;
  }

  // la palmera son dos dibujos (tronco y copa): se juntan en uno solo
  private palmeraEntera() {
    const clave = 'n3-palmera-entera';
    if (!this.textures.exists(clave)) {
      const t = this.textures.createCanvas(clave, 180, 234)!;
      const dibujo = (k: string) => this.textures.get(k).getSourceImage() as HTMLCanvasElement;
      t.context.drawImage(dibujo('n3-palmera'), 35, 62);
      t.context.drawImage(dibujo('n3-copa'), 0, 0);
      t.refresh();
    }
    return clave;
  }

  // contorno amarillo sobre la silueta de lo que está cerca, como en el nivel 1
  private contornear() {
    const id = this.cosa?.id;
    const copa = this.children.list.find((o) => (o as Phaser.GameObjects.Image).texture?.key === 'n3-copa') as Phaser.GameObjects.Image;
    // la copa se queda quieta mientras está marcada, así coincide con el contorno
    for (const t of this.tweens.getTweensOf(copa)) if (id === 'palmera') { t.pause(); copa.setAngle(0); } else if (t.isPaused()) t.resume();
    if (!id) { this.borde?.destroy(); this.borde = undefined; return; }

    let clave: string, x: number, y: number;
    const img = id === 'mozo' ? this.mozo : id === 'cano' ? this.cano
      : this.children.list.find((o) => (o as Phaser.GameObjects.Image).texture?.key === (id === 'moto' ? 'n3-moto' : DIBUJOS[id])) as Phaser.GameObjects.Image;
    if (id === 'palmera') [clave, x, y] = [this.palmeraEntera(), 1175, 128];
    else {
      const esquina = img.getTopLeft();
      [clave, x, y] = [img.scaleX === 1 ? img.texture.key : this.agrandar(img), Math.round(esquina.x!), Math.round(esquina.y!)];
    }
    const borde = contorno(this, clave);
    this.borde ??= this.add.image(0, 0, borde).setOrigin(0).setDepth(1500);
    this.borde.setTexture(borde).setPosition(x - 4, y - 4).setCrop();
    // al mozo lo tapa la barra de la cintura para abajo
    if (id === 'mozo') this.borde.setCrop(0, 0, this.borde.width, 198 - this.borde.y);
  }

  update(time: number, dt: number) {
    const t = this.teclas;
    if ([t.E, t.ENTER, t.SPACE].map((k) => Phaser.Input.Keyboard.JustDown(k)).some(Boolean) && !this.final) this.accion();

    const libre = !this.ui.abierto && !this.ocupado && this.recoge <= 0;
    const { x, y } = this.zoe;
    const lejos = ({ r: [a, b, w, h] }: Cosa) => Math.hypot(x - Phaser.Math.Clamp(x, a, a + w), y - Phaser.Math.Clamp(y, b, b + h));
    const cerca = libre ? COSAS.filter((c) => lejos(c) < (c.alcance ?? 36)).sort((a, b) => lejos(a) - lejos(b))[0] : undefined;
    if (cerca !== this.cosa) {
      this.cosa = cerca;
      const texto = cerca?.id === 'moto' && this.foto ? 'Ir al Hotel Aurora'
        : cerca?.id === 'rocola' && this.miroRocola ? 'Cambiar la canción' : cerca?.accion;
      this.ui.avisar(cerca?.marco, texto, () => this.accion(), false);
    }

    let dx = 0, dy = 0;
    if (libre) {
      dx = +(t.D.isDown || t.RIGHT.isDown) - +(t.A.isDown || t.LEFT.isDown);
      dy = +(t.S.isDown || t.DOWN.isDown) - +(t.W.isDown || t.UP.isDown);
      const p = this.input.activePointer;
      // en el celular: mantené el dedo hacia donde querés ir
      if (!dx && !dy && p.isDown && p.getDuration() > 150) {
        const vx = p.x + this.cameras.main.scrollX - x, vy = p.y - y;
        if (Math.abs(vx) > 18) dx = Math.sign(vx);
        if (Math.abs(vy) > 18) dy = Math.sign(vy);
      }
    }
    const paso = 0.2 * Math.min(dt, 50) * (dx && dy ? Math.SQRT1_2 : 1);
    const puede = (px: number, py: number) => PISOS.some((z) => dentro(px, py, z)) && !SOLIDOS.some((z) => dentro(px, py, z));
    if (dx && puede(x + dx * paso, y)) this.zoe.x += dx * paso;
    if (dy && puede(this.zoe.x, y + dy * paso)) this.zoe.y += dy * paso;
    if (dx || dy) this.dir = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';

    this.recoge -= dt;
    let clave = `zoe-idle-${this.dir}-${Math.floor(time / 600) % 2}`;
    if (this.recoge > 0) clave = `zoe-pick-down-${Math.min(3, Math.floor((700 - this.recoge) / 175))}`;
    else if (dx || dy) {
      clave = `zoe-walk-${this.dir}-${Math.floor(time / 140) % 4}`;
      if (Math.floor(time / 280) !== Math.floor((time - dt) / 280)) sonidoPaso();
    }
    this.zoe.setTexture(clave).setDepth(this.zoe.y);
    this.sombra.setPosition(this.zoe.x, this.zoe.y).setDepth(this.zoe.y - 1);
    for (const [quien, p] of [['mozo', this.mozo], ['cano', this.cano]] as const)
      p.setTexture(`${quien}-idle-${p.getData('mira') ?? 'down'}-${Math.floor(time / 650) % 2}`);
    this.contornear();
  }
}
