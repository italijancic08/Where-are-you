// Textos del nivel 3. Podés cambiarlos sin tocar el resto del juego.
import type { Linea } from '../ui/dialogo';

export const INTRO: Linea[] = [
  ['zoe', 'Café Flamingo... acá me mandó la ubicación.'],
  ['zoe', 'No lo veo por ningun lugar. Alguien tiene que saber algo.'],
];

export const MOZO: Linea[] = [
  ['zoe', 'Hola, ¿viste a un chico alto con barba?'],
  ['mozo', 'Creo que si... Estuvo un montón de tiempo mirando la puerta. Se fue hace un rato.'],
  ['mozo', 'Le dejó algo a otro chico, está en la terraza.'],
  ['zoe', 'Gracias.'],
];
export const MOZO_OTRA: Linea[] = [['mozo', 'El chico está afuera, en la terraza. Pasá por la puerta del fondo.']];
export const MOZO_FIN: Linea[] = [['mozo', 'Andá tranquila. Se lo veía nervioso...']];

export const CANO_SIN_MOZO: Linea[] = [['cano', '¡Zoe! Al fin. Te estaba esperando.']];
export const CANO: Linea[] = [
  ['zoe', '¡Cano! ¿Todo bien? ¿Que es esto? ¿Y valen?'],
  ['cano', 'Te estuvo esperando. Se fue a preparar algo, y me dijo que no te diga que.'],
  ['cano', 'Pero me dejó esto para vos.'],
];
export const CANO_FOTO: Linea[] = [
  ['zoe', 'Que hermosa foto...'],
  ['cano', '“Arriba, donde se ve todo”. El Hotel Aurora se ve desde acá, mirá...'],
  ['cano', 'Anda nomas.'],
];
export const CANO_OTRA: Linea[] = [['cano', 'Te estan esperando en el Hotel Aurora.']];
export const DORSO = 'Te espero arriba,\ndonde se ve todo.\n\nHotel Aurora\n\n♥ Valen';

// Temas de la rocola: el primero es el que suena al entrar al café
export const ROCOLA: { ruta: string; linea: Linea }[] = [
  { ruta: 'assets/audio/searching.mp3', linea: ['zoe', 'Vuelve a sonar “Searching”.'] },
  { ruta: 'assets/audio/eyes-without-a-face.mp3', linea: ['zoe', 'Ahora suena “Eyes Without a Face”.'] },
];

// Cosas para examinar (solo ambiente)
export const EXAMINAR: Record<string, Linea[]> = {
  rocola: [['zoe', 'En la rocola está sonando “Searching”. Que coincidencia...']],
  pizarra: [['zoe', '“Especial de hoy: licuado de dulce de leche para dos”.']],
  corcho: [['zoe', 'Fotos de parejas que pasaron por acá. Queda un lugarcito libre justo en el medio.']],
  gato: [['zoe', 'Hola, michi. ¿Vos tampoco vas a decirme dónde está?'], ['zoe', '...Ronronea. Lo tomo como un “seguí buscando”.']],
  mesa1: [['zoe', 'Dos licuados a medio tomar.']],
  mesa2: [['zoe', 'Servilletas con dibujitos. Lindas, pero ninguna es para mí.']],
  flamenco: [['zoe', 'Un flamenco de neón. Se lo ve muy seguro parado en una pata.']],
  catalejo: [['zoe', 'Con esto se ve el Hotel Aurora... hay lucecitas prendidas en la terraza.']],
  tabla: [['zoe', 'Tablas de surf. Hoy no, gracias.']],
  sombrilla: [['zoe', 'La arena todavía está tibia. Qué lindo atardecer para esperar a alguien.']],
};
