/* Poeira na luz da vela. */
import { byId } from './dom';

const MOTES = 22;
const between = (min: number, max: number) => min + Math.random() * (max - min);

export function raiseDust() {
  const dust = byId('dust');
  for (let i = 0; i < MOTES; i++) {
    const mote = document.createElement('i');
    mote.style.left = `${between(-160, 420)}px`;
    mote.style.top = `${between(-260, 160)}px`;
    mote.style.setProperty('--x', `${between(-70, 90)}px`);
    mote.style.setProperty('--y', `${between(-190, -60)}px`);
    mote.style.setProperty('--s', `${between(1.5, 3.5)}px`);
    mote.style.animationDuration = `${between(9, 20)}s`;
    mote.style.animationDelay = `${between(-20, 0)}s`;
    dust.append(mote);
  }
}
