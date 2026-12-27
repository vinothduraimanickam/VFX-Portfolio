import { readData, make, image, addVideo } from './media.js?v=credits21';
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

function projectURL(project) {
  return 'project.html?id=' + encodeURIComponent(project.id);
}

function summary(project, full = false) {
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
  const title = make(full ? 'h1' : 'h2', project.title);
  title.id = 'project-heading';
  const facts = make('dl', '', 'facts');
  for (const [name, value] of [
    ['Category', project.category],
    ['Role', project.role],
    ['Company', project.company],
    [full ? 'Overview' : 'Description', project.description || 'Project notes coming soon.'],
  ]) {
    if (!value) continue;
    const item = make('div');
    item.append(make('dt', name), make('dd', value));
    facts.append(item);
  }
  fragment.append(visuals, title, make('p', project.year, 'release'), facts);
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
    const last = content.querySelector('.btn');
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
      }
    };
    filters.append(filter);
  }
  let year;
  for (const project of projects) {
    if (project.year !== year) {
      year = project.year;
      const heading = make('h3', year, 'project-year');
      heading.id = 'year-' + year;
      grid.append(heading);
    }
    const button = make('button', '', 'poster');
    button.setAttribute('aria-haspopup', 'dialog');
    button.dataset.category = project.category;
    button.dataset.year = String(project.year);
    button.setAttribute('aria-label', [project.title, project.year, project.category].join(', '));
    poster(button, project, true);
    const caption = make('span', project.title, 'caption');
    caption.append(make('small', project.year));
    button.append(caption);
    button.onclick = () => {
      opener = button;
      const more = make('a', 'View project →', 'btn primary');
      more.href = projectURL(project);
      content.replaceChildren(summary(project), more);
      dialog.showModal();
      dialog.scrollTop = 0;
      closeButton.focus({ preventScroll: true });
    };
    grid.append(button);
  }
  reveal(grid.children);
  initCounters(counts);
}

async function showDetail(projects, detail) {
  const id = new URLSearchParams(location.search).get('id');
  const index = projects.findIndex((p) => p.id === id);
  const project = projects[index];
  if (!project) {
    detail.replaceChildren(make('h1', 'Project not found'), make('p', 'Choose a title from All projects.'));
    return;
  }
  document.title = project.title + ' | Vinoth Duraimanickam';
  const description = [project.title, project.year, project.role, project.company].filter(Boolean).join(' · ');
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('[property="og:title"]').content = document.title;
  document.querySelector('[property="og:description"]').content = description;
  document.querySelector('[property="og:url"]').content = new URL(projectURL(project), location.href).href;
  detail.replaceChildren(summary(project, true));
  const extras = make('div', '', 'extras');
  detail.append(extras);
  for (const [field, label] of [
    ['responsibilities', 'Responsibilities'],
    ['software', 'Software used'],
    ['gallery', 'Gallery'],
    ['videos', 'Breakdown videos'],
  ]) {
    const panel = make('div');
    panel.append(make('h3', label));
    extras.append(panel);
    const values = project[field] || [];
    const media = field === 'gallery' || field === 'videos';
    const box = make(media ? 'div' : 'ul', '', media ? 'media-grid' : '');
    panel.append(box);
    if (!media) {
      values.forEach((value) => box.append(make('li', value)));
    } else {
      for (const file of values) {
        if (field === 'videos') await addVideo(box, file, project.title + ' breakdown');
        else {
          const img = await image(file, project.title + ' gallery still ' + (box.childElementCount + 1));
          if (!img) continue;
          const link = make('a');
          link.href = file;
          link.append(img);
          box.append(link);
        }
      }
    }
    if (!box.childElementCount)
      box.replaceWith(make('p', media ? 'No media published yet.' : 'Details pending.'));
  }
  for (const step of [-1, 1]) {
    const target = projects[(index + step + projects.length) % projects.length];
    const link = make('a');
    link.href = projectURL(target);
    link.append(make('small', step < 0 ? '← Previous project' : 'Next project →'), target.title);
    document.querySelector('#adjacent').append(link);
  }
}

export async function initProjects() {
  const grid = document.querySelector('#posters');
  const detail = document.querySelector('#detail');
  try {
    const projects = await readData('projects');
    // Stable sort keeps the original order within each release year.
    projects.sort((a, b) => b.year - a.year);
    if (grid) showGrid(projects, grid);
    else await showDetail(projects, detail);
  } catch {
    (grid || detail).textContent =
      'Unable to load projects. Open this site through a web server and refresh.';
  }
}
