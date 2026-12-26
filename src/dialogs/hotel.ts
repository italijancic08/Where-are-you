// Textos del Hotel Aurora. Podés cambiarlos sin tocar el resto del juego.
import type { Linea } from '../ui/dialogo';

const C = 'Conserje';
export const ENTRADA: Linea[] = [['zoe', 'Valen tiene que estar por acá...']];
export const CONSERJE: Linea[] = [
  ['zoe', 'Hola, busco a un chico alto con barba, lo viste?'],
  ['mozo', 'Hola, Te estaba esperando arriba. El ascensor no esta andando por las dudas.', C],
  ['mozo', 'Subí por la escalera para llegar a la azotea.', C],
];
export const CONSERJE_OTRA: Linea[] = [['mozo', 'Por la escalera, a la derecha.', C]];
export const ASCENSOR: Linea[] = [['zoe', '“Fuera de servicio”.']];
export const ESPERA: Linea[] = [['zoe', 'Primero pregunto en la recepción por las dudas.']];
export const SILLON: Linea[] = [['zoe', 'Un sillón cómodo. Ahora no hay tiempo para sentarse.']];
export const PASILLO: Linea[] = [['zoe', 'Papelitos rojos... y tres puertas. Una tiene que dar a la terraza.']];
export const PUERTA_101: Linea[] = [['zoe', 'Ronquidos. no creo que sea acá.']];
export const PUERTA_102: Linea[] = [['zoe', 'Cartel de “no molestar”. mhh...']];
