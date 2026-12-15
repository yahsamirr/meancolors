<div align="center">

<a href="https://meancolors.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.svg" />
    <img src="docs/readme/logo-light.svg" width="300" alt="Mean Colors" />
  </picture>
</a>

<h3>The true average color of any photo.</h3>

<p>Every pixel counts. Nothing leaves your browser. Free and open source.</p>

<p>
  <a href="https://meancolors.com"><b>Open the app</b></a>
  &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a>
  &nbsp;·&nbsp;
  <a href="#run-it-yourself">Run it yourself</a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-141414?style=flat" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/uploads-none-141414?style=flat" alt="No uploads" />
  <img src="https://img.shields.io/badge/trackers-none-141414?style=flat" alt="No trackers" />
</p>

<br />

<a href="https://meancolors.com"><img src="docs/readme/hero.png" width="100%" alt="Mean Colors: a sunset photo split into a 32 by 32 grid, the selected cell's color, and the calculation as JSON" /></a>

</div>

<br />

## Why Mean Colors

Most "average color" tools shrink your photo first, sample a few pixels, or quietly ignore transparency. Mean Colors doesn't.

<table>
  <tr>
    <td width="50%" valign="top">
      <b>Every pixel</b><br />
      The mean is computed at full resolution, weighted by alpha. A 24-megapixel photo is 24 million samples.
    </td>
    <td width="50%" valign="top">
      <b>Shows its work</b><br />
      A built-in code box shows the exact calculation as JSON: image size, pixel count, every grid cell.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Private by design</b><br />
      Photos are decoded and averaged by your browser. There's no server to upload to, and no analytics, cookies or accounts.
    </td>
    <td width="50%" valign="top">
      <b>Made to share</b><br />
      Story images for Instagram and TikTok, swatch cards, CSS variables, and links that carry your colors with no backend.
    </td>
  </tr>
</table>

## Features

- **Whole image:** drop, paste or pick a PNG, JPG or WEBP photo and get its mean color as a swatch card, with HEX, RGB and HSL to copy.
- **Grid:** split the photo into up to 32 × 32 cells (20 × 20 on phones, so cells stay tappable) and pick colors region by region.
- **Swatches:** save up to 64 colors, rename them, and copy them as HEX, RGB, HSL, CSS variables or JSON.
- **Share:**
  - a 1080 × 1920 story image, sent through the native share sheet on phones
  - a swatch card or a swatch sheet as a PNG
  - a link whose colors live in the URL fragment, which browsers never send to a server
  - X and Bluesky posts
- **Works everywhere:** phones, tablets and desktops, with smooth transitions that respect reduced-motion settings.

<div align="center">
  <br />
  <img src="docs/readme/phones.png" width="100%" alt="Mean Colors on a phone: the landing page, a 20 by 20 grid, and the share sheet" />
  <br /><br />
</div>

## How it works

1. Your browser decodes the photo into a `<canvas>` at its original size. Nothing is uploaded.
2. Every pixel's red, green and blue values are weighted by its alpha (opacity), so transparent pixels don't drag the result toward black:

   ```text
   mean(channel) = Σ(channel × alpha) / Σ(alpha)
   ```

3. In grid mode the same formula runs on each cell. Cell edges are chosen so every pixel lands in exactly one cell.
4. The result is shown as HEX, RGB and HSL, with a descriptive name ("Dusty Rose") worked out offline from its hue, saturation and lightness.

The math lives in [`src/lib/average.ts`](src/lib/average.ts) and is covered by unit tests.

The CSS export gives each swatch a hex variable and a channel variable, so you can use transparency:

```css
:root {
  --muted-rose: #804867;
  --muted-rose-rgb: 128 72 103;
}

.overlay {
  background: rgb(var(--muted-rose-rgb) / 50%);
}
```

## Run it yourself

You need Node 20.19 or newer (22 recommended, see [`.nvmrc`](.nvmrc)).

