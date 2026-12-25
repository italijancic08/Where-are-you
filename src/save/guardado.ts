export interface Partida { nivel: number; cartas: number[] }
const CLAVE = 'where-are-you';
const nueva = (): Partida => ({ nivel: 0, cartas: [] });

export function cargar(): Partida {
  try { return { ...nueva(), ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') }; }
  catch { return nueva(); }
}
export function guardar(p: Partida): void {
  try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ }
}
