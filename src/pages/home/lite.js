import { getPhoto, getQuote, getWeather } from '@/services/content.js';
import { esc, html } from '@/lib/html.js';
import { getSettings } from '@/lib/settings.js';
import { getTime } from '@/lib/time.js';
import { inOrder, navLinks, parseLinks, search } from './widgets.js';

export async function litePage(request) {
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
