// Textos del final. Son PROVISORIOS: cambialos por los tuyos.
// cada línea: texto, cara de Valen, cara de Zoe
export type Gesto = 'normal' | 'feliz' | 'sorpresa' | 'nervioso' | 'triste' | 'enamorado';
export const SALUDO: [string, Gesto, Gesto][] = [
  ['Me encontraste.', 'feliz', 'sorpresa'],
  ['Perdón por hacerte dar tantas vueltas...', 'nervioso', 'normal'],
  ['La casa, la moto, el café... quería que terminara acá, donde se ve todo.', 'normal', 'feliz'],
  ['Ensayé esto mil veces y ahora no me sale nada.', 'nervioso', 'feliz'],
  ['Así que te lo pregunto y listo.', 'nervioso', 'sorpresa'],
];
export const PREGUNTA = '¿Querés ser mi novia?';
// lo que dice Valen después del primer y del segundo "NO"
export const INSISTE = ['¿Segura? Pensalo un poquito más...', 'Mirá que hasta ordené la terraza... ¿último intento?'];
export const RECHAZO = 'Tres veces que no.\nBueno... me llevo la moto entonces.';
export const FINAL = 'Por fin juntos ♥';
export const FINAL_DETALLE = 'Donde estés vos, ahí quiero estar.';
