import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { INTRO } from '../dialogs/mensajes';
import { tecla } from '../audio/sonidos';
import { letra, ROSA } from '../ui/tema';

// Introducción de solo texto: cada pantalla se escribe letra por letra
export class Intro extends Phaser.Scene {
  constructor() { super('Intro'); }
  create() {
    this.cameras.main.fadeIn(1200, 18, 10, 36);
    this.add.graphics().fillGradientStyle(0x120a24, 0x120a24, 0x46286e, 0x46286e).fillRect(0, 0, ANCHO, ALTO);
    for (let i = 0; i < 60; i++) {
      const estrella = this.add.rectangle((i * 163) % ANCHO, (i * 71) % ALTO, 2, 2, 0xfff1e6, 0.6);
      this.tweens.add({ targets: estrella, alpha: 0.1, duration: 700 + (i % 6) * 220, yoyo: true, repeat: -1 });
    }
    this.add.rectangle(ANCHO / 2, 340, 120, 3, ROSA);
    const texto = this.add.text(ANCHO / 2, 250, '', { ...letra(28, '#fff1e6'), align: 'center', lineSpacing: 10 }).setOrigin(0.5);
    const seguir = this.add.text(ANCHO / 2, 480, 'Tocá o apretá Enter para continuar ▶', letra(15, '#ff8fc8')).setOrigin(0.5);
    this.tweens.add({ targets: seguir, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    let pantalla = 0, escritas = 0, saliendo = false;
    let reloj: Phaser.Time.TimerEvent | undefined;
    const escribir = () => {
      const letras = Array.from(INTRO[pantalla]);
      escritas = 0;
      texto.setText('');
      seguir.setVisible(false);
      reloj = this.time.addEvent({ delay: 45, repeat: letras.length - 1, callback: () => {
        texto.setText(letras.slice(0, ++escritas).join(''));
        if (escritas % 2) tecla();
        if (escritas === letras.length) seguir.setVisible(true);
      } });
    };
    // el primer toque completa la frase; el siguiente pasa de pantalla
    const avanzar = () => {
      if (saliendo) return;
      if (escritas < Array.from(INTRO[pantalla]).length) {
        reloj?.remove();
        escritas = Array.from(INTRO[pantalla]).length;
        texto.setText(INTRO[pantalla]);
        seguir.setVisible(true);
      } else if (++pantalla < INTRO.length) escribir();
      else {
        saliendo = true;
        this.cameras.main.fadeOut(600, 18, 10, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Nivel1'));
      }
    };
    this.input.on('pointerdown', avanzar);
    for (const t of ['ENTER', 'SPACE', 'E']) this.input.keyboard?.on(`keydown-${t}`, (e: KeyboardEvent) => { if (!e.repeat) avanzar(); });
    escribir();
  }
}
