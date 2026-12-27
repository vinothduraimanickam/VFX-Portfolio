// All media is served from this project. An optional file listing avoids
// requesting dozens of absent files while the portfolio is being populated.
const listings = new Map();
const onPages = location.hostname === 'vinothduraimanickam.github.io';
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
async function list(folder) {
  try {
    if (onPages) {
      const response = await fetch(
        'https://api.github.com/repos/vinothduraimanickam/VFX-Portfolio/git/trees/main?recursive=1',
        { credentials: 'omit', signal: AbortSignal.timeout(3500) },
      );
      if (!response.ok) return null;
      const data = await response.json();
      return data.truncated ? null : new Set(data.tree.map((item) => item.path));
    }
    if (local) {
      const response = await fetch(folder, { signal: AbortSignal.timeout(1800) });
      if (!response.ok) return null;
      const listing = new DOMParser().parseFromString(await response.text(), 'text/html');
      const links = [...listing.querySelectorAll('a[href]')];
      const files = links.map((a) => folder + decodeURIComponent(a.getAttribute('href').split('/').pop()));
      if (
        files.includes(folder + '.gitkeep') ||
        files.some((path) => /\.(jpg|pdf|webp|mp4|png)$/i.test(path))
      )
        return new Set(files);
    }
  } catch {
    /* Servers without listings use normal file checks below. */
  }
  return null;
}

export async function available(path) {
  if (!path || !path.startsWith('assets/') || path.includes('..')) return false;
  const folder = path.slice(0, path.lastIndexOf('/') + 1);
  const key = onPages ? 'repository' : folder;
  if (!listings.has(key)) listings.set(key, list(folder));
  const files = await listings.get(key);
  if (files) return files.has(path);
  try {
    const response = await fetch(path, { method: 'HEAD' });
    return response.ok && !response.headers.get('Content-Type')?.includes('text/html');
  } catch {
    return false;
  }
}

export async function image(path, alt, className = '') {
  if (!(await available(path))) return null;
  const element = new Image();
  element.alt = alt;
  element.decoding = 'async';
  element.className = className;
  return new Promise((resolve) => {
    element.onload = () => resolve(element);
    element.onerror = () => resolve(null);
    element.src = path;
  });
}

export async function addVideo(parent, path, label) {
  if (!(await available(path))) return false;
  const video = document.createElement('video');
  video.controls = true;
  video.preload = 'none';
  video.playsInline = true;
  video.setAttribute('aria-label', label);
  video.onerror = () => video.replaceWith('Video unavailable');
  video.src = path;
  parent.append(video);
  return true;
}

export async function readData(file) {
  const response = await fetch('data/' + file + '.json?v=credits21', { cache: 'no-cache' });
  if (!response.ok) throw new Error(file);
  return response.json();
}

export function make(tag, content = '', className = '') {
  const el = document.createElement(tag);
  el.textContent = content;
  el.className = className;
  return el;
}
