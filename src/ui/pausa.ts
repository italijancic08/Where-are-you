import Phaser from 'phaser';
import { panel } from './tema';

// botón ⏸ y teclas ESC / P para pausar un nivel
export function activarPausa(s: Phaser.Scene, x = 630, y = 30) {
  const pausar = () => {
    const fade = s.cameras.main.fadeEffect;
    if (fade.isRunning && fade.direction) return; // ya se está yendo a otra escena
    s.scene.launch('Pausa', { nivel: s.scene.key, datos: s.scene.settings.data });
    s.scene.pause();
  };
  const fondo = panel(s.add.graphics(), x - 20, y - 18, 40, 36);
  const barras = s.add.graphics().fillStyle(0xffffff).fillRect(x - 7, y - 8, 5, 16).fillRect(x + 2, y - 8, 5, 16);
  const zona = s.add.zone(x, y, 44, 40).setInteractive({ useHandCursor: true });
  zona.on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); pausar(); });
  [fondo, barras, zona].forEach((o) => o.setScrollFactor(0).setDepth(2900));

  const teclado = s.input.keyboard!;
  // las teclas que se soltaron durante la pausa no deben quedar apretadas
  const volver = () => teclado.resetKeys();
  teclado.on('keydown-ESC', pausar);
  teclado.on('keydown-P', pausar);
  s.events.on('resume', volver);
  s.events.once('shutdown', () => {
    teclado.off('keydown-ESC', pausar);
    teclado.off('keydown-P', pausar);
    s.events.off('resume', volver);
  });
}
