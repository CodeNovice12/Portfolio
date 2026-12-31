/* Uma folha em movimento: tiras com um pedaço da frente e outro do verso,
   posicionadas pela curva de curl.ts. */
import { curl, lighting, type Curl, type Direction } from './curl';

export const STRIPS = 20;

const OVERLAP = 1; // esconde a emenda entre tiras vizinhas
const DARK = 0.62;
const GLOW = 0.5;

export interface LeafOptions {
  front: HTMLElement;
  back: HTMLElement;
  width: number;
  height: number;
}

/* Cópia só para ver: fora da leitura de tela e sem ids repetidos. */
function picture(sheet: HTMLElement) {
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.hidden = false;
  copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  return copy;
}

const layer = (className: string) => {
  const el = document.createElement('div');
  el.className = className;
  return el;
};

function tone(angle: number, face: 'front' | 'back') {
  const light = lighting(angle, face);
  return light < 0
    ? `rgb(31 13 4 / ${(-light * DARK).toFixed(3)})`
    : `rgb(255 243 207 / ${(light * GLOW).toFixed(3)})`;
}

const gradient = (direction: number, start: number, end: number, face: 'front' | 'back') =>
  `linear-gradient(${direction}deg, ${tone(start, face)}, ${tone(end, face)})`;

export class Leaf {
  readonly element = layer('leaf');
  private strips: { element: HTMLElement; front: HTMLElement; back: HTMLElement }[] = [];

  constructor(private options: LeafOptions) {
    const { width, height } = options;
    for (let i = 0; i < STRIPS; i++) {
      const start = Math.round((i * width) / STRIPS);
      const end = Math.round(((i + 1) * width) / STRIPS);
      const size = Math.min(width, end + OVERLAP) - start;
      const element = layer('leaf-strip');
      element.style.cssText = `width:${size}px;height:${height}px`;
      const front = this.face(element, 'front', options.front, -start);
      // o verso é visto espelhado: a tira junto à lombada mostra o fim da página esquerda
      const back = this.face(element, 'back', options.back, start + size - width);
      this.strips.push({ element, front, back });
      this.element.append(element);
    }
  }

  private face(strip: HTMLElement, side: 'front' | 'back', sheet: HTMLElement, offset: number) {
    const face = layer(`leaf-face leaf-face--${side}`);
    const copy = picture(sheet);
    copy.style.left = `${offset}px`;
    const light = layer('leaf-light');
    face.append(copy, light);
    strip.append(face);
    return light;
  }

  /* lift separa folhas empilhadas, em px. */
  render(progress: number, direction: Direction, lift = 1): Curl {
    const shape = curl(progress, direction, STRIPS);
    const { width } = this.options;
    shape.strips.forEach(({ x, z, angle }, i) => {
      const { element, front, back } = this.strips[i]!;
      element.style.transform = `translate3d(${x * width}px,0,${z * width + lift}px) rotateY(${-angle}deg)`;
      // cada tira começa na luz da vizinha: sem isso, aparecem faixas
      const start = (angle + (shape.strips[i - 1]?.angle ?? angle)) / 2;
      const end = (angle + (shape.strips[i + 1]?.angle ?? angle)) / 2;
      front.style.background = gradient(90, start, end, 'front');
      back.style.background = gradient(270, start, end, 'back');
    });
    return shape;
  }
}
