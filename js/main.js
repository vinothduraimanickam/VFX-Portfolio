import { initProjects } from './projects.js?v=credits21';
import { animateHome, reveal, onView } from './animations.js';
import { initGallery } from './gallery.js';
import { available, readData, make } from './media.js?v=credits21';

// Add public values here. Use full https:// links for social profiles.
const contact = {
  email: 'vinothduraimanickam@gmail.com',
  phone: '+918925673730',
  location: '',
  instagram: 'https://www.instagram.com/vinoth.vfx/',
  linkedin: 'https://www.linkedin.com/in/vinothduraimanickam/',
};
const reelPath = 'assets/showreel/showreel.mp4';
const resumePath = 'assets/resume/resume.pdf';

function initNavigation() {
  const bar = document.querySelector('header');
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#navigation');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  function expand(open) {
    bar.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => expand(!bar.classList.contains('expanded'));
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.classList.contains('expanded')) {
      expand(false);
      menu.focus();
    }
  });
  bar.addEventListener('focusout', (e) => {
    if (!bar.contains(e.relatedTarget)) expand(false);
  });
  const desktop = matchMedia('(min-width:1024px)');
  desktop.onchange = () => expand(false);
  let pending = false;
  function scrollState() {
    pending = false;
    bar.classList.toggle('scrolled', scrollY > 15);
    if (!sections.length) return;
    const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
    const active = sections
      .filter((section) => section.getBoundingClientRect().top <= bar.offsetHeight + innerHeight * 0.16)
      .pop();
    let id = bottom ? 'contact' : active?.id || 'home';
    // The final short sections can share a viewport.
    const hash = location.hash.slice(1);
    if (
      bottom &&
      ['contact', 'resume', 'about'].includes(hash) &&
      document.getElementById(hash).getBoundingClientRect().top >= 0
    )
      id = hash;
    for (const a of links) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  }
  for (const event of ['scroll', 'resize', 'hashchange'])
    addEventListener(
      event,
      () => {
        if (!pending) requestAnimationFrame(scrollState);
        pending = true;
      },
      { passive: true },
    );
  scrollState();
}

function initContact() {
  const icons = {
    instagram:
      'M7 3H17Q21 3 21 7V17Q21 21 17 21H7Q3 21 3 17V7Q3 3 7 3ZM8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M17 7h.1',
    linkedin: 'M3 3H21V21H3ZM7 10V17M7 7h.1M11 10V17M11 13c0-4 6-5 6 0v4',
    email: 'M2 5H22V19H2ZM2 5l10 8L22 5',
    phone: 'M4 3h4l2 5-3 2q3 6 7 7l2-3 5 2v4Q5 23 3 4Z',
    location: 'M12 22S4 14 4 10a8 8 0 1 1 16 0Q20 14 12 22ZM9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  };
  const holder = document.querySelector('#contacts');
  for (const key of Object.keys(icons)) {
    const value = contact[key].trim();
    if (!value) continue;
    const social = key === 'instagram' || key === 'linkedin';
    if (social && !/^https:\/\//i.test(value)) continue;
    const label = key === 'linkedin' ? 'LinkedIn' : key[0].toUpperCase() + key.slice(1);
    const node = make(key === 'location' ? 'div' : 'a');
    if (key !== 'location')
      node.href =
        key === 'email' ? 'mailto:' + value : key === 'phone' ? 'tel:' + value.replace(/[^\d+]/g, '') : value;
    node.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[key]}"/></svg>`;
    node.setAttribute('aria-label', social ? label : label + ' ' + value);
    if (social) {
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
    }
    if (social || key === 'email')
      document.querySelectorAll('.socials').forEach((row) => row.append(node.cloneNode(true)));
    const text = make('span');
    if (social) {
      node.className = 'btn network';
      text.textContent = label + ' ↗';
    } else {
      text.append(make('small', label), value);
    }
    node.append(text);
    holder?.append(node);
  }
  if (holder?.childElementCount) document.querySelector('#no-contact').hidden = true;
}

async function initReel() {
  const player = document.querySelector('.player');
  const video = player.querySelector('video');
  const play = document.querySelector('#play');
  const status = player.querySelector('.status');
  const cover = player.querySelector('img');
  cover.onerror = () => (cover.hidden = true);
  if (cover.complete && !cover.naturalWidth) cover.hidden = true;
  if (!(await available(reelPath))) return;
  status.hidden = false;
  status.textContent = 'Play showreel';
  play.hidden = false;
  function start() {
    if (!video.hasAttribute('src')) video.src = reelPath;
    video.hidden = false;
    play.hidden = status.hidden = cover.hidden = true;
    player.classList.add('playing');
    video.play().catch(() => {
      if (!video.error) video.focus({ preventScroll: true });
    });
  }
  video.onerror = () => {
    player.classList.remove('playing');
    video.hidden = play.hidden = true;
    status.hidden = cover.hidden = false;
    status.textContent = 'Video unavailable';
    document.querySelector('#watch').onclick = null;
  };
  play.onclick = start;
  document.querySelector('#watch').onclick = start;
  video.onplay = () => {
    play.hidden = cover.hidden = status.hidden = true;
  };
}
async function initResume() {
  try {
    if (!(await fetch(resumePath, { method: 'HEAD' })).ok) return;
  } catch { return; }
  document.querySelectorAll('.download,#open-pdf').forEach((a) => {
    a.href = resumePath;
    a.hidden = false;
    if (a.classList.contains('download')) a.download = 'Vinoth-Duraimanickam-Resume.pdf';
  });
  const preview = document.querySelector('#preview');
  onView(
    preview,
    () => {
      const pdf = make('object', 'Use Open Resume to view the PDF on this device.');
      pdf.type = 'application/pdf';
      pdf.data = resumePath + '#view=FitH';
      pdf.setAttribute('aria-label', 'Resume PDF preview');
      preview.replaceChildren(pdf);
    },
    '300px',
  );
}

async function fillSection(selector, file, render) {
  const target = document.querySelector(selector);
  try {
    const data = await readData(file);
    target.append(...data.map(render));
    reveal(target.children);
  } catch {
    target.textContent = 'Section temporarily unavailable.';
  }
}
function skill(item) {
  const card = make('article', '', 'skill');
  const logo = new Image();
  logo.loading = 'lazy';
  logo.alt = '';
  logo.onerror = () => logo.remove();
  logo.src = 'assets/icons/' + item.icon + '.svg';
  card.append(logo, make('h3', item.name), make('p', item.description));
  return card;
}
function job(item) {
  const li = make('li', '', item.period.includes('Present') ? 'current' : '');
  li.append(make('i', '', 'node'), make('small', item.period), make('h3', item.role));
  onView(li, () => li.classList.add('reached'));
  if (item.company) li.append(make('p', item.company));
  return li;
}
document.querySelector('.year').textContent = new Date().getFullYear();
initContact();
initNavigation();
const credits = initProjects();
if (document.querySelector('.hero')) {
  animateHome();
  reveal(document.querySelectorAll('section h2,.reel-row,.bio,.resume-box'));
  initReel();
  initResume();
  Promise.all([
    credits,
    initGallery(),
    fillSection('#tools', 'skills', skill),
    fillSection('.timeline', 'experience', job),
  ]).then(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  });
}
