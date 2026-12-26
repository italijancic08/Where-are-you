import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { cancionFinal } from '../audio/cancion';
import { audio, pausa, tecla } from '../audio/sonidos';
import { letra, panel } from '../ui/tema';

export class Pausa extends Phaser.Scene {
  private nivel = '';
  private datos?: object;
  private elegido = 0;

  constructor() { super('Pausa'); }

  init({ nivel, datos }: { nivel: string; datos?: object }) { this.nivel = nivel; this.datos = datos; this.elegido = 0; }

  create() {
    pausa.activa = true;
    cancionFinal.pausar();
    this.add.rectangle(0, 0, ANCHO, ALTO, 0x120a24, 0.75).setOrigin(0).setInteractive();
    panel(this.add.graphics(), 300, 100, 360, 340);
    this.add.text(ANCHO / 2, 142, 'PAUSA', letra(32, '#ff8fc8', true)).setOrigin(0.5);

    const sonido = () => `Sonido: ${audio.activo ? 'sí' : 'no'}`;
    const opciones: [string, () => void][] = [
      ['Continuar', () => this.continuar()],
      ['Reiniciar nivel', () => this.ir(this.nivel, this.datos)],
      [sonido(), () => { audio.activo = !audio.activo; botones[2].setText(sonido()); }],
      ['Menú principal', () => this.ir('Menu')],
    ];
    const botones = opciones.map(([texto, accion], i) =>
      this.add.text(ANCHO / 2, 208 + i * 56, texto, { ...letra(21), padding: { x: 14, y: 10 }, fixedWidth: 260, align: 'center' })
        .setOrigin(0.5).setInteractive({ useHandCursor: true })
        .on('pointerover', () => marcar(i)).on('pointerup', accion));
    const marcar = (i: number) => {
      this.elegido = (i + botones.length) % botones.length;
      botones.forEach((b, j) => b.setBackgroundColor(j === this.elegido ? '#d8407a' : '#46286e'));
    };
    marcar(0);

    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'escape' || k === 'p') this.continuar();
      else if (k === 'arrowup' || k === 'w') { marcar(this.elegido - 1); tecla(); }
      else if (k === 'arrowdown' || k === 's') { marcar(this.elegido + 1); tecla(); }
      else if (k === 'enter' || k === ' ' || k === 'e') opciones[this.elegido][1]();
    });
    this.events.once('shutdown', () => this.input.keyboard!.removeAllListeners('keydown'));
  }

  private continuar() {
    pausa.activa = false;
    cancionFinal.seguir();
    this.scene.resume(this.nivel);
    this.scene.stop();
  }

  private ir(destino: string, datos?: object) {
    pausa.activa = false;
    // al reiniciar, "Drive" sigue; al ir al menú, el menú la apaga
    cancionFinal.seguir();
    this.scene.stop(this.nivel);
    this.scene.start(destino, datos);
  }
}
