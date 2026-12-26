// Textos del Hotel Aurora. Podés cambiarlos sin tocar el resto del juego.
import type { Linea } from '../ui/dialogo';

const C = 'Conserje';
export const ENTRADA: Linea[] = [['zoe', 'El Hotel Aurora... Valen tiene que estar por acá.']];
export const CONSERJE: Linea[] = [
  ['zoe', 'Hola, busco a Valen.'],
  ['mozo', '¿Zoe? Te estaba esperando. El ascensor “casualmente” no anda hoy.', C],
  ['mozo', 'Subí por la escalera. Y prestá atención al piso, que alguien lo dejó hecho un jardín.', C],
];
export const CONSERJE_OTRA: Linea[] = [['mozo', 'Por la escalera, a la derecha. ¡Dale, que se le marchitan las flores!', C]];
export const ASCENSOR: Linea[] = [['zoe', '“Fuera de servicio por amor”. Muy gracioso, Valen.']];
export const ESPERA: Linea[] = [['zoe', 'Primero pregunto en la recepción, no me voy a meter así nomás.']];
export const SILLON: Linea[] = [['zoe', 'Un sillón cómodo. Ahora no hay tiempo para sentarse.']];
export const PASILLO: Linea[] = [['zoe', 'Pétalos... y tres puertas. Una tiene que dar a la terraza.']];
export const PUERTA_101: Linea[] = [['zoe', 'Ronquidos. Definitivamente no es acá.']];
export const PUERTA_102: Linea[] = [['zoe', 'Cartel de “no molestar”. No molesto.']];
