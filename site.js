// The page is complete, and in English, without this file. It adds the live date field,
// the other languages and the mark on the current section.

const page = document.documentElement;

/* The live LuanUI field ----------------------------------------------------------------- */

/** The next weekday at 14:30, on the clock of the visitor, as UTC text. */
function nextAppointment() {
  const date = new Date();
  do date.setDate(date.getDate() + 1);
  while (date.getDay() % 6 === 0);
  date.setHours(14, 30, 0, 0);
  return date.toISOString().replace('.000', '');
}

/** The same moment as the clock of the visitor reads it, with the offset. */
function withOffset(value) {
  const date = new Date(value);
  const minutes = -date.getTimezoneOffset();
  const pair = (number) => String(Math.floor(number)).padStart(2, '0');
  const offset = `${minutes < 0 ? '-' : '+'}${pair(Math.abs(minutes) / 60)}:${pair(Math.abs(minutes) % 60)}`;
  return new Date(date.getTime() + minutes * 60000).toISOString().slice(0, 19) + offset;
}

async function startField() {
  const { byDevice, calendar, wheels } = await import('./luanui.js');
  const input = document.querySelector('lu-date-time-input');
  const output = document.querySelector('.received output');
  let moment = nextAppointment();
  const show = () => {
    output.textContent = moment || 'null';
  };

  input.inputId = 'demo';
  input.value = moment;
  input.locale = page.lang;
  input.picker = byDevice(wheels(), calendar());
  input.onValueChange = (change) => {
    moment = change.value || '';
    show();
  };

  // The visitor chooses how the value leaves.
  const choose = (zone) => {
    input.outputZone = zone;
    document.getElementById('zone-option').textContent = zone;
    if (moment) {
      const utc = new Date(moment).toISOString().replace('.000', '');
      moment = zone === 'UTC' ? utc : withOffset(utc);
    }
    show();
  };
  for (const option of document.querySelectorAll('[name="zone"]')) {
    option.addEventListener('change', () => choose(option.value));
  }
  choose(document.querySelector('[name="zone"]:checked').value);
}

/* Languages: English is the page itself, the others are files ---------------------------- */

const language = document.getElementById('language');
const places = [
  ['data-text', 'textContent'],
  ['data-label', 'ariaLabel'],
  ['data-alt', 'alt'],
].flatMap(([attribute, property]) =>
  [...document.querySelectorAll(`[${attribute}]`)].map((item) => ({
    item,
    property,
    key: item.getAttribute(attribute),
    english: item[property],
  })),
);
const englishTitle = document.title;

async function speak(name) {
  const texts =
    name === 'en'
      ? {}
      : await (await fetch(`languages/${name}.json`, { cache: 'no-cache' })).json();
  for (const { item, property, key, english } of places) item[property] = texts[key] ?? english;
  document.title = texts.title ?? englishTitle;
  page.lang = language.value = name;
  document.querySelector('lu-date-time-input').locale = name;
}

function remember(name) {
  try {
    if (name) localStorage.setItem('language', name);
    return localStorage.getItem('language');
  } catch {
    return null; // Storage is blocked: the choice lasts until the page is closed.
  }
}

language.hidden = false;
language.addEventListener('change', () => speak(remember(language.value) ?? language.value));
const saved = remember();
if (saved && saved !== 'en' && [...language.options].some((option) => option.value === saved))
  speak(saved);

/* Links inside the page, without a # in the address -------------------------------------- */

addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = document.querySelector(link.hash);
  event.preventDefault();
  target.scrollIntoView();
  // The keyboard and the screen reader continue from there.
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
});
addEventListener('load', () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
});

/* The section being read ----------------------------------------------------------------- */

const links = [...document.querySelectorAll('.top nav a')];
const watcher = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = links.find((item) => item.hash === `#${target.id}`);
      if (isIntersecting) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  },
  { rootMargin: '-45% 0px -55% 0px' },
);
for (const link of links) watcher.observe(document.querySelector(link.hash));

startField();
