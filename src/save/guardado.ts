// max: nivel más alto alcanzado (no baja al rejugar); fin: ya se llegó al final
export interface Partida { nivel: number; cartas: number[]; max?: number; fin?: boolean }
const CLAVE = 'where-are-you';
const nueva = (): Partida => ({ nivel: 0, cartas: [] });

export function cargar(): Partida {
  try { return { ...nueva(), ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') }; }
  catch { return nueva(); }
}
export function guardar(p: Partida): void {
  try { localStorage.setItem(CLAVE, JSON.stringify({ ...p, max: Math.max(p.max ?? 0, p.nivel) })); } catch { /* sin almacenamiento */ }
}
