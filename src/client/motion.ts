// Decorative pointer response only. Gameplay and visibility never depend on this module.
export function startMotionEffects() {
  const frame = document.querySelector<HTMLElement>('.app-frame');
  if (!frame) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let raf = 0;
  let x = 0;
  let y = 0;
  let clientX = 0;
  let clientY = 0;
  let targetCard: HTMLElement | null = null;
  let hoveredCard: HTMLElement | null = null;
  const allowed = () => !reduced.matches && pointer.matches && !document.hidden;
  function clearCard(card: HTMLElement) {
    card.classList.remove('pointer-active');
    card.style.removeProperty('--pointer-tilt-x');
    card.style.removeProperty('--pointer-tilt-y');
    card.style.removeProperty('--pointer-glow-x');
    card.style.removeProperty('--pointer-glow-y');
  }
  function reset() {
    cancelAnimationFrame(raf); raf = 0;
    frame!.style.removeProperty('--grid-parallax-x');
    frame!.style.removeProperty('--grid-parallax-y');
    frame!.style.removeProperty('--hero-parallax-x');
    frame!.style.removeProperty('--hero-parallax-y');
    targetCard = null;
    if (hoveredCard) clearCard(hoveredCard);
    hoveredCard = null;
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !allowed()) { reset(); return; }
    x = -(event.clientX / innerWidth - 0.5) * 12;
    y = -(event.clientY / innerHeight - 0.5) * 10;
    clientX = event.clientX;
    clientY = event.clientY;
    targetCard = event.target instanceof Element
      ? event.target.closest<HTMLElement>('.process-grid > .panel')
      : null;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!allowed()) return reset();
      frame!.style.setProperty('--grid-parallax-x', `${x.toFixed(2)}px`);
      frame!.style.setProperty('--grid-parallax-y', `${y.toFixed(2)}px`);
      frame!.style.setProperty('--hero-parallax-x', `${(x * 0.34).toFixed(2)}px`);
      frame!.style.setProperty('--hero-parallax-y', `${(y * 0.34).toFixed(2)}px`);

      const target = targetCard;
      if (hoveredCard !== target) {
        if (hoveredCard) clearCard(hoveredCard);
        hoveredCard = target;
      }
      if (!target) return;

      const bounds = target.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const horizontal = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
      const vertical = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
      target.classList.add('pointer-active');
      target.style.setProperty('--pointer-tilt-x', `${((0.5 - vertical) * 3).toFixed(2)}deg`);
      target.style.setProperty('--pointer-tilt-y', `${((horizontal - 0.5) * 3).toFixed(2)}deg`);
      target.style.setProperty('--pointer-glow-x', `${(horizontal * 100).toFixed(1)}%`);
      target.style.setProperty('--pointer-glow-y', `${(vertical * 100).toFixed(1)}%`);
    });
  }
  frame.addEventListener('pointermove', move, {passive:true});
  frame.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  reduced.addEventListener('change', reset);
  pointer.addEventListener('change', reset);
  // Returning from the browser back/forward cache restores these listeners normally.
  window.addEventListener('pagehide', reset);
}
