import Phaser from 'phaser';
import { ANCHO } from '../config/juego';
import { cargar, guardar, Partida } from '../save/guardado';
import { fondoMenu } from '../ui/fondoMenu';
import { audio, tecla } from '../audio/sonidos';
import { cancionFinal } from '../audio/cancion';
import { musica } from '../audio/musica';
import { irA } from '../ui/transicion';
import { mostrarCarta } from '../ui/carta';
import { CARTAS } from '../dialogs/cartas';
import { cara, letra, Quien } from '../ui/tema';

const NIVELES = [
  { nombre: 'La búsqueda', escena: 'Nivel1' },
  { nombre: 'El viaje', escena: 'Nivel2' },
  { nombre: 'La sorpresa', escena: 'Nivel3' },
  { nombre: 'Camino al Hotel Aurora', escena: 'Nivel4Viaje' },
];
const GENTE: [Quien, string][] = [
  ['zoe', 'Zoe'],
  ['val', 'Valen'],
  ['cano', 'Cano'],
  ['mozo', 'Mozo'],
];
type Opcion = { texto: string; detalle?: string; icono?: string; accion?: () => void };

export class Menu extends Phaser.Scene {
  private pintar!: (t: number) => void;
  private piezas: Phaser.GameObjects.GameObject[] = [];
  private botones: { marcar: (si: boolean) => void; accion?: () => void }[] = [];
  private elegido = 0;
  private vista = 'inicio';
  private carta?: () => void;
  private cancion!: ReturnType<typeof musica>;
  private saliendo = false;

  constructor() { super('Menu'); }

  create() {
    cancionFinal.parar();
    this.cancion = musica(this, 'assets/audio/hungry-like-the-wolf.mp3', 0.5);
    this.carta = undefined;
    this.piezas = [];
    this.pintar = fondoMenu(this);
    this.saliendo = false;
    this.cameras.main.fadeIn(900, 18, 10, 36);

    // título
    const titulo = this.add.text(42, 28, 'WHERE ARE YOU?', {
      fontFamily: "'Arial Black', Impact, sans-serif", fontSize: '46px', fontStyle: 'italic bold', color: '#fff1fb', padding: { x: 14, y: 8 },
    }).setStroke('#c22ac0', 8).setShadow(4, 5, '#3a0a66', 0, true, true).setAngle(-3);
    this.add.text(titulo.x + titulo.width + 8, 36, '♡', letra(54, '#ff4fd0', true)).setAngle(14).setShadow(0, 0, '#ff4fd0', 12, false, true);

    const teclado = this.input.keyboard!;
    teclado.on('keydown', (e: KeyboardEvent) => {
      if (this.saliendo) return;
      if (this.carta) { if (['e', 'E', 'Enter', ' '].includes(e.key) && !e.repeat) this.carta(); return; }
      if (['ArrowDown', 's', 'S', 'ArrowRight'].includes(e.key)) this.elegir(this.elegido + 1);
      else if (['ArrowUp', 'w', 'W', 'ArrowLeft'].includes(e.key)) this.elegir(this.elegido - 1);
      else if (['Enter', ' ', 'e', 'E'].includes(e.key) && !e.repeat) this.botones[this.elegido]?.accion?.();
      else if (e.key === 'Escape' && !e.repeat && this.vista !== 'inicio') this.mostrar('inicio');
    });
    this.mostrar('inicio');
  }

  private avance(p: Partida) {
    const maximo = Math.max(p.max ?? 0, p.nivel);
    return { maximo, hechos: p.fin ? 4 : Math.max(0, maximo - 1) };
  }

  private elegir(i: number) {
    const n = this.botones.length;
    const nuevo = ((i % n) + n) % n;
    if (nuevo !== this.elegido) tecla();
    this.elegido = nuevo;
    this.botones.forEach((b, j) => b.marcar(j === nuevo));
  }

