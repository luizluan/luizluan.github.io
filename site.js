// The page is complete, and in English, without this file. It adds the live date field,
// the other languages and the mark on the current section.

const page = document.documentElement;

/* One value through the four layers ------------------------------------------------------ */

const layers = Object.fromEntries(
  [...document.querySelectorAll('[data-value]')].map((item) => [item.dataset.value, item]),
);

/** The next weekday at 14:30, on the clock of the visitor, as UTC text. */
function nextAppointment() {
  const date = new Date();
  do date.setDate(date.getDate() + 1);
  while (date.getDay() % 6 === 0);
  date.setHours(14, 30, 0, 0);
  return date.toISOString().replace('.000', '');
}

/** Writes the UTC text as each layer shows it. From the interface back to the database. */
function trace(value) {
  const time = value.slice(0, 16).replace('T', ' ');
  const texts = {
    json: value ? `"${value}"` : 'null',
    csharp: value ? `${time} +00:00` : 'null',
    sql: value ? time : 'NULL',
  };
  Object.entries(texts).forEach(([name, text], step) => {
    const item = layers[name];
    item.textContent = text;
    item.classList.remove('moved');
    void item.offsetWidth; // starts the animation again
    item.style.animationDelay = `${step * 140}ms`;
    item.classList.add('moved');
  });
}

async function startField() {
  const { byDevice, calendar, wheels } = await import('./luanui.js');
  const input = document.querySelector('lu-date-time-input');
  const value = nextAppointment();
  input.inputId = 'moment';
  input.value = value;
  input.locale = page.lang;
  input.picker = byDevice(wheels(), calendar());
  input.onValueChange = (change) => trace(change.value || '');
  document.getElementById('zone').textContent = Intl.DateTimeFormat()
    .resolvedOptions()
    .timeZone.replaceAll('_', ' ');
  trace(value);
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
  const texts = name === 'en' ? {} : await (await fetch(`languages/${name}.json`)).json();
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
