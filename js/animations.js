const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = () => !reduced.matches && Boolean(window.gsap);

export function onView(element, action, margin = '0px') {
  if (!('IntersectionObserver' in window)) return action();
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      action();
    },
    { rootMargin: margin },
  );
  observer.observe(element);
}

export function reveal(elements) {
  if (!motion()) return;
  for (const node of elements) {
    onView(node, () => {
      if (motion())
        gsap.fromTo(
          node,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', clearProps: 'transform,opacity' },
        );
    });
  }
}

export function animateHome() {
  const hero = document.querySelector('.hero');
  if (!hero || !motion()) return;
  const particles = hero.querySelector('.embers');
  for (let n = 0; n < 32; n++) {
    const spark = document.createElement('i');
    spark.style.cssText = `top:${Math.random() * 100}%;left:${Math.random() * 98}%;animation-delay:-${Math.random() * 14}s`;
    particles.append(spark);
  }
  const art = hero.querySelector('.art img');
  gsap.from(art, { scale: 1.055, opacity: 0.3, duration: 1.5, ease: 'power2.out' });
  gsap.from('.hero h1 span,.hero .role,.intro,.hero .actions', {
    y: 22,
    opacity: 0,
    duration: 0.7,
    stagger: 0.09,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });
  const layer = hero.querySelector('.art');
  const move = gsap.quickTo(layer, 'y', { duration: 0.35, ease: 'power2.out' });
  addEventListener(
    'scroll',
    () => {
      if (scrollY < hero.offsetHeight + 100) move(reduced.matches || innerWidth < 900 ? 0 : scrollY * 0.055);
    },
    { passive: true },
  );
  reduced.addEventListener('change', () => move(0));
}
