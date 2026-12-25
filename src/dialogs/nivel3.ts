// Textos del nivel 3. Podés cambiarlos sin tocar el resto del juego.
import type { Linea } from '../ui/dialogo';

export const INTRO: Linea[] = [
  ['zoe', 'Café Flamingo... acá me mandó la ubicación.'],
  ['zoe', '¿Valen...? No lo veo. Alguien tiene que saber algo.'],
];

export const MOZO: Linea[] = [
  ['zoe', 'Hola, ¿viste a un chico morocho, con flequillo y bigote?'],
  ['mozo', '¿Valen? Estuvo un montón de tiempo mirando la puerta. Se fue hace un rato.'],
  ['mozo', 'Le dejó algo a un amigo suyo, Cano. Rulos, lentes negros... está en la terraza.'],
  ['zoe', 'Gracias. Voy a buscarlo.'],
];
export const MOZO_OTRA: Linea[] = [['mozo', 'Cano está afuera, en la terraza. Pasá por la puerta del fondo.']];
export const MOZO_FIN: Linea[] = [['mozo', 'Andá tranquila. Se lo veía nervioso... del lindo.']];

export const CANO_SIN_MOZO: Linea[] = [['cano', '¡Zoe! Al fin. Justo a vos te estaba esperando.']];
export const CANO: Linea[] = [
  ['zoe', '¡Cano! ¿Viste a Valen?'],
  ['cano', 'Te estuvo esperando. Se fue a preparar algo, y no me dejan contarte qué.'],
  ['cano', 'Pero me dejó esto para vos.'],
];
export const CANO_FOTO: Linea[] = [
  ['zoe', 'Nuestra foto...'],
  ['cano', '“Arriba, donde se ve todo”. El Hotel Aurora se ve desde acá, mirá el horizonte.'],
  ['cano', '¡Dale! Tu moto está en la vereda.'],
];
export const CANO_OTRA: Linea[] = [['cano', '¡Dale, Zoe! Te está esperando en el Hotel Aurora.']];
export const DORSO = 'Te espero arriba,\ndonde se ve todo.\n\nHotel Aurora\n\n♥ Valen';

// Cosas para examinar (solo ambiente)
export const EXAMINAR: Record<string, Linea[]> = {
  rocola: [['zoe', 'La rocola está sonando “Drive”. Esto no es casualidad...']],
  pizarra: [['zoe', '“Especial de hoy: licuado de frutilla para dos”. Para dos, eh.']],
  corcho: [['zoe', 'Fotos de parejas que pasaron por acá. Queda un lugarcito libre justo en el medio.']],
  gato: [['zoe', 'Hola, michi. ¿Vos tampoco vas a decirme dónde está?'], ['zoe', '...Ronronea. Lo tomo como un “seguí buscando”.']],
  mesa1: [['zoe', 'Dos licuados a medio tomar. No son los nuestros.']],
  mesa2: [['zoe', 'Servilletas con dibujitos. Lindas, pero ninguna es para mí.']],
  flamenco: [['zoe', 'Un flamenco de neón. Se lo ve muy seguro parado en una pata.']],
  catalejo: [['zoe', 'Con esto se ve el Hotel Aurora... hay lucecitas prendidas en la terraza.']],
  tabla: [['zoe', 'Tablas de surf. Hoy no, gracias: vine en moto.']],
  sombrilla: [['zoe', 'La arena todavía está tibia. Qué lindo atardecer para esperar a alguien.']],
};
