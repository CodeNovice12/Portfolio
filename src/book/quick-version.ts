import { byId } from './dom';

const dialog = byId<HTMLDialogElement>('quickDialog');

byId('quickBtn').addEventListener('click', () => dialog.showModal());
byId('quickClose').addEventListener('click', () => dialog.close());

/* Clicar fora também fecha. O alvo é o próprio dialog tanto no fundo quanto na margem interna. */
dialog.addEventListener('click', e => {
  const box = dialog.getBoundingClientRect();
  const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  if (e.target === dialog && !inside) dialog.close();
});
