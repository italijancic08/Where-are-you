import { cancionFinal } from '../audio/cancion';
import { Nivel2 } from './Nivel2';

// Nivel 4, primera parte: viaje de noche al Hotel Aurora
export class Nivel4Viaje extends Nivel2 {
  constructor() {
    super('Nivel4Viaje');
    this.hotel = true;
    this.numero = 4;
    this.nombre = 'Camino al Hotel Aurora';
    this.mensaje = 'Ya falta poco... te dejé pistas en el hotel ✨';
    this.siguiente = 'Nivel4Hotel';
  }

  create() {
    super.create();
    cancionFinal.empezar();
  }
}
