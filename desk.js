// The texts, the windows and the clock. The page is in English, and complete, without this file.
const texts = {
  en: {
    title: 'Luiz Luan, senior full stack developer',
    role: 'Senior full stack developer',
    lead: 'I build web systems from the database to the screen, with C#, .NET, SQL Server, Angular and Azure.',
    path: 'I graduated in Computer Science {graduated} years ago and have worked in the field for {working}.',
    luanui:
      'My open source library of interface components. Each one is written once and works in React, Vue, Svelte, Angular and Web Components.',
    try: 'Try the date and time input',
    delivered: 'What the application receives, in UTC:',
    empty: 'nothing yet',
    components: 'See the components',
    code: 'See the code',
    pool: 'A side project: an old freeware pool game for Windows, rewritten in C++20 to run in the browser too. The prototype is playable with your own copy of the game.',
    play: 'Play in the browser',
    shot: 'Red pool table with the balls racked and the cue aiming at the white ball',
    social: 'Find me',
    windows: 'Windows',
    language: 'Language',
    minimize: 'Minimize',
  },
  'pt-BR': {
    title: 'Luiz Luan, desenvolvedor full stack sênior',
    role: 'Desenvolvedor full stack sênior',
    lead: 'Desenvolvo sistemas web do banco de dados à tela, com C#, .NET, SQL Server, Angular e Azure.',
    path: 'Formado em Ciência da Computação há {graduated} anos, trabalho na área há {working}.',
    luanui:
      'Minha biblioteca de componentes de interface, de código aberto. Cada um é escrito uma vez e funciona em React, Vue, Svelte, Angular e Web Components.',
    try: 'Experimente o campo de data e hora',
    delivered: 'O que a aplicação recebe, em UTC:',
    empty: 'nada ainda',
    components: 'Ver os componentes',
    code: 'Ver o código',
    pool: 'Um projeto paralelo: um antigo jogo de sinuca gratuito para Windows, reescrito em C++20 para rodar também no navegador. Já dá para jogar o protótipo com a sua cópia do jogo.',
    play: 'Jogar no navegador',
    shot: 'Mesa de sinuca vermelha, com as bolas arrumadas e o taco mirando a bola branca',
    social: 'Minhas redes',
    windows: 'Janelas',
    language: 'Idioma',
    minimize: 'Minimizar',
  },
  es: {
    title: 'Luiz Luan, desarrollador full stack sénior',
    role: 'Desarrollador full stack sénior',
    lead: 'Desarrollo sistemas web de la base de datos a la pantalla, con C#, .NET, SQL Server, Angular y Azure.',
    path: 'Me gradué en Ciencias de la Computación hace {graduated} años y trabajo en el área desde hace {working}.',
    luanui:
      'Mi biblioteca de componentes de interfaz, de código abierto. Cada uno se escribe una vez y funciona en React, Vue, Svelte, Angular y Web Components.',
    try: 'Prueba el campo de fecha y hora',
    delivered: 'Lo que recibe la aplicación, en UTC:',
    empty: 'nada todavía',
    components: 'Ver los componentes',
    code: 'Ver el código',
    pool: 'Un proyecto paralelo: un antiguo juego de billar gratuito para Windows, reescrito en C++20 para que funcione también en el navegador. El prototipo ya se puede jugar con tu propia copia del juego.',
    play: 'Jugar en el navegador',
    shot: 'Mesa de billar roja, con las bolas ordenadas y el taco apuntando a la bola blanca',
    social: 'Mis redes',
    windows: 'Ventanas',
    language: 'Idioma',
    minimize: 'Minimizar',
  },
};

// Language: the last choice, or the one of the browser, or English.
const page = document.documentElement;
const language = document.getElementById('language');
const clock = document.getElementById('clock');

function preferred() {
  try {
    const saved = localStorage.getItem('language');
    if (saved in texts) return saved;
  } catch {
    // Storage may be blocked. The language of the browser is used.
  }
  for (const wanted of navigator.languages) {
    const found = Object.keys(texts).find((name) => name.slice(0, 2) === wanted.slice(0, 2));
    if (found) return found;
  }
  return 'en';
}

