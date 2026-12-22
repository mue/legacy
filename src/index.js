import offlineQuotes from './quotes.json';
import timezones from './timezones.json';

const API = 'https://api.muetab.com/v2';
const CDN = 'https://cdn.muetab.com/img/fhd';
const OFFLINE_PHOTOGRAPHERS = [
  'Ryan Hutton',
  'Francesco De Tommaso',
  'Andy Vu',
  'Sergi Ferrete',
  'Pixabay',
];
// Keep in step with https://api.muetab.com/v2/images/categories
const CATEGORIES = ['architecture', 'landscapes', 'plants', 'animals'];
const COLOURS = {
  '000000': 'Black',
  '2f3542': 'Grey',
  '000080': 'Navy',
  '005050': 'Teal',
  '004000': 'Green',
  500050: 'Purple',
  600000: 'Red',
};
const DATE_FORMATS = {
  long: '22 December 2026, Tuesday',
  DMY: '22/12/2026',
  MDY: '12/22/2026',
  YMD: '2026/12/22',
};
const WIDGETS = {
  greeting: 'Greeting',
  time: 'Clock',
  links: 'Quick links',
  quote: 'Quote',
  date: 'Date',
  message: 'Message',
};
const DEFAULTS = {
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
const CHECKBOXES = [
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
// Browsers drop cookies over 4 KB.
const MAX_COOKIE = 3900;
const DOCTYPE =
  '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">';

const search = (button) => `<form action="http://www.bing.com/search" method="get">
<input type="text" name="q" size="20" class="field"> ${button}
</form>
`;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Escapes for HTML and keeps output pure ASCII, so browsers without UTF-8 cope. */
const esc = (text) =>
  String(text ?? '')
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[&<>"]|[^\x00-\x7f]/gu, (c) => `&#${c.codePointAt(0)};`);

/** Returns null on any failure, so callers can use offline content instead. */
async function api(path) {
  try {
    const res = await fetch(API + path, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function getPhoto({ bg, categories }) {
  if (bg === 'colour') return null;
  const data = await api(`/images/random?categories=${encodeURIComponent(categories)}`);
  if (data?.id) {
    const version = new URL(data.file).searchParams.get('v') ?? '0';
    return {
      url: (width) => `/bg/${data.id}-${version}-${width}.jpg`,
      credit: [data.photographer, data.location?.name].filter(Boolean).join(', '),
    };
  }
  const n = Math.floor(Math.random() * OFFLINE_PHOTOGRAPHERS.length);
  return { url: (width) => `/${n + 1}-${width}.jpg`, credit: OFFLINE_PHOTOGRAPHERS[n] };
}

const getQuote = async ({ quote }) =>
  quote === '1' ? ((await api('/quotes/random?language=en')) ?? pick(offlineQuotes)) : null;

async function getWeather({ city, unit, details }) {
  if (!city) return '';
  const data = await api(`/weather?city=${encodeURIComponent(city)}`);
  if (!data?.main) return esc(`${city}: weather unavailable`);
  const degrees = (kelvin) =>
    unit === 'f'
      ? `${Math.round((kelvin - 273.15) * 1.8 + 32)}\u00b0F`
      : `${Math.round(kelvin - 273.15)}\u00b0C`;
  const { temp, feels_like, temp_min, temp_max, humidity } = data.main;
  const lines = [`${data.name}: ${degrees(temp)}, ${data.weather[0].description}`];
  if (details === '1') {
    lines.push(
      `Feels like ${degrees(feels_like)}, low ${degrees(temp_min)}, high ${degrees(temp_max)}`,
      `Humidity ${humidity}%, wind ${Math.round(data.wind.speed)} m/s`,
    );
  }
  return lines.map(esc).join('<br>');
}

function getCookie(request, name) {
  const cookie = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(request.headers.get('cookie') ?? '');
  try {
    return decodeURIComponent(cookie?.[1] ?? '');
  } catch {
    return '';
  }
}

/** IE has no Max-Age support, so use Expires. */
const setCookie = (name, value, path) => ({
  'Set-Cookie': `${name}=${value}; expires=Fri, 31-Dec-2037 23:59:59 GMT; path=${path}`,
});

function getSettings(request) {
  const params = new URLSearchParams(getCookie(request, 'mue'));
  const settings = Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => [key, params.get(key) ?? fallback]),
  );
  if (!timezones.includes(settings.tz)) settings.tz = '';
  if (!COLOURS[settings.colour]) settings.colour = DEFAULTS.colour;
  return settings;
}

/** One link per line, "Name http://address". Anything else is dropped. */
const parseLinks = (text) =>
  text
    .split(/[\r\n]+/)
    .map((line) => /^\s*(.*?)\s*(https?:\/\/\S+)\s*$/i.exec(line))
    .filter(Boolean)
    .map(([, name, url]) => `<a href="${esc(url)}">${esc(name || url)}</a>`);

/** Keep the time of day greetings in step with public/mue.js, which takes over where it can run. */
function getTime(request, settings) {
  const now = new Date();
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: settings.tz || request.cf?.timezone || 'UTC',
      weekday: 'long',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const { year, month, day, hour, minute, weekday } = parts;
  const h = Number(hour);
  const event = settings.events
    .split('\n')
    .map((line) => /^\s*(\d+)\/(\d+)\s+(.+)$/.exec(line))
    .find((e) => e && Number(e[1]) === Number(day) && Number(e[2]) === Number(month));
  const local = Date.UTC(year, month - 1, day, hour, minute);

  let date = '';
  if (settings.date === '1') {
    const monthName = new Date(local).toLocaleDateString('en-GB', {
      month: 'long',
      timeZone: 'UTC',
    });
    date =
      {
        DMY: `${day}/${month}/${year}`,
        MDY: `${month}/${day}/${year}`,
        YMD: `${year}/${month}/${day}`,
      }[settings.dateformat] ?? `${Number(day)} ${monthName} ${year}, ${weekday}`;
    if (settings.week === '1') date += `<br>Week ${isoWeek(local)}`;
  }

  return {
    date,
    time:
      settings.clock === '12'
        ? `${h % 12 || 12}:${minute} ${h < 12 ? 'AM' : 'PM'}`
        : `${hour}:${minute}`,
    greeting:
      (event && esc(event[3])) ??
      (h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening'),
    isEvent: Boolean(event),
    // Minutes ahead of UTC, only sent when the user chose a timezone.
    offset: settings.tz ? Math.round((local - now.getTime()) / 60000) : null,
  };
}

/** The week belongs to the year that holds its Thursday. */
function isoWeek(time) {
  const thursday = new Date(time);
  thursday.setUTCDate(thursday.getUTCDate() + 3 - ((thursday.getUTCDay() + 6) % 7));
  return 1 + Math.floor((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 604800000);
}

function html(body, headers = {}) {
  return new Response(body, {
    headers: {
      // No charset here: some very old browsers fail to recognise the type with one.
      'Content-Type': 'text/html',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Expires: '0',
      ...headers,
    },
  });
}

const inOrder = ({ order }, widgets) =>
  order
    .split(',')
    .map((name) => widgets[name])
    .filter(Boolean);

const iconLink = (path, icon, label) =>
  `<a href="${path}"><img src="/icon-${icon}.gif" width="20" height="20" border="0" align="middle" alt="${label}" title="${label}" class="icon"></a>`;

const navLinks = ({ notes, todo }, path) =>
  [
    iconLink(path, 'refresh', 'Refresh'),
    notes === '1' && iconLink('/notes', 'notes', 'Notes'),
    todo === '1' && iconLink('/todo', 'todo', 'To-do'),
    iconLink('/settings', 'settings', 'Settings'),
  ]
    .filter(Boolean)
    .join(' &#160; ');

async function fullPage(request) {
  const settings = getSettings(request);
  const [photo, quote, weather] = await Promise.all([
    getPhoto(settings),
    getQuote(settings),
    getWeather(settings),
  ]);
  const { time, greeting, isEvent, date, offset } = getTime(request, settings);
  const links = parseLinks(settings.links);
  const widgets = inOrder(settings, {
    greeting:
      settings.greeting === '1' &&
      `<div class="greeting"><span id="greeting">${greeting}</span>${settings.name ? `, ${esc(settings.name)}` : ''}</div>`,
    time:
      settings.time === '1' &&
      `<div class="clock"><font size="7"><span id="clock">${time}</span></font></div>`,
    links: links.length && `<div class="links">${links.join(' &nbsp; ')}</div>`,
    quote:
      quote &&
      `<div class="quote">"${esc(quote.quote)}"</div>\n<div class="author">${esc(quote.author)}</div>`,
    date: date && `<div class="date">${date}</div>`,
    message: settings.message && `<div class="message">${esc(settings.message)}</div>`,
  });

  return html(`${DOCTYPE}
<html lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>New Tab</title>
<link rel="stylesheet" type="text/css" media="all" href="/style.css">
${
  photo
    ? `<style type="text/css" media="all">
@media screen and (min-width: 1px) {
  body { background: #000000 url(${photo.url(1920)}) no-repeat center center; background-size: cover; }
}
</style>
`
    : ''
}<script type="text/javascript">
<!--
var bg = "${photo ? photo.url(1024) : ''}", h12 = ${settings.clock === '12' ? 1 : 0}, tz = ${offset}, special = ${isEvent ? 1 : 0};
//-->
</script>
</head>
<body${photo ? ` background="${photo.url(1024)}"` : ''} bgcolor="#${settings.colour}"${photo ? '' : ` style="background-color: #${settings.colour}"`} text="#ffffff" link="#ffffff" vlink="#ffffff" alink="#ffffff">
<script type="text/javascript" src="/mue.js"></script>
<div id="page">
<table width="100%" height="100%" border="0" cellspacing="0" cellpadding="10">
<tr>
<td align="left" valign="top" height="24">
${settings.search === '1' ? search('<input type="image" src="/icon-search.gif" alt="Search" align="middle" class="icon">') : '&#160;\n'}</td>
<td align="right" valign="top" height="24" class="small">
${navLinks(settings, '/')} &nbsp; <a href="/lite" class="toggle">Lite</a>
</td>
</tr>
<tr>
<td id="center" colspan="2" align="center" valign="middle">
${widgets.join('\n')}
</td>
</tr>
<tr>
<td align="left" valign="bottom" height="20" class="small">${photo ? `Photo by ${esc(photo.credit)}` : '&#160;'}</td>
<td align="right" valign="bottom" height="20" class="small">${weather}&nbsp;</td>
</tr>
</table>
</div>
<script type="text/javascript">
<!--
if (window.tick) { tick(); scale(); window.onresize = scale; }
//-->
</script>
</body>
</html>
`);
}

/** For browsers without CSS. They cannot scale a background, so it is cropped to 640x480. */
async function litePage(request) {
  const settings = getSettings(request);
  const [photo, quote, weather] = await Promise.all([
    getPhoto(settings),
    getQuote(settings),
    getWeather(settings),
  ]);
  const { time, greeting, date } = getTime(request, settings);
  const links = parseLinks(settings.links);
  const widgets = inOrder(settings, {
    greeting:
      settings.greeting === '1' &&
      `<font size="5"><b>${greeting}${settings.name ? `, ${esc(settings.name)}` : ''}</b></font>`,
    time: settings.time === '1' && `<font size="7"><b>${time}</b></font>`,
    links: links.length && links.join(' &#160; '),
    quote: quote && `<b>"${esc(quote.quote)}"</b><br>\n${esc(quote.author)}`,
    date,
    message: settings.message && `<b>${esc(settings.message)}</b>`,
  });

  return html(`<html>
<head><title>New Tab</title></head>
<body${photo ? ` background="${photo.url(640)}"` : ''} bgcolor="#${settings.colour}" text="#ffffff" link="#ffffff" vlink="#ffffff" alink="#ffffff">
<table width="100%" height="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="left" valign="top">
${settings.search === '1' ? search('<input type="submit" value="Search">') : '&#160;\n'}</td>
<td align="right" valign="top">
${navLinks(settings, '/lite')} &#160; <a href="/">Full</a>
</td>
</tr>
<tr>
<td colspan="2" align="center" valign="middle">
<center>
${widgets.join('<br><br>\n')}
</center>
</td>
</tr>
<tr>
<td align="left" valign="bottom"><font size="2">${photo ? `Photo by ${esc(photo.credit)}` : '&#160;'}</font></td>
<td align="right" valign="bottom"><font size="2">${weather}&#160;</font></td>
</tr>
</table>
</body>
</html>
`);
}

const section = (title, ...rows) => `<tr><td bgcolor="#2f3542" class="panel">
<font size="4"><b>${title}</b></font><br><br>
${rows.join('<br><br>\n')}
</td></tr>
`;

/** Colours are repeated as HTML attributes for browsers without CSS. */
const formPage = (title, path, message, sections, headers) =>
  html(
    `${DOCTYPE}
<html lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>Mue ${title.toLowerCase()}</title>
<link rel="stylesheet" type="text/css" media="all" href="/style.css">
</head>
<body bgcolor="#14171c" text="#ffffff" link="#ffffff" vlink="#ffffff" alink="#ffffff" class="settings">
<form action="${path}" method="post">
<center>
<table width="580" border="0" cellspacing="10" cellpadding="14">
<tr><td>
<font size="6"><b>${title}</b></font><br><br>
<a href="/">Full page</a> &#160; <a href="/lite">Lite page</a>${message ? `<br><br>\n<b>${message}</b>` : ''}
</td></tr>
${sections}
<tr><td><input type="submit" value="Save" class="button"></td></tr>
</table>
</center>
</form>
</body>
</html>
`,
    headers,
  );

function settingsPage(settings, message = '', headers) {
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

async function saveSettings(form) {
  const settings = Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => [
      key,
      (form.get(key) ?? fallback).trim().replace(/\r\n?/g, '\n'),
    ]),
  );
  // Browsers leave unticked boxes out of the form.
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

const notesPage = (notes, message, headers) =>
  formPage(
    'Notes',
    '/notes',
    message,
    section(
      'Your notes',
      `<textarea name="notes" rows="14" cols="54" class="field">${esc(notes)}</textarea>`,
    ),
    headers,
  );

function saveNotes(form) {
  const notes = (form.get('notes') ?? '').trim().replace(/\r\n?/g, '\n');
  const value = encodeURIComponent(notes);
  return value.length > MAX_COOKIE
    ? notesPage(notes, 'Not saved: too long. Try shortening your notes.')
    : notesPage(notes, 'Saved.', setCookie('muenotes', value, '/notes'));
}

/** Stored one task per line, starting with 1 if done or 0 if not. */
const parseTodo = (text) =>
  text
    .split('\n')
    .filter(Boolean)
    .map((line) => ({ done: line[0] === '1', task: line.slice(1) }));

function todoPage(items, message, headers) {
  const rows = items.map(
    ({ done, task }, n) =>
      `<input type="hidden" name="task" value="${esc(task)}"><input type="checkbox" name="done" value="${n}"${done ? ' checked' : ''}> ${done ? `<strike>${esc(task)}</strike>` : esc(task)} &#160; <font size="2">(<input type="checkbox" name="remove" value="${n}"> remove)</font>`,
  );
  return formPage(
    'To-do',
    '/todo',
    message,
    section(
      'Your tasks',
      ...rows,
      'Add a task:<br>\n<input type="text" name="task" size="40" maxlength="200" class="field">',
    ),
    headers,
  );
}

function saveTodo(form) {
  // The last task is the "add a task" box.
  const items = form
    .getAll('task')
    .map((task, n) => ({ task: task.trim(), done: form.getAll('done').includes(String(n)), n }))
    .filter(({ task, n }) => task && !form.getAll('remove').includes(String(n)));
  const value = encodeURIComponent(
    items.map(({ done, task }) => (done ? '1' : '0') + task).join('\n'),
  );
  return value.length > MAX_COOKIE
    ? todoPage(items, 'Not saved: too long. Try removing some tasks.')
    : todoPage(items, 'Saved.', setCookie('muetodo', value, '/todo'));
}

/** Mue's CDN only has WebP and AVIF, so convert to a darkened JPEG. */
async function background(request, env, ctx, [, id, version, width]) {
  const cached = await caches.default.match(request);
  if (cached) return cached;
  try {
    const source = await fetch(`${CDN}/${id}.webp?v=${version}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!source.ok) throw new Error(`CDN returned ${source.status}`);
    const result = await env.IMAGES.input(source.body)
      .transform({
        width: Number(width),
        ...(width === '640' && { height: 480, fit: 'cover' }),
        brightness: 0.65,
      })
      .output({ format: 'image/jpeg', quality: 70 });
    const response = new Response(result.response().body, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=2592000' },
    });
    ctx.waitUntil(caches.default.put(request, response.clone()));
    return response;
  } catch (error) {
    console.error('Background failed:', error);
    return env.ASSETS.fetch(new URL(`/3-${width}.jpg`, request.url));
  }
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const save = { '/settings': saveSettings, '/notes': saveNotes, '/todo': saveTodo }[pathname];
    if (save && request.method === 'POST') {
      // Old browsers send no Origin. If there is one, stop other sites overwriting cookies.
      const origin = request.headers.get('origin');
      if (origin && origin !== 'null' && new URL(origin).host !== new URL(request.url).host) {
        return new Response('Forbidden', { status: 403 });
      }
      return save(new URLSearchParams(await request.text()));
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }
    if (pathname === '/') return fullPage(request);
    if (pathname === '/lite') return litePage(request);
    if (pathname === '/settings') return settingsPage(getSettings(request));
    if (pathname === '/notes') return notesPage(getCookie(request, 'muenotes'));
    if (pathname === '/todo') return todoPage(parseTodo(getCookie(request, 'muetodo')));
    const bg = /^\/bg\/([0-9a-f]{32})-(\d+)-(640|1024|1920)\.jpg$/.exec(pathname);
    if (bg) return background(request, env, ctx, bg);
    return new Response('Not found', { status: 404 });
  },
};
