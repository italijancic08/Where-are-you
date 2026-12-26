import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { musicaComica } from '../audio/comica';
import { cancionFinal } from '../audio/cancion';
import { notificacion, tecla } from '../audio/sonidos';
import * as TXT from '../dialogs/nivel4';
import { cargar, guardar } from '../save/guardado';
import { letra, panel, retrato, ROSA } from '../ui/tema';
import { dibujarTerraza } from '../ui/terraza';
import { irA, presentar } from '../ui/transicion';

type Momento = 'llegada' | 'charla' | 'pregunta' | 'abrazo' | 'no';
const suave = (n: number) => { const k = Phaser.Math.Clamp(n, 0, 1); return k * k * (3 - 2 * k); };

export class Nivel4 extends Phaser.Scene {
  private lienzo!: Phaser.Textures.CanvasTexture;
  private burbuja!: Phaser.GameObjects.Text;
  private barras: Phaser.GameObjects.Rectangle[] = [];
  private caja!: Phaser.GameObjects.Container;
  private frase!: Phaser.GameObjects.Text;
  private seguir!: Phaser.GameObjects.Text;
  private botones: Phaser.GameObjects.GameObject[] = [];
  private momento: Momento = 'llegada';
  private reloj = 0;
  private desde = 0; // segundos en el momento actual
  private linea = 0;
  private noes = 0;
  private apagarComica?: () => void;

  constructor() { super('Nivel4'); }

  preload() { this.load.image('pista', 'assets/fotos/pista.png'); }

  create() {
    this.momento = 'llegada';
    this.reloj = this.desde = this.linea = this.noes = 0;
    this.botones = [];
    this.apagarComica = undefined;
    guardar({ ...cargar(), nivel: 4 });

    if (this.textures.exists('terraza')) this.textures.remove('terraza');
    this.lienzo = this.textures.createCanvas('terraza', ANCHO, ALTO)!;
    this.add.image(0, 0, 'terraza').setOrigin(0);

    // cuadro de diálogo arriba, para no tapar a los personajes
    const fondo = panel(this.add.graphics(), 180, 14, 600, 118);
    this.frase = this.add.text(310, 62, '', { ...letra(19), wordWrap: { width: 450 } }).setOrigin(0, 0.5);
    const nombre = this.add.text(310, 24, 'Valen', letra(18, '#ff8fc8', true));
    this.seguir = this.add.text(766, 118, 'E  Continuar ▶', letra(13)).setOrigin(1, 0.5);
    this.caja = this.add.container(0, 0, [fondo, ...retrato(this, 'val', 194, 25, 96), nombre, this.frase, this.seguir])
      .setDepth(10).setVisible(false);

    this.input.on('pointerdown', () => this.avanzar());
    const teclado = this.input.keyboard!;
    for (const t of ['E', 'ENTER', 'SPACE']) teclado.on(`keydown-${t}`, (e: KeyboardEvent) => { if (!e.repeat) this.avanzar(); });
    teclado.on('keydown-S', () => this.responder(true));
    teclado.on('keydown-N', () => this.responder(false));
    teclado.on('keydown-ESC', () => irA(this, 'Menu', 1200));

    // franjas de cine y globito de emoción
    this.barras = [0, ALTO - 34].map((y) => this.add.rectangle(0, y, ANCHO, 34, 0x000000).setOrigin(0).setDepth(5));
    this.burbuja = this.add.text(0, 0, '', { ...letra(30, '#d8407a', true), backgroundColor: '#fff1e6', padding: { x: 12, y: 4 } })
      .setOrigin(0.5).setDepth(8).setVisible(false);

    // la canción viene sonando desde el viaje; si no, arranca acá
    cancionFinal.empezar();
    this.input.keyboard!.on('keydown-ESC', () => cancionFinal.parar(1200));
    this.events.once('shutdown', () => {
      this.apagarComica?.();
      teclado.removeAllListeners();
      this.input.removeAllListeners();
    });
    this.cameras.main.fadeIn(900, 18, 10, 36);
    presentar(this, 'Nivel 4', 'Por fin juntos');
  }

