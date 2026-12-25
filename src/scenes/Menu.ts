import Phaser from 'phaser';
import { ANCHO, COLOR } from '../config/juego';
import { boton } from '../controls/boton';
import { cargar } from '../save/guardado';
import { ciudadNeon } from '../ui/escenarios';
import { audio } from '../audio/sonidos';

export class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    ciudadNeon(this);
    this.add.text(ANCHO / 2, 110, 'WHERE ARE YOU?', {
      fontFamily: 'monospace', fontSize: '50px', fontStyle: 'bold', color: COLOR.claro, align: 'center',
    }).setOrigin(0.5).setShadow(0, 0, COLOR.rosa, 16, true, true);
    boton(this, 250, 'Nueva partida', () => { this.scale.startFullscreen(); this.scene.start('Intro'); });
    boton(this, 430, 'Pantalla completa (F)', () => this.scale.toggleFullscreen());
    boton(this, 310, 'Viaje de prueba', () => { window.location.href = './prototipo/viaje.html'; });
    const texto = () => `Sonido: ${audio.activo ? 'sí' : 'no'}`;
    const sonido = boton(this, 370, texto(), () => { audio.activo = !audio.activo; sonido.setText(texto()); });
    this.add.text(ANCHO / 2, 500, `Cartas de amor (${cargar().cartas.length}/4)`, {
      fontFamily: 'monospace', fontSize: '18px', color: COLOR.claro,
    }).setOrigin(0.5);
  }
}
