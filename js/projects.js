import { readData, make, image } from './media.js?v=credits21';
import { onView, reveal } from './animations.js';
import { initCounters } from './counter.js?v=credits21';

function poster(parent, project, isCard = false) {
  const matte = make('span', '', 'placeholder');
  matte.setAttribute('aria-hidden', 'true');
  matte.innerHTML =
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><path d="M4 15h19l8 18M9 7l9 17 19 0M9 33l10-18m-1 9L12 36M30 6l-6 11M21 3l-6 12"/></svg>';
  parent.append(matte);
  const load = async () => {
    const art = await image(project.poster, isCard ? '' : project.title + ' poster', 'poster-photo');
    if (art) matte.replaceWith(art);
  };
  if (isCard) onView(parent, load, '300px');
  else load();
}

function caption(project, popup = false) {
  const info = make(popup ? 'div' : 'span', '', 'caption');
  const title = make(popup ? 'h2' : 'span', project.title + ' – ' + project.year);
  if (popup) title.id = 'project-heading';
  info.append(title, make('small', project.category));
  return info;
}

function summary(project) {
  const fragment = document.createDocumentFragment();
  const visuals = make('div', '', 'visuals');
  const left = make('div');
  visuals.append(left);
  poster(left, project);
  // Each view has its own container, so late loads cannot enter a different project.
  image(project.credit, project.title + ' credit screenshot').then((credit) => {
    if (!credit) return;
    const link = make('a', '', 'credit');
    link.href = project.credit;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'Open full credit screenshot in a new tab');
    link.append(credit);
    visuals.append(link);
  });
  fragment.append(visuals, caption(project, true));
  return fragment;
}

function showGrid(projects, grid) {
  const dialog = document.querySelector('#project-dialog');
  const content = dialog.querySelector('#modal-content');
  const closeButton = dialog.querySelector('.close');
  let opener;
  function close() {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    dialog.classList.add('closing');
    const finish = () => {
      dialog.close();
      dialog.classList.remove('closing');
      content.replaceChildren();
      opener?.focus({ preventScroll: true });
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else setTimeout(finish, 185);
  }
  closeButton.onclick = close;
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  dialog.onclick = (event) => {
    if (event.target === dialog) close();
  };
  dialog.onkeydown = (event) => {
    if (event.key !== 'Tab') return;
    const last = content.querySelector('.credit') || closeButton;
    if (event.shiftKey && document.activeElement === closeButton) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      closeButton.focus();
    }
  };
  const filters = document.querySelector('#filters');
  const groups = ['All', 'Domestic', 'International'];
  const counts = Object.fromEntries(groups.map(group => [
    group, projects.filter(p => group === 'All' || p.category === group).length,
  ]));
  for (const group of groups) {
    const filter = make('button', group + ' (' + counts[group] + ')');
    filter.setAttribute('aria-controls', 'posters');
    filter.setAttribute('aria-pressed', String(group === 'All'));
    filter.onclick = () => {
      for (const option of filters.children) option.setAttribute('aria-pressed', String(option === filter));
      const years = new Set();
      for (const card of grid.querySelectorAll('.poster')) {
        card.hidden = group !== 'All' && card.dataset.category !== group;
        if (!card.hidden) years.add(card.dataset.year);
      }
      for (const heading of grid.querySelectorAll('.project-year')) {
        heading.hidden = !years.has(heading.textContent);
        const row = heading.nextElementSibling;
        row.hidden = heading.hidden;
        row.scrollLeft = 0;
      }
    };
    filters.append(filter);
  }
  let year, row;
  for (const project of projects) {
    if (project.year !== year) {
      year = project.year;
      const heading = make('h3', year, 'project-year');
      heading.id = 'year-' + year;
      row = make('div', '', 'poster-row');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-labelledby', heading.id);
      grid.append(heading, row);
    }
    const button = make('button', '', 'poster');
    button.setAttribute('aria-haspopup', 'dialog');
    button.dataset.category = project.category;
    button.dataset.year = String(project.year);
    button.setAttribute('aria-label', [project.title, project.year, project.category].join(', '));
    const frame = make('span', '', 'poster-frame');
    poster(frame, project, true);
    button.append(frame, caption(project));
    button.onclick = () => {
      opener = button;
      content.replaceChildren(summary(project));
      dialog.showModal();
      dialog.scrollTop = 0;
      closeButton.focus({ preventScroll: true });
    };
    row.append(button);
  }
  reveal(grid.querySelectorAll('.project-year, .poster'));
  initCounters(counts);
}

export async function initProjects() {
  const grid = document.querySelector('#posters');
  try {
    const projects = await readData('projects');
    // Stable sort keeps the original order within each release year.
    projects.sort((a, b) => b.year - a.year);
    showGrid(projects, grid);
    // Previously shared project links open the same popup as a gallery click.
    const id = new URLSearchParams(location.search).get('id');
    const index = projects.findIndex(project => project.id === id);
    if (index >= 0) {
      const card = grid.querySelectorAll('.poster')[index];
      card.scrollIntoView({ block: 'center' });
      card.click();
    }
  } catch {
    grid.textContent =
      'Unable to load projects. Open this site through a web server and refresh.';
  }
}
