/** Animación "vuela a la lista": clona la imagen y la lleva al botón de la lista. */
export function flyToList(from: Element | null): void {
  const target = document.getElementById('order-list-btn');
  if (!from || !target) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const clone = from.cloneNode(true) as HTMLElement;
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: '0',
    zIndex: '9999',
    pointerEvents: 'none',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 0 0 3px #f0fa32',
  });
  clone.setAttribute('aria-hidden', 'true');
  document.body.appendChild(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = clone.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 90}px) scale(0.55) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(12deg)`, opacity: 0.4 },
    ],
    { duration: 700, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
  );
  anim.onfinish = () => clone.remove();
  anim.oncancel = () => clone.remove();
}
