export const DOCTYPE =
  '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">';

export const esc = (text) => {
  return (
    String(text ?? '')
      .trim()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2026/g, '...')
      // oxlint-disable-next-line no-control-regex -- matches everything outside ASCII
      .replace(/[&<>"]|[^\x00-\x7f]/gu, (c) => `&#${c.codePointAt(0)};`)
  );
};

export function html(body, headers = {}) {
  return new Response(body, {
    headers: {
      'Content-Type': 'text/html',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Expires: '0',
      ...headers,
    },
  });
}

export const section = (title, ...rows) => {
  return `<tr><td bgcolor="#2f3542" class="panel">
<font size="4"><b>${title}</b></font><br><br>
${rows.join('<br><br>\n')}
</td></tr>
`;
};

export const formPage = (title, path, message, sections, headers) => {
  return html(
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
};