  private pasarA(momento: Momento) { this.momento = momento; this.desde = 0; }

  private decir(texto: string, continuar: boolean) {
    this.frase.setText(texto);
    this.seguir.setVisible(continuar);
    this.caja.setVisible(true);
    tecla();
  }

  private avanzar() {
    if (this.momento !== 'charla' || this.desde < 0.5) return;
    this.desde = 0;
    if (++this.linea < TXT.SALUDO.length) { this.decir(TXT.SALUDO[this.linea][0], true); return; }
    this.pasarA('pregunta');
    this.decir(TXT.PREGUNTA, false);
    this.opciones();
  }

  private opcion(x: number, y: number, texto: string, escala: number, accion: () => void) {
    const b = this.add.text(x, y, texto, { ...letra(26, '#ffffff', true), backgroundColor: '#46286e', padding: { x: 34, y: 12 } })
      .setOrigin(0.5).setScale(escala).setDepth(20).setStroke('#1b1230', 3).setInteractive({ useHandCursor: true }).on('pointerup', accion);
    this.botones.push(b);
    return b;
  }

  private limpiar() { this.botones.splice(0).forEach((b) => b.destroy()); }

  // con cada "NO", el SÍ crece y el NO se achica
  private opciones() {
    this.limpiar();
    this.opcion(380, 490, 'SÍ', 1 + this.noes * 0.25, () => this.responder(true)).setBackgroundColor('#d8407a');
    this.opcion(580, 490, 'NO', 1 - this.noes * 0.2, () => this.responder(false));
  }

  private responder(si: boolean) {
    if (this.momento !== 'pregunta' || this.desde < 0.5) return;
    this.desde = 0;
    if (si) {
      this.limpiar();
      this.caja.setVisible(false);
      notificacion();
      this.pasarA('abrazo');
      this.barras.forEach((b) => b.setVisible(false));
      this.time.delayedCall(9000, () => this.cierre());
    } else if (++this.noes < 3) {
      this.decir(TXT.INSISTE[this.noes - 1], false);
      this.opciones();
    } else {
      this.limpiar();
      this.pasarA('no');
      this.decir(TXT.RECHAZO, false);
      cancionFinal.bajar(2000);
      this.time.delayedCall(2000, () => {
        this.apagarComica = musicaComica();
        this.opcion(330, 490, 'Pensarlo otra vez', 0.8, () => this.reintentar()).setBackgroundColor('#d8407a');
        this.opcion(650, 490, 'Volver al menú', 0.8, () => { cancionFinal.parar(1200); irA(this, 'Menu', 1200); });
      });
    }
  }

  private reintentar() {
    this.apagarComica?.();
    this.apagarComica = undefined;
    this.noes = 0;
    cancionFinal.subir(1500);
    this.pasarA('pregunta');
    this.decir(TXT.PREGUNTA, false);
    this.opciones();
  }

  // texto final después del abrazo
  private cierre() {
    const cartas = cargar().cartas.length;
    const piezas = [
      panel(this.add.graphics(), 200, 16, 560, cartas === 4 ? 138 : 114, ROSA),
      this.add.text(ANCHO / 2, 50, TXT.FINAL, letra(36, '#ff8fc8', true)).setOrigin(0.5),
      this.add.text(ANCHO / 2, 96, TXT.FINAL_DETALLE, letra(19)).setOrigin(0.5),
      this.add.text(ANCHO / 2, 130, cartas === 4 ? '¡Juntaste las 4 cartas de amor! 💌' : '', letra(15, '#ffe38a')).setOrigin(0.5),
    ];
    piezas.forEach((o) => { o.setAlpha(0).setDepth(10); this.tweens.add({ targets: o, alpha: 1, duration: 1200 }); });
    // la foto de ustedes aparece como una polaroid
    const foto = this.add.image(0, -12, 'pista');
    foto.setScale(170 / foto.height);
    const polaroid = this.add.container(815, ALTO + 160, [
      this.add.rectangle(0, 0, foto.displayWidth + 18, 214, 0xfff1e6), foto,
      this.add.text(0, 90, 'Nosotros ♥', { fontFamily: 'cursive', fontSize: '18px', color: '#3a2440', resolution: 2 }).setOrigin(0.5),
    ]).setDepth(15).setAngle(12);
    this.tweens.add({ targets: polaroid, y: 390, angle: 5, delay: 2500, duration: 900, ease: 'Back.out' });
    this.opcion(ANCHO / 2, 495, 'Volver al menú', 0.8, () => { cancionFinal.parar(2500); irA(this, 'Menu', 2500); });
  }

