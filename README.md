![Mue for the older web. A Mue page in an old Windows window](.github/banner.webp)

<h1 align="center">Mue Legacy</h1>

<p align="center">Mue for the older web, from IE11 back to the Windows 98 era.</p>

<p align="center">
  <a href="https://legacy.muetab.com">Open it</a> ·
  <a href="https://muetab.com">Website</a> ·
  <a href="https://discord.gg/zv8C9F8">Discord</a>
</p>

Old browsers can't run the [Mue](https://github.com/mue/mue) extension or open most of today's web. This is a Mue page made on the server for them, so an old computer can have a nice start page too.

## Usage

Set [legacy.muetab.com](http://legacy.muetab.com) as the browser's homepage.

- `/` is the full page. JavaScript only keeps the clock ticking and scales the background in IE4-8.
- `/lite` has the same layout and photo using only plain HTML, for browsers without CSS or JavaScript.
- `/settings` saves everything in one cookie, so it is limited to about 4 KB.
- `/notes` and `/todo` each have their own cookie with the same limit.

## How it works

It is a Cloudflare Worker, as Mue's CDN only has WebP and AVIF, which are converted to JPEG here. If the API is unavailable, the page uses the bundled photos and quotes.

## Development

You need [Bun](https://bun.sh).

```bash
bun install
bun run dev      # local server
bun run lint     # oxlint
bun run format   # oxfmt
```

Local image conversion ignores `brightness`, so photos look brighter than when deployed.

## Deploying

Run `bun run deploy`. The hostname must be reachable over plain HTTP: turn off "Always Use HTTPS" for it, or older browsers cannot connect.

## Help and contributing

Ask questions and share ideas on [Discord](https://discord.gg/zv8C9F8). Found a bug? [Open an issue](https://github.com/mue/legacy/issues). For a security problem, follow our [security policy](https://github.com/mue/.github/blob/main/SECURITY.md) instead.

Pull requests are welcome. Read the [contributing guidelines](https://github.com/mue/.github/blob/main/CONTRIBUTING.md) and our [Code of Conduct](https://github.com/mue/.github/blob/main/CODE_OF_CONDUCT.md) first.

## License

[MIT](LICENSE) © The Mue Authors
