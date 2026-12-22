// Browsers drop cookies over 4 KB.
export const MAX_COOKIE = 3900;

export function getCookie(request, name) {
  const cookie = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(request.headers.get('cookie') ?? '');

  try {
    return decodeURIComponent(cookie?.[1] ?? '');
  } catch {
    return '';
  }
}

export const setCookie = (name, value, path) => ({
  'Set-Cookie': `${name}=${value}; expires=Fri, 31-Dec-2037 23:59:59 GMT; path=${path}`,
});
