// Bend the scene only near the curved lip. The middle of the map is neutral.
// CSS supplies an unblurred highlight and rim where SVG backdrops aren't supported.
function lensMap(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const map = ctx.createImageData(width, height);
  const r = height / 2;
  const rim = Math.min(10, r * 0.45);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Normal from the nearest point on the centre line of a capsule.
      const dx = Math.max(r, Math.min(width - r, x + .5)) - (x + .5);
      const dy = r - (y + .5);
      const distance = Math.hypot(dx, dy);
      const t = Math.min(1, Math.max(0, (r - distance) / rim));
      const gain = 126 * (1 - t) ** 2 / (distance || 1);
      const i = (y * width + x) * 4;
      map.data[i] = 127.5 + dx * gain;
      map.data[i + 1] = 127.5 + dy * gain;
      map.data[i + 3] = 255;
    }
  }
  ctx.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

export function initLenses() {
  if (!window.ResizeObserver || !CSS.supports('backdrop-filter', 'url("#lens")')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  const defs = document.createElementNS(ns, 'defs');
  svg.append(defs);
  document.body.prepend(svg);
  const accessible = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)');
  const elements = [...document.querySelectorAll('#navigation, .hero .btn')];
  const observer = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const w = target.offsetWidth, h = target.offsetHeight;
      if (accessible.matches || !h || !w) continue;
      const id = 'lens-' + elements.indexOf(target);
      let filter = document.getElementById(id);
      if (!filter) {
        filter = document.createElementNS(ns, 'filter');
        filter.id = id;
        filter.setAttribute('color-interpolation-filters', 'sRGB');
        filter.setAttribute('x', '0');
        filter.setAttribute('y', '0');
        filter.setAttribute('width', '100%');
        filter.setAttribute('height', '100%');
        filter.innerHTML = '<feImage preserveAspectRatio="none" result="map"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="map" scale="20" xChannelSelector="R" yChannelSelector="G"/>';
        defs.append(filter);
      }
      filter.firstElementChild.setAttribute('href', lensMap(w, h));
      target.style.setProperty('--lens', 'url("#' + id + '") var(--glass)');
    }
  });
  function update() {
    observer.disconnect();
    for (const el of elements) {
      if (accessible.matches) el.style.removeProperty('--lens');
      else observer.observe(el);
    }
  }
  update();
  accessible.addEventListener('change', update);
}