  update(_: number, delta: number) {
    const dt = Math.min(0.05, delta / 1000);
    this.reloj += dt;
    this.desde += dt;
    const d = this.desde;

    // Zoe llega, Valen se da vuelta y recién ahí empieza a hablar
    if (this.momento === 'llegada' && d > 10) {
      this.pasarA('charla');
      this.decir(TXT.SALUDO[0][0], true);
    }
    const llegando = this.momento === 'llegada';
    const abrazando = this.momento === 'abrazo';
    const paso = abrazando ? suave(d / 2.5) : 0;
    const deEspaldas = llegando && d < 8.8;

    // expresiones de cada uno según el momento
    let valen: TXT.Gesto = 'normal', zoe: TXT.Gesto = 'normal', emocion = '', sobreValen = true;
    if (llegando) {
      if (d > 8 && d < 8.8) { zoe = 'nervioso'; emocion = '...'; sobreValen = false; }
      else if (d >= 8.8) { valen = 'sorpresa'; zoe = 'feliz'; emocion = '!'; }
    } else if (this.momento === 'charla') {
      [, valen, zoe] = TXT.SALUDO[this.linea];
    } else if (this.momento === 'pregunta') {
      valen = (['nervioso', 'triste', 'triste'] as const)[this.noes];
      zoe = this.noes ? 'feliz' : 'sorpresa';
    } else if (abrazando) {
      valen = d < 1.5 ? 'sorpresa' : 'enamorado';
      zoe = d < 2.5 ? 'enamorado' : 'feliz';
      if (d < 2) emocion = '♥';
    } else {
      valen = 'triste';
      zoe = 'sorpresa';
      emocion = '💔';
    }

    const zx = llegando ? -40 + 170 * Phaser.Math.Clamp((d - 3) / 5, 0, 1) : 130 + 33 * paso;
    const vx = 200 - 13 * paso;
    // la cámara se acerca en la charla y la pregunta, y se aleja después del abrazo
    const zoom = llegando ? 0 : abrazando ? 0.3 * suave(d / 2.5) * (1 - suave((d - 5) / 3))
      : 0.25 * (this.momento === 'charla' && this.linea === 0 ? suave(d / 2) : 1);

    dibujarTerraza(this.lienzo.getContext(), {
      t: this.reloj, zx, vx, zoom, deEspaldas,
      camina: (llegando && d > 3 && d < 8) || (abrazando && d < 2.5),
      abrazo: abrazando ? suave((d - 2.5) / 1.2) : 0,
      corazones: abrazando ? d - 3.5 : 0,
      fuegos: abrazando ? d - 4 : 0,
      ramo: !deEspaldas && !abrazando,
      gestoValen: valen,
      gestoZoe: zoe,
    });

    // globito sobre la cabeza de quien reacciona (se calcula con el mismo zoom que la cámara)
    const z = 1 + 1.2 * zoom;
    const sx = 3 * (160 + ((sobreValen ? vx : zx) - 160 - 14 * zoom) * z);
    this.burbuja.setVisible(!!emocion).setText(emocion)
      .setPosition(sx + (sobreValen ? 80 : -80), 3 * (120 - 70 * z) - 30 + Math.sin(this.reloj * 4) * 4);
    this.lienzo.refresh();
  }
}
