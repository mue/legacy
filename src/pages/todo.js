import { MAX_COOKIE, setCookie } from '@/lib/cookies.js';
import { esc, formPage, section } from '@/lib/html.js';

export const parseTodo = (text) => {
  return text
    .split('\n')
    .filter(Boolean)
    .map((line) => ({ done: line[0] === '1', task: line.slice(1) }));
};

export function todoPage(items, message, headers) {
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

export function saveTodo(form) {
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
