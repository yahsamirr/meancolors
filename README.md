<p align="center"><img src="public/logo.svg" width="320" alt="Mean Colors" /></p>

<h1 align="center">Mean Colors</h1>
<p align="center"><strong>The true average color of any photo.</strong><br/>
Free, open source, and nothing ever leaves your browser.</p>

<p align="center">
  <a href="https://meancolors.com"><strong>meancolors.com</strong></a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <a href="https://github.com/yahsamirr/meancolors/actions/workflows/ci.yml"><img src="https://github.com/yahsamirr/meancolors/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/license-MIT-141414" alt="MIT license" />
  <img src="https://img.shields.io/badge/trackers-none-141414" alt="No trackers" />
</p>

<p align="center"><img src="docs/screenshots/desktop-3-grid.png" width="820" alt="Mean Colors grid mode with the calculation code box" /></p>

## What it does

- **Average:** drop, paste, or pick a photo and get its exact mean color as a swatch card. The mean is alpha-weighted, uses every pixel and never down-samples.
- **Grid:** split the photo into up to 32 × 32 cells (20 × 20 on phones, so cells stay tappable) and pick colors region by region.
- **How this was calculated:** a scrollable code box with the full calculation as JSON, every cell included, ready to copy.
- **Swatches:** save colors into your collection, rename them, then copy HEX/RGB/HSL, CSS variables or JSON.
- **Share:**
  - a 1080×1920 **story image** for Instagram/TikTok, sent through the native share sheet on phones
  - a **swatch card** or **swatch sheet** PNG
  - a **link** that carries the swatches in its `#fragment`, so there's no server
  - X and Bluesky post intents

Everything is one static page. There's no backend, no accounts, no cookies and no analytics, and your swatches live in memory until you refresh.

## Design

Quiet and Swiss. Ink on soft grey paper, hairline rules instead of shadows, an 8-point spacing scale, small radii and a left-aligned grid. The only color on the page is the color you bring. The wordmark is one ink color: "μeancolors", with a solid μ standing in for the m.

Fonts are committed to the repo in `src/assets/fonts/` and declared in `src/styles/fonts.css`. They make no third-party requests and are all SIL Open Font License 1.1:

| Font | Use |
|---|---|
| [Figtree](https://github.com/erikdkennedy/figtree) (variable) | UI, headlines, chip labels |
| [DM Mono](https://github.com/googlefonts/dm-mono) | Color codes |
| [Fraunces](https://github.com/undercasetype/Fraunces) Black and [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) ExtraBold | Logo only (the μ and "eancolors"). Outlined to SVG paths in `public/logo.svg`, so no font file is loaded |

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # typecheck + production bundle in dist/
npm run preview   # serve the build
npm run lint      # oxlint
npm test          # vitest: averaging, color math, share links, limits
npm run check     # lint + test + build, same as CI
```

## Screenshots

| Desktop | Phone |
|---|---|
| <img src="docs/screenshots/desktop-1-landing.png" width="480" alt="Landing" /> | <img src="docs/screenshots/phone-1-landing.png" width="200" alt="Landing on a phone" /> |
| <img src="docs/screenshots/desktop-5-swatches.png" width="480" alt="Swatches" /> | <img src="docs/screenshots/phone-3-grid.png" width="200" alt="Grid on a phone" /> |
| <img src="docs/screenshots/desktop-6-share.png" width="480" alt="Share sheet" /> | <img src="docs/screenshots/phone-6-share.png" width="200" alt="Share sheet on a phone" /> |

## Deploy

It's a static site. Build it and serve `dist/` from anywhere.

| Host | How |
|---|---|
| **Vercel** | Import the repo. `vercel.json` sets the security headers. |
| **Netlify / Cloudflare Pages** | Build command `npm run build`, output `dist`. `public/_headers` sets the headers. |
| **GitHub Pages** | Publish `dist/`. Pages can't set headers, but the CSP `<meta>` in `index.html` still applies. |

If you deploy somewhere other than `meancolors.com`, update `SITE.url` in `src/config.ts` and the `og:` URLs in `index.html`.

## Configuration: donations 🐒

The footer's **Donate to monkeys** button links straight to a charity. The app never handles money. Change it in [`src/config.ts`](src/config.ts):

```ts
export const DONATION = {
  org: "International Primate Protection League",
  short: "IPPL",
  url: "https://ippl.org/donate/",
  blurb: "A 501(c)(3) that runs a gibbon sanctuary and funds primate rescue centers around the world.",
};
```

Some other primate charities you could point it at (check their pages are current before switching):

| Charity | Where | Link |
|---|---|---|
| International Primate Protection League | US 501(c)(3), global grants + gibbon sanctuary | https://ippl.org/donate/ |
| Primate Rescue Center | Kentucky, US: lifetime care for 40+ monkeys and chimps | https://primaterescue.org |
| Monkey World Ape Rescue Centre | Dorset, UK | https://monkeyworld.org |
| Jane Goodall Institute | Global, chimpanzees | https://janegoodall.org |

Want to accept donations *for the project* instead? Add a [GitHub Sponsors](https://github.com/sponsors) or Ko-fi link to the same config and a `.github/FUNDING.yml`.

## Privacy & security

- Images are decoded and averaged in a local `<canvas>`. Nothing is uploaded.
- Fonts are committed to the repo, so there are zero third-party requests.
- A strict CSP is set (`index.html`, `vite.config.ts`, `public/_headers` and `vercel.json`). Keep them in sync if you change it.
- Limits: PNG/JPEG/WEBP, ≤ 25 MB, ≤ 8192×8192 px. You can save up to 64 swatches.
- The in-app **Privacy** and **Terms** pages are in `src/components/LegalPage.tsx`. If you add analytics or anything else that collects data, update them.

## Project layout

```
src/
  config.ts            site + donation settings
  App.tsx              hash routing (#/, #/swatches, #/privacy, #/terms, #/p/<colors>)
  pages/               AveragePage + SwatchesPage
  components/          swatch chip, photo frame, share sheet, modal, toasts, illustrations…
  assets/fonts/        self-hosted woff2 files + licenses
  lib/
    average.ts         full-resolution alpha-weighted mean + grid means
    color.ts           conversions, contrast, friendly color names
    exportPng.ts       story / card / sheet PNG renderers
    share.ts           share links, Web Share, CSS/JSON, social intents
    samples.ts         flat poster-style sample photos
    __tests__/         unit tests (vitest)
```

## Stack

Vite + React 19 + TypeScript (strict), Oxlint and Vitest. No UI framework. React is the only runtime dependency, and the production bundle is about 80 kB gzipped.

## License

[MIT](LICENSE) © 2026 Yousef Samir. Use it, copy it, fork it, sell it, ship it. No promises, no warranty. Chip codes like `MC A850-7A` are just restyled hex values. They aren't Pantone® codes, and the project isn't affiliated with Pantone.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: the short version is to keep it private, quiet and small. Please report security problems [privately](SECURITY.md).

---

<p align="center">Made by <a href="https://github.com/yahsamirr">Yousef Samir</a>.</p>
