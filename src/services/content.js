import { esc } from '@/lib/html.js';
import offlineQuotes from '@/data/quotes.json';

const API = 'https://api.muetab.com/v2';
const OFFLINE_PHOTOGRAPHERS = [
  'Ryan Hutton',
  'Francesco De Tommaso',
  'Andy Vu',
  'Sergi Ferrete',
  'Pixabay',
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

async function api(path) {
  try {
    const res = await fetch(API + path, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function getPhoto({ bg, categories }) {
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

export const getQuote = async ({ quote }) => {
  return quote === '1' ? ((await api('/quotes/random?language=en')) ?? pick(offlineQuotes)) : null;
};

export async function getWeather({ city, unit, details }) {
  if (!city) return '';
  const data = await api(`/weather?city=${encodeURIComponent(city)}`);

  if (!data?.main) return esc(`${city}: weather unavailable`);
  const degrees = (kelvin) => {
    return unit === 'f'
      ? `${Math.round((kelvin - 273.15) * 1.8 + 32)}\u00b0F`
      : `${Math.round(kelvin - 273.15)}\u00b0C`;
  };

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
