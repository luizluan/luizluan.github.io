// The real LuanUI input, with today at 14:30 to start with. `luanui.js` is built from its repository.
import { byDevice, calendar, clearButton, wheels } from './luanui.js';

const input = document.querySelector('lu-date-time-input');
const output = document.querySelector('output');
const texts = () => window.deskTexts;
const start = new Date();
start.setHours(14, 30, 0, 0);
let value = start.toISOString().replace('.000', '');

const show = () => {
  output.textContent = value || texts().empty;
};

input.inputId = 'moment';
input.value = value;
input.picker = byDevice(wheels(), calendar());
input.addons = [clearButton()];
input.onValueChange = (change) => {
  value = change.value;
  show();
};

const speak = () => {
  input.locale = document.documentElement.lang;
  show();
};
addEventListener('language', speak);
speak();
