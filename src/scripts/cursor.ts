/** Cursor lima personalizado (solo escritorio con puntero fino y sin movimiento reducido). */
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = document.querySelector<HTMLElement>('.cursor-dot');

if (fine && !reduce && dot) {
  document.documentElement.classList.add('has-cursor');
  let x = -100;
  let y = -100;
  let raf = 0;
  const render = () => {
    dot.style.translate = `${x}px ${y}px`;
    raf = 0;
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(render);
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => dot.classList.remove('is-visible'));
  const interactive = 'a, button, [role="button"], label, summary, select, input[type="checkbox"], input[type="radio"]';
  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element | null;
    dot.classList.toggle('is-hover', !!t?.closest(interactive));
  });
}
