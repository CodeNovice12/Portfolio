import { expect, test } from '@playwright/test';
import { curl, lighting, progressAt, type Direction } from '../src/book/curl';

const STRIPS = 20;
const DIRECTIONS: Direction[] = ['forward', 'backward'];

test('a folha começa deitada de um lado e termina deitada do outro', () => {
  for (const [direction, start, end] of [['forward', 1, -1], ['backward', -1, 1]] as const) {
    for (const [progress, x] of [[0, start], [1, end]] as const) {
      const { edge } = curl(progress, direction, STRIPS);
      expect(edge.x).toBeCloseTo(x);
      expect(edge.z).toBeCloseTo(0);
    }
  }
});

test('no meio do caminho a folha está curva, acima da mesa', () => {
  const { strips, edge } = curl(0.5, 'forward', STRIPS);
  expect(strips.at(-1)!.angle - strips[0]!.angle).toBeGreaterThan(40);
  expect(edge.z).toBeGreaterThan(0.3);
  for (const strip of strips) expect(strip.z).toBeGreaterThanOrEqual(0);
});

test('a borda fica embaixo do ponteiro', () => {
  for (const direction of DIRECTIONS) {
    for (const x of [-0.9, -0.5, 0, 0.4, 0.9]) {
      expect(curl(progressAt(x, direction, STRIPS), direction, STRIPS).edge.x).toBeCloseTo(x, 2);
    }
  }
});

test('página deitada não muda de luz ao começar e ao terminar', () => {
  expect(lighting(0, 'front')).toBeCloseTo(0);
  expect(lighting(180, 'back')).toBeCloseTo(0);
});
