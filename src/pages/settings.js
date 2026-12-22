import { MAX_COOKIE, setCookie } from '@/lib/cookies.js';
import { esc, formPage, section } from '@/lib/html.js';
import {
  CATEGORIES,
  CHECKBOXES,
  COLOURS,
  DATE_FORMATS,
  DEFAULTS,
  WIDGETS,
} from '@/lib/settings.js';

import timezones from '@/data/timezones.json';

export function settingsPage(settings, message = '', headers) {
  const radio = (name, value, label) =>
    `<input type="radio" name="${name}" value="${value}"${settings[name] === value ? ' checked' : ''}> ${label} &#160;`;
  const checkbox = (name, label, value = '1', checked = settings[name] === '1') =>
    `<input type="checkbox" name="${name}" value="${value}"${checked ? ' checked' : ''}> ${label} &#160;`;
  const text = (name, max) =>
    `<input type="text" name="${name}" size="30" maxlength="${max}" class="field" value="${esc(settings[name])}">`;
  const select = (name, options) =>
    `<select name="${name}" class="field">\n${options
      .map(
        ([value, label]) =>
          `<option value="${value}"${settings[name] === value ? ' selected' : ''}>${label}</option>`,
      )
      .join('\n')}\n</select>`;
  const chosen = settings.categories.split(',');

  const order = settings.order.split(',');

  return formPage(
    'Settings',
    '/settings',
    message,
    `${section('Greeting', checkbox('greeting', 'Show greeting'), `Your name:<br>\n${text('name', 50)}`, `Special days, one per line, as day/month then the greeting:<br>\n<textarea name="events" rows="4" cols="44" class="field">${esc(settings.events)}</textarea>`)}
${section(
  'Clock',
  checkbox('time', 'Show clock'),
  radio('clock', '24', '24 hour') + '\n' + radio('clock', '12', '12 hour'),
  `Timezone:<br>\n${select('tz', [['', 'Automatic'], ...timezones.map((tz) => [tz, tz.replace(/_/g, ' ')])])}`,
)}
${section(
  'Date',
  checkbox('date', 'Show date') + '\n' + checkbox('week', 'Show week number'),
  `Format:<br>\n${select('dateformat', Object.entries(DATE_FORMATS))}`,
)}
${section(
  'Background',
  radio('bg', 'photo', 'Photos') + '\n' + radio('bg', 'colour', 'Solid colour'),
  `Photo categories (none ticked means all):<br>\n${CATEGORIES.map((c) =>
    checkbox('categories', c[0].toUpperCase() + c.slice(1), c, chosen.includes(c)),
  ).join('\n')}`,
  `Colour:<br>\n${select('colour', Object.entries(COLOURS))}`,
)}
${section('Quote and message', checkbox('quote', 'Show quote'), `Your own message (leave empty to hide):<br>\n${text('message', 200)}`)}
${section(
  'Search and quick links',
  checkbox('search', 'Show search'),
  `Quick links, one per line, like this: Wiby http://wiby.me/<br>\n<textarea name="links" rows="5" cols="44" class="field">${esc(settings.links)}</textarea>`,
)}
${section(
  'Weather',
  `City (leave empty to hide):<br>\n${text('city', 100)}`,
  radio('unit', 'c', 'Celsius') + '\n' + radio('unit', 'f', 'Fahrenheit'),
  checkbox('details', 'Show more details'),
)}
${section(
  'Order',
  Object.entries(WIDGETS)
    .map(([key, label]) => {
      const options = order.map(
        (_, n) => `<option value="${n}"${order[n] === key ? ' selected' : ''}>${n + 1}</option>`,
      );
      return `<select name="order_${key}" class="field">${options.join('')}</select> ${label}`;
    })
    .join('<br>\n'),
)}
${section('Notes and to-do', checkbox('notes', 'Show notes link') + '\n' + checkbox('todo', 'Show to-do link'))}`,
    headers,
  );
}

export async function saveSettings(form) {
  const settings = Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => [
      key,
      (form.get(key) ?? fallback).trim().replace(/\r\n?/g, '\n'),
    ]),
  );

  for (const key of CHECKBOXES) settings[key] = form.has(key) ? '1' : '0';
  settings.categories = CATEGORIES.filter((c) => form.getAll('categories').includes(c)).join(',');
  const position = (key) => Number(form.get(`order_${key}`));

  settings.order = Object.keys(WIDGETS)
    .sort((a, b) => position(a) - position(b))
    .join(',');

  const changed = Object.entries(settings).filter(([key, value]) => value !== DEFAULTS[key]);
  const value = encodeURIComponent(new URLSearchParams(changed).toString());
  return value.length > MAX_COOKIE
    ? settingsPage(settings, 'Not saved: too long. Try fewer quick links.')
    : settingsPage(settings, 'Saved.', setCookie('mue', value, '/'));
}
