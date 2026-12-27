import { readData, make, image, addVideo } from './media.js';
import { onView, reveal } from './animations.js';

const symbols = [
  'M8 6h24v24H8zM3 15h34M13 33h14M17 13h6v10h-6z',
  'M4 9h32v22H4zM10 24l8-10M15 26l9-12m0 9 6-8',
  'M3 20Q20 0 37 20Q20 40 3 20ZM14 20a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
  'M4 5h32v26H4zM14 35h12M20 31v4M15 16a5 5 0 1 0 10 0a5 5 0 1 0-10 0M10 31a10 10 0 0 1 20 0',
  'M3 13l17-9 17 9-17 9zM3 20l17 9 17-9M3 27l17 9 17-9',
  'M20 3l15 8v18l-15 8-15-8V11zM5 11l15 8 15-8M20 19v18',
];
function diagram(i, before) {
  const el = make('div', '', before ? 'sample before' : 'sample');
  el.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${symbols[i] || symbols[0]}"/></svg>`;
  return el;
}

function compare(item, i) {
  const card = make('article', '', 'breakdown');
  const stage = make('div', '', 'compare');
  const after = diagram(i, false),
    before = diagram(i, true);
  const divider = make('i', '', 'divider');
  const slider = make('input');
  slider.type = 'range';
  slider.min = 0;
  slider.max = 100;
  slider.value = 50;
  slider.setAttribute('aria-label', item.name + ' comparison');
  const update = () => {
    stage.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100 - slider.value) + '% after');
  };
  slider.oninput = update;
  update();
  // Native range controls support touch and keyboard. Map a mouse drag across the whole frame.
  slider.onpointerdown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    slider.focus({ preventScroll: true });
    slider.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const rect = slider.getBoundingClientRect();
      slider.value = Math.round((100 * (ev.clientX - rect.left)) / rect.width);
      update();
    };
    move(e);
    slider.onpointermove = move;
    slider.onlostpointercapture = () => (slider.onpointermove = null);
  };
  stage.append(
    after,
    before,
    make('span', 'Before', 'left'),
    make('span', 'After', 'right'),
    divider,
    slider,
  );
  const copy = make('div', '', 'copy');
  const note = make('small', 'Slider demo · Footage pending', 'demo');
  copy.append(make('h3', item.name), make('p', item.description), note);
  card.append(stage, copy);
  onView(
    card,
    async () => {
      const root = 'assets/breakdowns/' + item.id;
      const extension = item.imageFormat || 'jpg';
      const [a, b] = await Promise.all([
        image(root + '-before.' + extension, item.name + ' before', 'before'),
        image(root + '-after.' + extension, item.name + ' after'),
      ]);
      if (a && b) {
        after.replaceWith(b);
        before.replaceWith(a);
        note.remove();
        stage.style.aspectRatio = b.naturalWidth + '/' + b.naturalHeight;
      }
      const video = await addVideo(card, root + '.mp4', item.name + ' video');
      if (video && !(a && b)) {
        note.remove();
        stage.remove();
        card.prepend(card.querySelector('video'));
      }
    },
    '300px',
  );
  return card;
}
export async function initGallery() {
  const grid = document.querySelector('#comparisons');
  try {
    const data = await readData('breakdowns');
    grid.append(...data.map(compare));
    reveal(grid.children);
  } catch {
    grid.textContent = 'Breakdowns are currently unavailable.';
  }
}
