# legacy

Mue for the older web

A server-rendered Mue page for browsers from IE11 back to the Windows 98 era. Set it as the browser's homepage.

- `/` is the full page. JavaScript only keeps the clock ticking and scales the background in IE4-8.
- `/lite` has the same layout and photo using only plain HTML, for browsers without CSS or JavaScript.
- `/settings` saves everything in one cookie, so it is limited to about 4 KB.
- `/notes` and `/todo` each have their own cookie with the same limit.

It is a Cloudflare Worker, as Mue's CDN only has WebP and AVIF, which are converted to JPEG here.
If the API is unavailable, the page uses the bundled photos and quotes.

## Development

```
bun install
bun run dev
```

Local image conversion ignores `brightness`, so photos look brighter than when deployed.

## Deploying

Run `bun run deploy`. The hostname must be reachable over plain HTTP: turn off "Always Use HTTPS" for it, or older browsers cannot connect.
