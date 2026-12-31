/* A geometria da folha que vira. Só contas, sem tocar na página.
   A folha é uma fila de tiras. Vista de cima: x cresce para a direita a partir da
   lombada, z sobe da mesa. Tudo em frações da largura da página. */

export interface Strip {
  /* Onde a tira começa, do lado da lombada. */
  x: number;
  z: number;
  /* Inclinação em graus: 0 deitada à direita, 180 deitada à esquerda. */
  angle: number;
}

export interface Curl {
  strips: Strip[];
  /* A borda livre, por onde se puxa a folha. */
  edge: { x: number; z: number };
}

export type Direction = 'forward' | 'backward';

/* Quanto a borda sai na frente da lombada. Maior, mais curva. */
const LEAD = 0.6;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

/* progress vai de 0 (folha no lugar) a 1 (virada), nas duas direções. */
export function curl(progress: number, direction: Direction, count: number): Curl {
  const strips: Strip[] = [];
  let x = 0;
  let z = 0;
  for (let i = 0; i < count; i++) {
    const along = (i + 0.5) / count; // 0 na lombada, 1 na borda
    const turned = 180 * smooth(clamp(progress * (1 + LEAD) - LEAD * (1 - along)));
    const angle = direction === 'forward' ? turned : 180 - turned;
    strips.push({ x, z, angle });
    x += Math.cos(radians(angle)) / count;
    z += Math.sin(radians(angle)) / count;
  }
  return { strips, edge: { x, z } };
}

/* O progresso que deixa a borda da folha embaixo do ponteiro. */
export function progressAt(pointerX: number, direction: Direction, count: number): number {
  const target = clamp(direction === 'forward' ? pointerX : -pointerX, -1, 1);
  let low = 0;
  let high = 1;
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (curl(middle, 'forward', count).edge.x > target) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/* A luz da vela vem da esquerda, 30 graus fora da vertical. */
const LIGHT = { x: -0.5, z: 0.866 };
const FLAT = LIGHT.z; // luz que uma página deitada recebe

/* Diferença de luz em relação à página deitada: negativa escurece, positiva clareia. */
export function lighting(angle: number, face: 'front' | 'back'): number {
  const side = face === 'front' ? 1 : -1;
  const facing = side * (-Math.sin(radians(angle)) * LIGHT.x + Math.cos(radians(angle)) * LIGHT.z);
  return Math.max(0, facing) - FLAT;
}

/* Até onde vai a sombra da folha em cada página, em frações da largura. */
export function shadowReach({ strips, edge }: Curl) {
  const slope = -LIGHT.x / LIGHT.z;
  const points = [...strips, edge];
  return {
    right: clamp(Math.max(...points.map(p => p.x + p.z * slope))),
    left: clamp(-(edge.x + edge.z * slope)),
    height: Math.max(...points.map(p => p.z)),
  };
}
