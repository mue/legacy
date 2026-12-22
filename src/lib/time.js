import { esc } from './html.js';

export function getTime(request, settings) {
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

    if (settings.week === '1') {
      date += `<br>Week ${isoWeek(local)}`;
    }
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

function isoWeek(time) {
  const thursday = new Date(time);
  thursday.setUTCDate(thursday.getUTCDate() + 3 - ((thursday.getUTCDay() + 6) % 7));

  return 1 + Math.floor((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 604800000);
}
