# Contributing

Thanks for helping. Mean Colors is deliberately small: one static page, no backend, no tracking. Changes that keep it that way are the easiest to merge.

## Setup

```bash
nvm use          # Node 22, from .nvmrc
npm install
npm run dev      # http://localhost:5173
```

Before you open a pull request:

```bash
npm run lint
npm test
npm run build    # also typechecks
```

## Ground rules

- **Privacy is the product.** Photos must never leave the browser. No analytics, no third-party requests, no cookies. Fonts and images are self-hosted. The Content-Security-Policy in `index.html`, `vercel.json` and `public/_headers` should not need loosening.
- **Keep the math honest.** The mean is alpha-weighted over every pixel at full resolution. If you touch `src/lib/average.ts`, add or update a test in `src/lib/__tests__/`.
- **Quiet design.** Ink on paper, hairlines, the 4/8 spacing scale in `src/styles/index.css`. The only color on screen should come from the user's photo. Reuse the existing tokens rather than adding new ones.
- **Check phones.** Look at 360px, 390px, 768px and desktop widths.
- **Small pull requests.** One change per PR, with screenshots for anything visual.

## Project layout

| Path | What lives there |
|---|---|
| `src/pages/` | The Average, Swatches and legal pages |
| `src/components/` | UI pieces (result card, code box, share sheet…) |
| `src/lib/` | Pure logic: averaging, color math, share links, PNG export |
| `src/styles/` | Tokens and all styles (`index.css`), fonts (`fonts.css`) |
| `public/` | Logo, icons, OG image, hosting headers |
| `docs/logo/` | How the wordmark was built |

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you'll follow the [Code of Conduct](CODE_OF_CONDUCT.md).
