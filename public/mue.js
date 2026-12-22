// Must parse in IE4: no try/catch, no ===, no getElementById without a fallback.
// The server already printed a time and greeting; this keeps them ticking.

// IE4-8 cannot scale a CSS background, so stretch an image behind the page.
if (bg && document.all && !window.addEventListener) {
  document.write('<img id="bg" src="' + bg + '" alt="">');
}

function setText(id, text) {
  var el = document.getElementById ? document.getElementById(id) : document.all ? document.all[id] : null;
  if (el) el.innerHTML = text;
}

// Mue's text size is 10px plus 2% of the window's shorter side.
function scale() {
  var el = document.getElementById ? document.getElementById('center') : document.all ? document.all.center : null;
  if (el && el.style) el.style.fontSize = Math.round(10 + Math.min(document.body.clientWidth, document.body.clientHeight) / 50) + 'px';
}

function tick() {
  var now = new Date();
  // tz is the chosen timezone's minutes ahead of UTC, or null to use this computer's.
  if (tz != null) now = new Date(now.getTime() + (tz + now.getTimezoneOffset()) * 60000);
  var h = now.getHours();
  var m = now.getMinutes();
  var greeting = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
  if (!special) setText('greeting', greeting);
  setText('clock', (h12 ? h % 12 || 12 : (h < 10 ? '0' : '') + h) + ':' + (m < 10 ? '0' : '') + m + (h12 ? (h < 12 ? ' AM' : ' PM') : ''));
  setTimeout('tick()', (60 - now.getSeconds()) * 1000);
}
