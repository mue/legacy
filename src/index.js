import { background } from './services/background.js';
import { getCookie } from './lib/cookies.js';
import { fullPage } from './pages/home/full.js';
import { litePage } from './pages/home/lite.js';
import { notesPage, saveNotes } from './pages/notes.js';
import { saveSettings, settingsPage } from './pages/settings.js';
import { parseTodo, saveTodo, todoPage } from './pages/todo.js';
import { getSettings } from './lib/settings.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const save = { '/settings': saveSettings, '/notes': saveNotes, '/todo': saveTodo }[pathname];

    if (save && request.method === 'POST') {
      const origin = request.headers.get('origin');
      if (origin && origin !== 'null' && new URL(origin).host !== new URL(request.url).host) {
        return new Response('Forbidden', { status: 403 });
      }

      return save(new URLSearchParams(await request.text()));
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }

    switch (pathname) {
      case '/':
        return fullPage(request);
      case '/lite':
        return litePage(request);
      case '/settings':
        return settingsPage(getSettings(request));
      case '/notes':
        return notesPage(getCookie(request, 'muenotes'));
      case '/todo':
        return todoPage(parseTodo(getCookie(request, 'muetodo')));
      default: {
        const bg = /^\/bg\/([0-9a-f]{32})-(\d+)-(640|1024|1920)\.jpg$/.exec(pathname);
        return bg ? background(request, env, ctx, bg) : new Response('Not found', { status: 404 });
      }
    }
  },
};
