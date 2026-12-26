import Phaser from 'phaser';
import { ALTO, ANCHO, COLOR } from './config/juego';
import { Menu } from './scenes/Menu';
import { Intro } from './scenes/Intro';
import { Nivel1 } from './scenes/Nivel1';
import { Nivel2 } from './scenes/Nivel2';
import { Nivel3 } from './scenes/Nivel3';
import { Nivel4 } from './scenes/Nivel4';
import { Nivel4Viaje } from './scenes/Nivel4Viaje';
import { Nivel4Hotel } from './scenes/Nivel4Hotel';
import { Pausa } from './scenes/Pausa';

const juego = (window as any).game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  backgroundColor: COLOR.fondo,
  roundPixels: true,
  // la pantalla completa toma todo #juego, así el nivel 2 queda adentro
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: 'juego' },
  scene: [Menu, Intro, Nivel1, Nivel2, Nivel3, Nivel4Viaje, Nivel4Hotel, Nivel4, Pausa],
});

window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') juego.scale.toggleFullscreen(); });
