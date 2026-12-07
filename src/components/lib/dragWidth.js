/**
 * Drag an image edge to change its width as a percentage of `container`.
 *
 * side:   which edge is being dragged ('left' or 'right')
 * factor: 2 for a centred image (it grows on both sides), 1 when one edge is fixed
 * onChange is called while dragging; onEnd once with the final value when the mouse is let go.
 */
export function startWidthDrag(e, { container, from, side = 'right', factor = 1, min = 5, max = 100, onChange, onEnd }) {
  if (!container) return;
  e.preventDefault();
  e.stopPropagation();
  const room = container.clientWidth || 1;
  const startX = e.clientX;
  let value = from;

  const onMove = (ev) => {
    const dx = (ev.clientX - startX) * (side === 'left' ? -1 : 1) * factor;
    value = Math.round(Math.min(max, Math.max(min, from + (dx / room) * 100)));
    onChange?.(value);
  };
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    onEnd?.(value);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}