  private boton(o: Opcion, x: number, y: number, w: number, h: number) {
    const i = this.botones.length;
    const g = this.add.graphics();
    const marcar = (si: boolean) => {
      g.clear();
      if (si) g.fillStyle(0xd44bff, 0.3).fillRoundedRect(x - 5, y - 5, w + 10, h + 10, 14);
      g.fillStyle(si ? 0x8a22d0 : 0x1d0c3d, si ? 1 : 0.9).fillRoundedRect(x, y, w, h, 10);
      g.lineStyle(si ? 3 : 2, si ? 0xf3c4ff : 0x8b3fd0).strokeRoundedRect(x, y, w, h, 10);
    };
    marcar(false);
    const icono = this.add.text(x + 30, y + h / 2, o.icono ?? '', letra(21, '#ffffff', true)).setOrigin(0.5);
    const texto = this.add.text(x + (o.icono ? 62 : 20), y + h / 2 - (o.detalle ? 9 : 0), o.texto, letra(19, o.accion ? '#ffffff' : '#8d76b0', true)).setOrigin(0, 0.5);
    this.piezas.push(g, icono, texto);
    if (o.detalle) this.piezas.push(this.add.text(texto.x, y + h / 2 + 13, o.detalle, letra(13, '#e8c8ff')).setOrigin(0, 0.5));
    const zona = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: !!o.accion })
      .on('pointerover', () => this.elegir(i)).on('pointerup', () => { if (!this.carta && !this.saliendo) o.accion?.(); });
    this.piezas.push(zona);
    this.botones.push({ marcar, accion: o.accion });
  }

  private jugar(escena: string) {
    this.saliendo = true;
    this.scale.startFullscreen();
    irA(this, escena, 1800); // la pantalla y la música se apagan de a poco
  }

  private nueva() {
    guardar({ nivel: 1, cartas: [] });
    this.jugar('Intro');
  }

  private mostrar(vista: string) {
    this.vista = vista;
    this.piezas.splice(0).forEach((o) => o.destroy());
    this.botones = [];
    const p = cargar();
    const { maximo, hechos } = this.avance(p);
    const volver: Opcion = { texto: 'Volver', icono: '◀', accion: () => this.mostrar('inicio') };
    let opciones: Opcion[] = [];

    if (vista === 'inicio') {
      const actual = NIVELES[p.nivel - 1];
      opciones = [
        ...(actual ? [{ texto: 'CONTINUAR', icono: '▶', detalle: `Capítulo ${p.nivel} · ${actual.nombre}`, accion: () => this.jugar(actual.escena) }] : []),
        { texto: 'NUEVA PARTIDA', icono: '✨', accion: () => (maximo > 1 || p.cartas.length ? this.mostrar('nueva') : this.nueva()) },
        { texto: 'SELECCIÓN DE CAPÍTULOS', icono: '🗺️', accion: () => this.mostrar('niveles') },
        { texto: `CARTAS DE AMOR   ${p.cartas.length}/4`, icono: '💌', accion: () => this.mostrar('cartas') },
        { texto: 'PERSONAJES', icono: '👥', accion: () => this.mostrar('personajes') },
        { texto: 'CONFIGURACIÓN', icono: '⚙️', accion: () => this.mostrar('ajustes') },
      ];
      this.progreso(hechos, p.cartas.length);
    } else if (vista === 'nueva') {
      opciones = [{ texto: 'Sí, empezar de cero', detalle: 'Se borran el progreso y las cartas', icono: '✨', accion: () => this.nueva() }, volver];
    } else if (vista === 'niveles') {
      // solo se pueden elegir los capítulos a los que ya se llegó jugando
      const libres = Math.max(1, maximo);
      opciones = [...NIVELES.map((n, i): Opcion => i < libres
        ? { texto: n.nombre, icono: String(i + 1), accion: () => this.jugar(i ? n.escena : 'Intro') }
        : { texto: 'Bloqueado', icono: '🔒' }), volver];
    } else if (vista === 'cartas') {
      opciones = [...[1, 2, 3, 4].map((n): Opcion => p.cartas.includes(n)
        ? { texto: `Carta ${n}`, icono: '💌', accion: () => {
            this.carta = mostrarCarta(this, n, CARTAS[n], `Carta ${n}`, () => this.time.delayedCall(50, () => { this.carta = undefined; }));
          } }
        : { texto: 'Sin encontrar', icono: '🔒' }), volver];
    } else if (vista === 'personajes') {
      opciones = [volver];
      // cuadrícula de 2 x 2: retrato y nombre
      GENTE.forEach(([quien, nombre], i) => {
        const lado = 180, x = 470 + (i % 2) * (lado + 16), y = 130 + Math.floor(i / 2) * (lado + 16);
        this.piezas.push(
          this.add.rectangle(x, y, lado, lado, 0x1d0c3d, 0.92).setOrigin(0).setStrokeStyle(2, 0x8b3fd0),
          this.add.image(x + lado / 2, y + 146, cara(this, quien)).setOrigin(0.5, 1).setScale(2),
          this.add.text(x + lado / 2, y + 163, nombre, letra(20, '#ff8fe0', true)).setOrigin(0.5),
        );
      });
    } else {
      opciones = [
        { texto: `Sonido: ${audio.activo ? 'sí' : 'no'}`, icono: '🔊', accion: () => { audio.activo = !audio.activo; this.cancion.actualizar(); this.mostrar('ajustes'); } },
        { texto: 'Pantalla completa (F)', icono: '⛶', accion: () => this.scale.toggleFullscreen() },
        volver,
      ];
    }

    let y = 138;
    opciones.forEach((o) => {
      const h = o.detalle ? 62 : 48;
      this.boton(o, 40, y, 330, h);
      y += h + 9;
    });
    this.piezas.push(this.add.text(40, 512, vista === 'inicio' ? 'ENTER  Seleccionar' : 'ENTER  Seleccionar   |   ESC  Volver', letra(13, '#e8c8ff', true)));
    this.elegido = 0;
    this.botones[0]?.marcar(true);
  }

  private progreso(hechos: number, cartas: number) {
    const x = ANCHO - 330, y = 458;
    const g = this.add.graphics().fillStyle(0x1d0c3d, 0.93).fillRoundedRect(x, y, 310, 76, 12).lineStyle(2, 0x8b3fd0).strokeRoundedRect(x, y, 310, 76, 12);
    g.lineBetween(x + 205, y + 12, x + 205, y + 64);
    for (let i = 0; i < 4; i++) {
      const cx = x + 26 + i * 44;
      if (i) g.lineStyle(2, 0xc9a0ff).lineBetween(cx - 34, y + 52, cx - 10, y + 52);
      g.fillStyle(0xff3dd0, i < hechos ? 1 : 0).fillCircle(cx, y + 52, 9).lineStyle(2, 0xc9a0ff).strokeCircle(cx, y + 52, 9);
    }
    this.piezas.push(g,
      this.add.text(x + 18, y + 14, `PROGRESO  ${hechos}/4`, letra(15, '#ffffff', true)),
      this.add.text(x + 224, y + 14, 'CARTAS', letra(15, '#ffffff', true)),
      this.add.text(x + 224, y + 42, `💌 ${cartas}/4`, letra(17, '#ff8fe0', true)));
  }

  update(time: number) { this.pintar(time / 1000); }
}
