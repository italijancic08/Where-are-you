import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { letra } from './tema';

// Cartel con el nombre del nivel que se desvanece solo
export function presentar(escena: Phaser.Scene, nivel: string, nombre: string) {
  const piezas = [
    escena.add.rectangle(0, 0, ANCHO, ALTO, 0x120a24).setOrigin(0),
    escena.add.text(ANCHO / 2, ALTO / 2 - 26, nivel, letra(20, '#ff8fc8', true)).setOrigin(0.5),
    escena.add.text(ANCHO / 2, ALTO / 2 + 16, nombre, letra(34)).setOrigin(0.5),
  ];
  piezas.forEach((o) => o.setScrollFactor(0).setDepth(3000));
  escena.tweens.add({ targets: piezas, alpha: 0, delay: 1300, duration: 600, onComplete: () => piezas.forEach((o) => o.destroy()) });
}

// Funde a oscuro y recién ahí cambia de escena
export function irA(escena: Phaser.Scene, destino: string, ms = 600) {
  const camara = escena.cameras.main;
  // avisa a la música y a los sonidos del nivel para que se apaguen en ese mismo tiempo
  escena.events.emit('salida', ms);
  camara.fadeOut(ms, 18, 10, 36);
  camara.once('camerafadeoutcomplete', () => escena.scene.start(destino));
}
