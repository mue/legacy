import { MAX_COOKIE, setCookie } from '@/lib/cookies.js';
import { esc, formPage, section } from '@/lib/html.js';

export const notesPage = (notes, message, headers) =>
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

export function saveNotes(form) {
  const notes = (form.get('notes') ?? '').trim().replace(/\r\n?/g, '\n');
  const value = encodeURIComponent(notes);
  return value.length > MAX_COOKIE
    ? notesPage(notes, 'Not saved: too long. Try shortening your notes.')
    : notesPage(notes, 'Saved.', setCookie('muenotes', value, '/notes'));
}
