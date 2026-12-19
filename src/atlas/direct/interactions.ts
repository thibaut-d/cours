import { type Identifiant, reglages, valeur } from './calculs';
import { vues } from './vues';
import { arrondir } from '../profil';

export function redessiner(
  id: Identifiant,
  bloc: HTMLElement,
  champs: HTMLInputElement[],
  svg: SVGSVGElement,
  t: (fr: string, en: string) => string,
) {
  const d = reglages[id],
    x = valeur(d.x, champs[0]!.valueAsNumber),
    k = champs[1]!.valueAsNumber;
  const y = d.calcul(x, k);
  const nombre = (v: number) => arrondir(v).replace('.', t(',', '.')).replace('-', '−');
  for (const [i, v] of [x, k].entries()) {
    const c = champs[i]!;
    c.setAttribute('aria-valuetext', nombre(v));
    c.parentElement!.querySelector('[data-valeur]')!.textContent = nombre(v);
  }
  const code = bloc.nextElementSibling!.querySelector('code')!;
  code.textContent = code
    .textContent!.replace(/x = torch\.tensor\([^,]+,/, 'x = torch.tensor(' + x + ',')
    .replace(/\nparam = [^\n]+/, '\nparam = ' + k);
  svg.innerHTML = vues[id](x, k, y, t);
  return bloc.dataset.mesure + (Number.isInteger(y) ? ' = ' : ' ≈ ') + nombre(y);
}

// Repères du dessin. Les curseurs restent disponibles au clavier et sur écran tactile.
export function manipuler(id: Identifiant, svg: SVGSVGElement, champs: HTMLInputElement[]) {
  const horizontal = [
    'perceptron',
    'rbf',
    'kan',
    'mamba',
    's4',
    'rnn',
    'gan',
    'wgan',
    'ddpm',
    'deepo',
    'rl',
    'quant',
    'hopfield',
  ];
  const angle = ['caps', 'mamba3', 'egnn'].includes(id);
  const plan = id === 'maskrcnn' || id === 'yolo' || id === 'deeplab';
  if (!(plan || angle || horizontal.includes(id) || id === 'vq' || id === 'pinn' || id === 'liquid')) return;
  const [axe, k] = champs as [HTMLInputElement, HTMLInputElement];
  function position(e: PointerEvent) {
    const repere = svg.getScreenCTM();
    if (!repere) return;
    const { x: u, y: v } = new DOMPoint(e.clientX, e.clientY).matrixTransform(repere.inverse());
    function regler(c: HTMLInputElement, n: number) {
      const min = Number(c.min),
        pas = Number(c.step);
      c.valueAsNumber = Number((min + Math.round((n - min) / pas) * pas).toFixed(8));
    }
    if (angle) regler(axe, (360 + (Math.atan2(202 - v, u - 400) * 180) / Math.PI) % 360);
    else if (id === 'maskrcnn') {
      regler(axe, (u - 154) / 288);
      regler(k, (v - 56) / 288);
    } else if (id === 'yolo') {
      regler(axe, (u - 320) / 40);
      regler(k, (v - 120) / 40);
    } else if (id === 'deeplab') regler(k, (u - 61 + v - 33) / 74 - 0.5);
    else if (id === 'vq') regler(axe, (u - 400) / 108);
    else if (id === 'rnn') regler(axe, ((u - 72) * 16) / 650);
    else if (id === 'mamba') regler(axe, ((u - 72) * 5) / 650);
    else if (id === 'pinn' || id === 'liquid') regler(k, ((u - 72) * Number(k.max)) / 650);
    else regler(axe, Number(axe.min) + ((u - 72) * (Number(axe.max) - Number(axe.min))) / 650);
    axe.dispatchEvent(new Event('input', { bubbles: true }));
  }
  svg.classList.add('manipulable');
  if (plan || angle) svg.classList.add('deux-axes');
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    svg.setPointerCapture(e.pointerId);
    position(e);
  });
  svg.addEventListener('pointermove', (e) => {
    if (svg.hasPointerCapture(e.pointerId)) position(e);
  });
}
