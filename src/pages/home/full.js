import { getPhoto, getQuote, getWeather } from '@/services/content.js';
import { DOCTYPE, esc, html } from '@/lib/html.js';
import { getSettings } from '@/lib/settings.js';
import { getTime } from '@/lib/time.js';
import { inOrder, navLinks, parseLinks, search } from './widgets.js';

export async function fullPage(request) {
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
${navLinks(settings, '/')}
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
