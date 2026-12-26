import Phaser from 'phaser';
import { letra, panel } from './tema';

// Cartel de ayuda arriba a la izquierda. Se va al hacer la acción (hecho) o pasado un rato (ms; 0 = no vence)
export function tutorial(s: Phaser.Scene, texto: string, hecho: () => boolean, ms = 8000) {
  const t = s.add.text(46, 12, texto, { ...letra(15), lineSpacing: 4, wordWrap: { width: 330 } });
  const fondo = panel(s.add.graphics(), 0, 0, t.width + 62, t.height + 24);
  const icono = s.add.text(23, (t.height + 24) / 2, '💡', letra(18)).setOrigin(0.5);
  const caja = s.add.container(12, 12, [fondo, icono, t]).setDepth(2000).setScrollFactor(0).setAlpha(0);
  s.tweens.add({ targets: caja, alpha: 1, duration: 300 });

  let pasado = 0, yendose = false;
  const quitar = () => {
    s.events.off('update', revisar);
    s.events.off('shutdown', quitar);
  };
  const sacar = () => {
    if (yendose) return;
    yendose = true;
    quitar();
    s.tweens.add({ targets: caja, alpha: 0, x: -30, delay: 500, duration: 350, onComplete: () => caja.destroy() });
  };
  const revisar = (_: number, dt: number) => {
    pasado += dt;
    if (hecho() || (ms && pasado > ms)) sacar();
  };
  s.events.on('update', revisar);
  s.events.once('shutdown', quitar);
}
