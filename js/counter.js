import { motion, onView } from './animations.js';
export function initCounters(total) {
  const count = document.querySelector('#total');
  if (!count) return;
  count.dataset.value = total;
  for (const el of document.querySelectorAll('[data-value]')) {
    const value = el.dataset.value.trim();
    if (!/^\d+$/.test(value)) {
      el.textContent = '—';
      el.setAttribute('aria-label', 'Not specified');
      continue;
    }
    const number = Number(value);
    el.textContent = number;
    onView(el, () => {
      if (!motion()) return;
      const state = { value: 0 };
      gsap.to(state, {
        value: number,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => (el.textContent = Math.round(state.value)),
      });
    });
  }
}