```bash
git clone https://github.com/yahsamirr/meancolors.git
cd meancolors
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build the production bundle into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests (Vitest) |
| `npm run lint` | Lint with Oxlint |
| `npm run check` | Lint, test and build: the same checks CI runs |

## Deploy

It's a static site: build it and serve `dist/` from anywhere.

| Host | Setup |
|---|---|
| **Vercel** | Import the repo. [`vercel.json`](vercel.json) sets the security headers. |
| **Netlify, Cloudflare Pages** | Build command `npm run build`, output directory `dist`. [`public/_headers`](public/_headers) sets the headers. |
| **GitHub Pages, any static host** | Publish `dist/`. If the host can't set headers, the Content-Security-Policy `<meta>` tag in `index.html` still applies. |

Deploying under your own domain? Update `SITE` in [`src/config.ts`](src/config.ts), plus the canonical and `og:` URLs in `index.html` and `public/sitemap.xml`.

## Configure

Everything a fork would change is in [`src/config.ts`](src/config.ts): the site name, URL, repository and author, and where the donate button points.

The footer's **Donate to monkeys** button links straight to the [International Primate Protection League](https://ippl.org). The app never handles money, and Mean Colors isn't affiliated with the charity.

<details>
<summary>Other primate charities you could point it at</summary>

<br />

| Charity | Where | Link |
|---|---|---|
| International Primate Protection League | US 501(c)(3): gibbon sanctuary and grants worldwide | [ippl.org](https://ippl.org/donate/) |
| Primate Rescue Center | Kentucky, US: lifetime care for monkeys and chimpanzees | [primaterescue.org](https://primaterescue.org) |
| Monkey World Ape Rescue Centre | Dorset, UK | [monkeyworld.org](https://monkeyworld.org) |
| Jane Goodall Institute | Global, chimpanzees | [janegoodall.org](https://janegoodall.org) |

Check a charity's page is current before you switch.

</details>

## Privacy and security

- Images never leave the device: they're read by the browser and averaged in a local `<canvas>`.
- There are no cookies, no localStorage, no analytics and no third-party requests. Fonts are bundled with the site.
- A strict Content-Security-Policy is set in `index.html`, `vite.config.ts`, `public/_headers` and `vercel.json`. Keep them in step if you change one.
- Input is limited to PNG, JPEG and WEBP, 25 MB and 8192 × 8192 px.
- The in-app [Privacy and Terms pages](src/components/LegalPage.tsx) say all of this in plain language.

Found a vulnerability? Please report it privately: see [SECURITY.md](SECURITY.md).

## Project structure

```text
src/
├── config.ts             site, author and donation settings
├── App.tsx               hash routing: #/, #/swatches, #/privacy, #/terms, #/p/<colors>
├── pages/                Average and Swatches pages
├── components/           result card, code box, share sheet, toasts, illustrations
├── hooks/                image analysis and swatch state
├── lib/
│   ├── average.ts        full-resolution, alpha-weighted mean and grid means
│   ├── color.ts          conversions, contrast, descriptive names
│   ├── share.ts          share links, Web Share, CSS and JSON export
│   ├── exportPng.ts      story, card and sheet images
│   ├── transition.ts     View Transitions helper
│   └── __tests__/        unit tests
├── styles/               design tokens, styles and font declarations
└── assets/fonts/         Figtree and DM Mono (SIL OFL 1.1)
public/                   logo, icons, web manifest, Open Graph image, headers
docs/                     screenshots and how the logo was built
```

## Design

Quiet and Swiss: ink on soft grey paper, hairline rules instead of shadows, a 4-point spacing scale and a left-aligned grid. The only color on the page is the color you bring.

The wordmark, "μeancolors", sets a Fraunces Black μ in place of the m, followed by Bricolage Grotesque ExtraBold. Both are outlined to SVG paths, so the logo loads no fonts. [How the logo was made →](docs/logo/README.md)

Built with React 19, TypeScript (strict) and Vite, with no UI framework. React is the only runtime dependency, and the whole app is about 80 kB gzipped.

## Contributing

Issues and pull requests are welcome. The short version: keep it private, quiet and small. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 Yousef Samir. Use it, copy it, change it, sell it or ship it in your own product: just keep the license notice with the code. It comes with no warranty.

The bundled fonts are licensed separately under the SIL Open Font License 1.1 ([Figtree](src/assets/fonts/LICENSE-Figtree.txt), [DM Mono](src/assets/fonts/LICENSE-DMMono.txt)). Chip codes like `MC A850-7A` are restyled hex values. They aren't Pantone® codes, and Mean Colors isn't affiliated with Pantone or any other company named here.

<br />

<div align="center">
  <sub>Made by <a href="https://yousefsamir.com">Yousef Samir</a>.</sub>
</div>
