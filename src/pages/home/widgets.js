import { esc } from '@/lib/html.js';

export const search = (button) => `<form action="http://www.bing.com/search" method="get">
<input type="text" name="q" size="20" class="field"> ${button}
</form>
`;

export const parseLinks = (text) => {
  return text
    .split(/[\r\n]+/)
    .map((line) => /^\s*(.*?)\s*(https?:\/\/\S+)\s*$/i.exec(line))
    .filter(Boolean)
    .map(([, name, url]) => `<a href="${esc(url)}">${esc(name || url)}</a>`);
};

export const inOrder = ({ order }, widgets) => {
  return order
    .split(',')
    .map((name) => widgets[name])
    .filter(Boolean);
};

const iconLink = (path, icon, label) => {
  return `<a href="${path}"><img src="/icon-${icon}.gif" width="20" height="20" border="0" align="middle" alt="${label}" title="${label}" class="icon"></a>`;
};

export const navLinks = ({ notes, todo }, path) => {
  return [
    iconLink(path, 'refresh', 'Refresh'),
    notes === '1' && iconLink('/notes', 'notes', 'Notes'),
    todo === '1' && iconLink('/todo', 'todo', 'To-do'),
    iconLink('/settings', 'settings', 'Settings'),
  ]
    .filter(Boolean)
    .join(' &#160; ');
};