function tick() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = now.toLocaleString(page.lang, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Whole years since a month, with January as 0. */
function yearsSince(year, month) {
  const now = new Date();
  return now.getFullYear() - year - (now.getMonth() < month ? 1 : 0);
}

function speak(name) {
  const text = { ...texts[name] };
  text.path = text.path
    .replace('{graduated}', yearsSince(2013, 11))
    .replace('{working}', yearsSince(2016, 3));
  page.lang = language.value = name;
  document.title = text.title;
  for (const item of document.querySelectorAll('[data-text]'))
    item.textContent = text[item.dataset.text];
  for (const item of document.querySelectorAll('[data-label]'))
    item.ariaLabel = text[item.dataset.label];
  for (const item of document.querySelectorAll('[data-alt]')) item.alt = text[item.dataset.alt];
  for (const item of document.querySelectorAll('.minimize')) item.ariaLabel = text.minimize;
  tick();
  window.deskTexts = text;
  dispatchEvent(new Event('language'));
}

language.addEventListener('change', () => {
  speak(language.value);
  try {
    localStorage.setItem('language', language.value);
  } catch {
    // The choice lasts until the page is closed.
  }
});

// Windows: on a large screen they can be moved and minimized. Elsewhere they are a normal page.
const desk = document.getElementById('desk');
const windows = [...document.querySelectorAll('.window')];
const buttons = [...document.querySelectorAll('.tasks nav button')];
const isDesk = matchMedia('(min-width: 76rem) and (min-height: 40rem)');
let order = ['pool-up', 'luanui'];

function arrange() {
  for (const item of windows) {
    item.style.zIndex = order.indexOf(item.id) + 1;
    item.toggleAttribute('data-front', order.at(-1) === item.id && !item.hidden);
  }
  for (const button of buttons) {
    button.ariaPressed = isDesk.matches
      ? String(!document.getElementById(button.value).hidden)
      : null;
  }
}

function raise(id) {
  order = [...order.filter((other) => other !== id), id];
  arrange();
}

/** Moves a window from its place on the page, and keeps the whole of it on the desk. */
function place(item, left, top) {
  const limit = (value, room) => Math.max(0, Math.min(value, room));
  const x = limit(left, desk.clientWidth - item.offsetWidth) - item.offsetLeft;
  const y = limit(top, desk.scrollHeight - item.offsetHeight) - item.offsetTop;
  item.style.left = `${(parseFloat(item.style.left) || 0) + x}px`;
  item.style.top = `${(parseFloat(item.style.top) || 0) + y}px`;
}

function fit() {
  for (const item of windows) {
    item.style.left = item.style.top = '';
    if (!isDesk.matches) item.hidden = false;
  }
  arrange();
}

for (const item of windows) {
  const bar = item.querySelector('.bar');
  item.addEventListener('pointerdown', () => raise(item.id));
  item.addEventListener('focusin', () => raise(item.id));
  item.querySelector('.minimize').addEventListener('click', () => {
    item.hidden = true;
    order = [item.id, ...order.filter((other) => other !== item.id)];
    arrange();
    buttons.find((button) => button.value === item.id).focus();
  });
  bar.addEventListener('pointerdown', (event) => {
    if (!isDesk.matches || event.button || event.target.closest('button')) return;
    const x = event.clientX - item.offsetLeft;
    const y = event.clientY - item.offsetTop;
    const move = (next) => place(item, next.clientX - x, next.clientY - y);
    bar.setPointerCapture(event.pointerId);
    bar.addEventListener('pointermove', move);
    bar.addEventListener('lostpointercapture', () => bar.removeEventListener('pointermove', move), {
      once: true,
    });
  });
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const item = document.getElementById(button.value);
    if (!isDesk.matches) return item.scrollIntoView();
    if (!item.hidden && order.at(-1) === item.id) return item.querySelector('.minimize').click();
    item.hidden = false;
    raise(item.id);
    item.focus();
  });
}

speak(preferred());
fit();
addEventListener('resize', fit);
setInterval(tick, 5000);
