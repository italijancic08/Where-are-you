import Phaser from 'phaser';
import { boton } from '../controls/boton';
import { MENSAJES, RESPUESTA } from '../dialogs/mensajes';
import { habitacion } from '../ui/escenarios';
import { crearCelular } from '../ui/celular';
import { notificacion } from '../audio/sonidos';

export class Intro extends Phaser.Scene {
  constructor() { super('Intro'); }
  create() {
    habitacion(this);
    const { enviar, escribir } = crearCelular(this);
    MENSAJES.forEach((m, i) => {
      this.time.delayedCall(1200 + i * 2200, () => { enviar(m, 'Valen'); notificacion(); });
    });
    this.time.delayedCall(1200 + MENSAJES.length * 2200, () => {
      const aviso = this.add.text(24, 500, 'Enter o clic para responder', {
        fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#ffffff',
        backgroundColor: '#000000aa', padding: { x: 12, y: 8 },
      });
      let respondido = false;
      const responder = () => {
        if (respondido) return;
        respondido = true;
        aviso.destroy();
        escribir(RESPUESTA, 'Zoe', () => {
          this.time.delayedCall(1500, () => boton(this, 40, 'Buscar las llaves', () => this.scene.start('Nivel1')));
        });
      };
      this.input.keyboard?.once('keydown-ENTER', responder);
      this.input.once('pointerup', responder);
    });
  }
}
