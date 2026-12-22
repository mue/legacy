import { getCookie } from './cookies.js';
import timezones from '@/data/timezones.json';

export const CATEGORIES = ['architecture', 'landscapes', 'plants', 'animals'];
export const COLOURS = {
  '000000': 'Black',
  '2f3542': 'Grey',
  '000080': 'Navy',
  '005050': 'Teal',
  '004000': 'Green',
  500050: 'Purple',
  600000: 'Red',
};

export const DATE_FORMATS = {
  long: '22 December 2026, Tuesday',
  DMY: '22/12/2026',
  MDY: '12/22/2026',
  YMD: '2026/12/22',
};

export const WIDGETS = {
  greeting: 'Greeting',
  time: 'Clock',
  links: 'Quick links',
  quote: 'Quote',
  date: 'Date',
  message: 'Message',
};

export const DEFAULTS = {
  order: Object.keys(WIDGETS).join(','),
  events: '25/12 Merry Christmas\n1/1 Happy New Year\n31/10 Happy Halloween',
  notes: '1',
  todo: '1',
  details: '0',
  search: '1',
  greeting: '1',
  name: '',
  time: '1',
  clock: '24',
  tz: '',
  date: '0',
  dateformat: 'long',
  week: '0',
  quote: '1',
  message: '',
  links: '',
  city: '',
  unit: 'c',
  bg: 'photo',
  colour: '000000',
  categories: '',
};

export const CHECKBOXES = [
  'search',
  'greeting',
  'time',
  'date',
  'week',
  'quote',
  'notes',
  'todo',
  'details',
];

export function getSettings(request) {
  const params = new URLSearchParams(getCookie(request, 'mue'));
  const settings = Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => [key, params.get(key) ?? fallback]),
  );

  if (!timezones.includes(settings.tz)) settings.tz = '';
  if (!COLOURS[settings.colour]) settings.colour = DEFAULTS.colour;

  return settings;
}
