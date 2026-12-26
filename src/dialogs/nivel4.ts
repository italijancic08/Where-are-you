// Textos del final. Son PROVISORIOS: cambialos por los tuyos.
// cada línea: texto, cara de Valen, cara de Zoe
export type Gesto = 'normal' | 'feliz' | 'sorpresa' | 'nervioso' | 'triste' | 'enamorado';
export const SALUDO: [string, Gesto, Gesto][] = [
  ['Por fin llegaste jaja.', 'feliz', 'sorpresa'],
  ['Perdón por hacerte dar tantas vueltas...', 'nervioso', 'normal'],
  ['Quería que vengas acá, donde se ve todo.', 'normal', 'feliz'],
  ['Me encanta ser tu novio constantemente y siempre agradezco que sigas a mi lado.', 'nervioso', 'feliz'],
  ['Tengo una pregunta para hacerte...', 'nervioso', 'sorpresa'],
];
export const PREGUNTA = '¿Querés ser mi novia nuevamente?';
// lo que dice Valen después del primer y del segundo "NO"
export const INSISTE = ['¿Segura? Pensalo un poco más...', 'Mirá que hasta ordené la terraza... ¿último intento?'];
export const RECHAZO = 'Bueno... me voy yendo entonces...';
export const FINAL = 'Por siempre juntos ♥';
export const FINAL_DETALLE = 'Donde estés vos, ahí quiero estar.';
