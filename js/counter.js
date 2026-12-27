import { motion, onView } from './animations.js';

export function monthsSinceStart(date = new Date()) {
  // Count calendar months in India from March 2023.
  const india = new Date(date.getTime() + 330 * 60000);
  return Math.max(0, (india.getUTCFullYear() - 2023) * 12 + india.getUTCMonth() - 2);
}

function animate(id, number, format = String) {
  const el = document.getElementById(id);
  el.textContent = format(number);
  onView(el, () => {
    if (!motion()) return;
    const state = { value: 0 };
    gsap.to(state, {
      value: number,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: () => (el.textContent = format(Math.round(state.value))),
    });
  });
}

export function initCounters(counts) {
  const months = monthsSinceStart();
  const tenure = document.getElementById('tenure');
  tenure.setAttribute('aria-label', Math.floor(months / 12) + ' years and ' + months % 12 + ' months');
  animate('tenure', months, n => Math.floor(n / 12) + 'y ' + n % 12 + 'm');
  animate('total', counts.All);
  animate('domestic', counts.Domestic);
  animate('international', counts.International);
}
