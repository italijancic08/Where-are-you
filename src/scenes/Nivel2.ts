import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { notificacion } from '../audio/sonidos';
import { sonidosViaje } from '../audio/sonidosViaje';
import { guardar, cargar } from '../save/guardado';
import { crearCelular } from '../ui/celular';
import { letra } from '../ui/tema';
import { irA, presentar } from '../ui/transicion';
import { tutorial } from '../ui/tutorial';
import { crearViaje } from '../ui/viaje';
import { iluminarViaje } from '../ui/luz';
import { activarPausa } from '../ui/pausa';

// botones en pantalla para celular: x, y, símbolo
const BOTONES = { l: [60, 470, '◀'], r: [150, 470, '▶'], b: [810, 470, '▼'], a: [900, 470, '▲'] } as const;

export class Nivel2 extends Phaser.Scene {
  private viaje!: ReturnType<typeof crearViaje>;
  private sonidos!: ReturnType<typeof sonidosViaje>;
  private lienzo!: Phaser.Textures.CanvasTexture;
  private aviso!: Phaser.GameObjects.Text;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private tactil = false;
  private luces!: ReturnType<typeof iluminarViaje>;
  private saliendo = false;

  // el nivel 4 reutiliza este viaje cambiando estos datos
  protected hotel = false;
  protected numero = 2;
  protected nombre = 'El viaje';
  protected mensaje = 'Donde estás? rapidoo';
  protected siguiente = 'Nivel3';

  constructor(clave = 'Nivel2') { super(clave); }

  create() {
    this.saliendo = false;
    guardar({ ...cargar(), nivel: this.numero });
    if (this.textures.exists('viaje')) this.textures.remove('viaje');
    this.lienzo = this.textures.createCanvas('viaje', 1704, 960)!;
    this.lienzo.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.add.image(0, 0, 'viaje').setOrigin(0).setDisplaySize(ANCHO, ALTO);
    this.luces = iluminarViaje(this, this.hotel);
    activarPausa(this, 840, 30);

    const celular = crearCelular(this);
    this.viaje = crearViaje(this.lienzo.getCanvas(), () => {
      celular.enviar(this.mensaje, 'Valen');
      notificacion();
      this.time.delayedCall(7000, () => celular.limpiar());
    }, this.hotel);
    this.aviso = this.add.text(ANCHO / 2, 24, '', { ...letra(17), backgroundColor: '#000000aa', padding: { x: 12, y: 6 } })
      .setOrigin(0.5).setDepth(20);

    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    this.tactil = window.matchMedia('(pointer: coarse)').matches;
    if (this.tactil) {
      this.input.addPointer(2);
      for (const [x, y, simbolo] of Object.values(BOTONES)) {
        this.add.circle(x, y, 38, 0x000000, 0.4).setStrokeStyle(2, 0xffffff, 0.6).setDepth(30);
        this.add.text(x, y, simbolo, letra(24)).setOrigin(0.5).setDepth(31);
      }
    }
    this.input.on('pointerdown', () => this.entrar());
    const destino = this.hotel ? 'Hotel Aurora' : 'Café Flamingo';
    const controles = this.tactil ? '▲ acelerar   ▼ frenar   ◀ ▶ doblar' : 'W acelerar   S frenar   A D doblar';
    tutorial(this, `Seguí el GPS hasta el ${destino}\n${controles}`, () => this.viaje.sonido.acelera, 9000);

    this.sonidos = sonidosViaje(!this.hotel);
    const desvanecer = (ms: number) => this.sonidos.desvanecer(ms);
    this.events.once('salida', desvanecer);
    const frenar = () => this.sonidos.pausar(), seguir = () => this.sonidos.seguir();
    this.events.on('pause', frenar);
    this.events.on('resume', seguir);
    this.events.once('shutdown', () => {
      this.events.off('salida', desvanecer); this.events.off('pause', frenar); this.events.off('resume', seguir);
      this.sonidos.apagar();
    });
    this.cameras.main.fadeIn(600, 18, 10, 36);
    presentar(this, `Capítulo ${this.numero}`, this.nombre);
  }

  private entrar() {
    if (!this.viaje.llego || this.saliendo) return;
    this.saliendo = true;
    irA(this, this.siguiente, 2500);
  }

  private apretado(nombre: keyof typeof BOTONES) {
    const [x, y] = BOTONES[nombre];
    return this.tactil && this.input.manager.pointers.some((p) => p.isDown && Math.hypot(p.x - x, p.y - y) < 48);
  }

  update(_: number, delta: number) {
    const t = this.teclas;
    if (t.E.isDown || t.ENTER.isDown || t.SPACE.isDown) this.entrar();
    const dt = Math.min(0.05, delta / 1000);
    this.viaje.cuadro(dt, {
      l: t.LEFT.isDown || t.A.isDown || this.apretado('l'),
      r: t.RIGHT.isDown || t.D.isDown || this.apretado('r'),
      a: t.UP.isDown || t.W.isDown || this.apretado('a'),
      b: t.DOWN.isDown || t.S.isDown || this.apretado('b'),
    });
    this.lienzo.refresh();
    this.luces(dt, this.viaje.sonido.v);
    // el cartel del centro queda solo para la llegada
    this.aviso.setText(this.viaje.aviso).setVisible(this.viaje.llego);
    this.sonidos.actualizar(dt, this.viaje.sonido);
  }
}
