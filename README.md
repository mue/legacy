![Mue banner](.github/banner.webp)

<h1 align="center">Mue Legacy</h1>

<p align="center">Modern new tab page for older computers</p>

<p align="center">
  <a href="https://legacy.muetab.com">Hosted Instance</a> ·
  <a href="https://muetab.com">Website</a> ·
  <a href="https://discord.gg/zv8C9F8">Discord</a>
</p>

[Mue](https://github.com/mue/mue) is only supported by modern browsers, so this project was started to allow for the experience to be available for more users. This tab page is supported on operating systems such as Windows 98, and generally runs on any browser that can load images.

## Usage

Set [legacy.muetab.com](http://legacy.muetab.com) as the browser's homepage.

- `/` is the full experience. JavaScript is required for background scaling and realtime clock updates.
- `/lite` uses only plain HTML, for browsers without JavaScript or CSS support.
- `/settings` allows you to customise the page.

## How it works

A Cloudflare worker serves the page to the browser to offload processing.

## Development

Requirements: [Bun](https://bun.sh)

```bash
bun install
bun run dev      # local server
bun run lint
bun run format
```

Local image conversion ignores `brightness`, so photos look brighter than when deployed.

## Deploying

Run `bun run deploy`. The site must be available over HTTP for it to be loadable by older browsers.

## Help and contributing

Ask questions and share ideas on [Discord](https://discord.gg/zv8C9F8). Found a bug? [Open an issue](https://github.com/mue/legacy/issues). For a security problem, follow our [security policy](https://github.com/mue/.github/blob/main/SECURITY.md) instead.

Pull requests are welcome. Read the [contributing guidelines](https://github.com/mue/.github/blob/main/CONTRIBUTING.md) and our [Code of Conduct](https://github.com/mue/.github/blob/main/CODE_OF_CONDUCT.md) first.

## License

[MIT](LICENSE)
