/* Borda irregular de papel feito à mão, diferente em cada folha. */
const STEP = 14; // px entre um ponto e outro
const DEPTH = 2.6;

/* Sorteio com semente: a mesma página tem sempre a mesma borda. */
function random(seed: number) {
  let n = seed * 7919 + 17;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

export function deckle(page: number, width: number, height: number): string {
  const next = random(page + 1);
  let depth = 1;
  const wander = () => {
    depth = Math.min(DEPTH, Math.max(0, depth + (next() - 0.5) * 2.4));
    return depth;
  };
  const steps = (length: number) => Array.from({ length: Math.ceil(length / STEP) + 1 }, (_, i) => Math.min(length, i * STEP));

  // contorno a partir da lombada, que é reta
  const top = steps(width).map(x => [x, wander()]);
  const outer = steps(height).map(y => [width - wander(), y]);
  const bottom = steps(width).reverse().map(x => [x, height - wander()]);
  const mirrored = page % 2 === 0; // páginas da esquerda
  const points = [...top, ...outer, ...bottom].map(([x, y]) =>
    `${(mirrored ? width - x! : x!).toFixed(1)}px ${y!.toFixed(1)}px`);
  return `polygon(${points.join(',')})`;
}
