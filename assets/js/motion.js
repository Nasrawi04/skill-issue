// The one way games animate things: run the frames, then stay on the last one.
// Only position, size and see-through are animated, which phones can do smoothly.
function move(element, frames, options) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.getAnimations().forEach(animation => { if (!animation.animationName) animation.cancel(); });
  return element.animate(frames, Object.assign({ fill: 'both' }, options, calm ? { duration: 1, delay: 0 } : {}));
}

// With a mouse, these lean towards the pointer
(function() {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  document.querySelectorAll('.slot-machine, .card-deck, .coin-wrapper').forEach(item => {
    item.addEventListener('pointermove', event => {
      const box = item.getBoundingClientRect();
      item.style.setProperty('--lean-y', ((event.clientX - box.left) / box.width - 0.5) * 14 + 'deg');
      item.style.setProperty('--lean-x', (0.5 - (event.clientY - box.top) / box.height) * 10 + 'deg');
    });
    item.addEventListener('pointerleave', () => {
      item.style.removeProperty('--lean-x');
      item.style.removeProperty('--lean-y');
    });
  });
})();
