/* A virada de página: quem está à mostra, quem está virando e o arrastar.
   O resto do código só conhece a interface Turner. */
import { progressAt, shadowReach, type Direction } from './curl';
import { Leaf, STRIPS } from './leaf';

export interface Turner {
  /* Vai até a dupla que começa em left (sempre par). */
  turnTo(left: number, animated: boolean): void;
  destroy(): void;
}

export interface TurnerOptions {
  parent: HTMLElement;
  sheets: HTMLElement[];
  width: number;
  height: number;
  startPage: number;
  /* Folhas que se levantam sob o mouse e podem ser puxadas. */
  playful: boolean;
  onTurn(left: number): void;
}

const DURATION = 1000;
const PEEK = { progress: 0.24, duration: 260, back: 200 };
const RIFFLE = { leaves: 3, delay: 130 }; // saltos longos viram algumas folhas em sequência
const CLICK_SLOP = 5; // px: menos que isso é clique, não arrasto

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

interface Turn {
  target: number;
  direction: Direction;
  leaves: Leaf[];
  progress: number[];
}

export function createTurner(options: TurnerOptions): Turner {
  const { parent, sheets, width, height, onTurn } = options;

  const host = document.createElement('div');
  host.className = 'pages';
  host.style.cssText = `width:${width * 2}px;height:${height}px`;
  host.append(...sheets);
  host.insertAdjacentHTML('beforeend', `
    <div class="cast cast--left" aria-hidden="true"><i></i></div>
    <div class="cast cast--right" aria-hidden="true"><i></i></div>
    <div class="leaves" aria-hidden="true" inert></div>
    <div class="page-edge page-edge--left" aria-hidden="true"></div>
    <div class="page-edge page-edge--right" aria-hidden="true"></div>`);
  parent.append(host);

  const part = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const stack = part('.leaves');
  const shadows = { left: part('.cast--left i'), right: part('.cast--right i') };
  const edges = { backward: part('.page-edge--left'), forward: part('.page-edge--right') };

  let current = options.startPage;
  let turn: Turn | null = null;
  let frame = 0;

  function place(left: number, right = left + 1) {
    sheets.forEach((sheet, i) => { sheet.hidden = i !== left && i !== right; });
  }

  function blank(side: 'left' | 'right') {
    const sheet = document.createElement('article');
    sheet.className = `sheet sheet--${side}`;
    return sheet;
  }

  const inRange = (left: number) => left >= 0 && left < sheets.length;

  /* Levanta as folhas entre a dupla atual e a de destino. */
  function begin(target: number, count = 1): Turn {
    settle();
    const lower = Math.min(current, target);
    const upper = Math.max(current, target);
    const direction = target > current ? 'forward' : 'backward';
    // da folha de cima do lado direito para a de baixo
    const leaves = Array.from({ length: count }, (_, i) => new Leaf({
      front: i === 0 ? sheets[lower + 1]! : blank('right'),
      back: i === count - 1 ? sheets[upper]! : blank('left'),
      width,
      height,
    }));
    host.classList.add('is-turning');
    stack.replaceChildren(...leaves.map(leaf => leaf.element));
    turn = { target, direction, leaves, progress: leaves.map(() => 0) };
    draw(turn);
    place(lower, upper + 1);
    return turn;
  }

  function draw({ leaves, progress, direction }: Turn) {
    let left = 0;
    let right = 0;
    let highest = 0;
    leaves.forEach((leaf, i) => {
      const p = progress[i]!;
      const turned = direction === 'forward' ? p : 1 - p;
      // à direita a primeira folha fica por cima; à esquerda, a última
      const lift = 1 + (leaves.length - 1 - i) * (1 - turned) + i * turned;
      const reach = shadowReach(leaf.render(p, direction, lift));
      left = Math.max(left, reach.left);
      right = Math.max(right, reach.right);
      highest = Math.max(highest, reach.height);
    });
    const strength = Math.min(1, highest * 2.2);
    shadows.left.style.cssText = `transform:scaleX(${left});opacity:${strength}`;
    shadows.right.style.cssText = `transform:scaleX(${right});opacity:${strength}`;
  }

  /* Termina na hora o que estiver em andamento. */
  function settle() {
    cancelAnimationFrame(frame);
    if (!turn) return;
    turn = null;
    host.classList.remove('is-turning');
    stack.replaceChildren();
    shadows.left.style.opacity = shadows.right.style.opacity = '0';
    place(current);
  }

  /* Leva cada folha do progresso atual até "to". */
  function animate(to: number, duration: number, ease: (t: number) => number, onEnd?: () => void) {
    const moving = turn!;
    const from = [...moving.progress];
    // no caminho de volta, a última folha a sair é a primeira
    const order = (i: number) => (moving.direction === 'forward' ? i : from.length - 1 - i);
    cancelAnimationFrame(frame);
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      let done = true;
      moving.progress = from.map((p, i) => {
        const t = Math.min(1, Math.max(0, now - start! - order(i) * RIFFLE.delay) / duration);
        if (t < 1) done = false;
        return p + (to - p) * ease(t);
      });
      draw(moving);
      if (done) onEnd?.();
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  /* A dupla nova já vale desde o começo do movimento. */
  function commit(duration = DURATION, ease = easeInOut) {
    current = turn!.target;
    onTurn(current);
    animate(1, duration, ease, settle);
  }

  function turnTo(left: number, animated: boolean) {
    if (!inRange(left)) return;
    settle();
    if (left === current) return;
    if (!animated) {
      current = left;
      place(current);
      onTurn(current);
      return;
    }
    begin(left, Math.min(RIFFLE.leaves, Math.abs(left - current) / 2));
    commit();
  }

  /* --- Mouse: a borda levanta ao passar, e a folha segue quem puxa --- */
  let state: 'idle' | 'peeking' | 'dragging' = 'idle';

  function listen(edge: HTMLElement, direction: Direction) {
    const target = () => current + (direction === 'forward' ? 2 : -2);
    let grabbedAt = 0;
    let lastX = 0;
    let speed = 0;

    const pointer = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      return (e.clientX - box.left - width) / width;
    };

    const letGo = (duration = 320) => {
      state = 'idle';
      animate(0, duration, easeOut, settle);
    };

    edge.addEventListener('pointermove', e => {
      if (state === 'dragging') {
        speed = e.clientX - lastX;
        lastX = e.clientX;
        turn!.progress = [Math.max(0.02, progressAt(pointer(e), direction, STRIPS))];
        draw(turn!);
      } else if (state === 'idle' && !turn && e.pointerType === 'mouse' && inRange(target())) {
        begin(target());
        state = 'peeking';
        animate(PEEK.progress, PEEK.duration, easeOut);
      }
    });

    edge.addEventListener('pointerleave', () => {
      if (state === 'peeking') letGo(PEEK.back);
    });

    edge.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (state !== 'peeking') {
        settle();
        if (!inRange(target())) return;
        begin(target());
      }
      cancelAnimationFrame(frame);
      state = 'dragging';
      edge.setPointerCapture(e.pointerId);
      grabbedAt = lastX = e.clientX;
      speed = 0;
    });

    edge.addEventListener('pointerup', e => {
      if (state !== 'dragging') return;
      const clicked = Math.abs(e.clientX - grabbedAt) < CLICK_SLOP;
      const flicked = direction === 'forward' ? speed < -4 : speed > 4;
      const progress = turn!.progress[0]!;
      if (clicked) {
        state = 'idle';
        commit();
      } else if (flicked || progress > 0.45) {
        state = 'idle';
        commit(Math.max(250, DURATION * 0.8 * (1 - progress)), easeOut);
      } else {
        letGo();
      }
    });

    edge.addEventListener('pointercancel', () => {
      if (state === 'dragging') letGo();
    });
  }

  if (options.playful) {
    listen(edges.forward, 'forward');
    listen(edges.backward, 'backward');
  } else {
    edges.forward.remove();
    edges.backward.remove();
  }

  place(current);

  return {
    turnTo(left, animated) {
      state = 'idle';
      turnTo(left, animated);
    },
    destroy() {
      cancelAnimationFrame(frame);
      host.remove();
    },
  };
}
