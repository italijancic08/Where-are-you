import Phaser from 'phaser';
import { ANCHO, COLOR } from '../config/juego';
import { boton } from '../controls/boton';
import { cargar } from '../save/guardado';
import { ciudadNeon } from '../ui/escenarios';
import { audio } from '../audio/sonidos';
import { cancionFinal } from '../audio/cancion';

export class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    cancionFinal.parar();
    ciudadNeon(this);
    this.add.text(ANCHO / 2, 110, 'WHERE ARE YOU?', {
      fontFamily: 'monospace', fontSize: '50px', fontStyle: 'bold', color: COLOR.claro, align: 'center',
    }).setOrigin(0.5).setShadow(0, 0, COLOR.rosa, 16, true, true);
    boton(this, 220, 'Nueva partida', () => { this.scale.startFullscreen(); this.scene.start('Intro'); });
    boton(this, 452, 'Pantalla completa (F)', () => this.scale.toggleFullscreen());
    boton(this, 278, 'Viaje de prueba', () => { this.scale.startFullscreen(); this.scene.start('Nivel2'); });
    boton(this, 336, 'Probar nivel 4', () => { this.scale.startFullscreen(); this.scene.start('Nivel4Viaje'); });
    const texto = () => `Sonido: ${audio.activo ? 'sí' : 'no'}`;
    const sonido = boton(this, 394, texto(), () => { audio.activo = !audio.activo; sonido.setText(texto()); });
    this.add.text(ANCHO / 2, 510, `Cartas de amor (${cargar().cartas.length}/4)`, {
      fontFamily: 'monospace', fontSize: '18px', color: COLOR.claro,
    }).setOrigin(0.5);
  }
}
