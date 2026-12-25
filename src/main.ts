import Phaser from 'phaser';
import { ALTO, ANCHO, COLOR } from './config/juego';
import { Menu } from './scenes/Menu';
import { Intro } from './scenes/Intro';
import { Nivel1 } from './scenes/Nivel1';
import { Nivel3 } from './scenes/Nivel3';

const juego = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  backgroundColor: COLOR.fondo,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // el viaje vuelve con ?nivel=3
  scene: new URLSearchParams(location.search).get('nivel') === '3' ? [Nivel3, Menu, Intro, Nivel1] : [Menu, Intro, Nivel1, Nivel3],
});

window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') juego.scale.toggleFullscreen(); });
