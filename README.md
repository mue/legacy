<h1 align="center">Mue Legacy</h1>

<p align="center">Mue for the older web.</p>

<p align="center">
  <a href="https://legacy.muetab.com">Open it</a> ·
  <a href="https://muetab.com">Website</a> ·
  <a href="https://discord.gg/zv8C9F8">Discord</a>
</p>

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

## Contributing

Read the [contributing guidelines](https://github.com/mue/.github/blob/main/CONTRIBUTING.md) and [Code of Conduct](https://github.com/mue/.github/blob/main/CODE_OF_CONDUCT.md). For help, join us on [Discord](https://discord.gg/zv8C9F8).

## License

[MIT](LICENSE)
