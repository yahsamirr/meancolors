# Contributing to Mean Colors

Thanks for helping. Mean Colors is deliberately small: one static page, no backend, no tracking. Changes that keep it that way are the easiest to merge.

## Ways to help

- **Report a bug:** open a [bug report](https://github.com/yahsamirr/meancolors/issues/new?template=bug_report.yml). Please don't attach private photos; a sample image or a palette link is enough.
- **Suggest an idea:** open an [idea](https://github.com/yahsamirr/meancolors/issues/new?template=feature_request.yml). Start with the problem, then the idea.
- **Fix something:** small fixes can go straight to a pull request. For anything bigger, open an issue first so we can agree on the approach before you put in the work.
- **Security issues** go through [private reporting](SECURITY.md), never public issues.

## Set up

You need Node 20.19 or newer (22 recommended).

```bash
git clone https://github.com/yahsamirr/meancolors.git
cd meancolors
nvm use            # optional: picks up .nvmrc
npm install
npm run dev        # http://localhost:5173
```

Before you open a pull request, run the same checks CI runs:

```bash
npm run check      # lint + tests + typecheck + production build
```

## Ground rules

1. **Privacy is the product.** Photos must never leave the browser. No analytics, cookies, third-party requests or remote fonts. The Content-Security-Policy should never need loosening, and a change that needs it probably isn't a fit.
2. **Keep the math honest.** The mean is alpha-weighted over every pixel at full resolution. If you touch `src/lib/average.ts`, `color.ts` or `share.ts`, add or update a test in `src/lib/__tests__/`.
3. **Quiet design.** Ink on paper, hairline rules, the spacing scale and tokens at the top of `src/styles/index.css`. The only color on screen should come from the user's photo. Reuse tokens rather than adding new ones.
4. **Check every size.** Look at 360px, 390px, 768px and desktop widths, and try it with reduced motion turned on.
5. **Accessible by default.** Real buttons and links, visible focus, labels on icon-only controls, and color is never the only signal.
6. **No new runtime dependencies** without a very good reason. React is the only one today.

## Pull requests

- One change per pull request, with a short description of what and why.
- Add before and after screenshots, desktop and phone, for anything visual.
- Keep commit messages in the imperative mood ("Add grid export", not "Added grid export").
- Update the [CHANGELOG](CHANGELOG.md) under "Unreleased" for anything users will notice.
- CI must pass. A maintainer will review as soon as they can; this is a side project, so please be patient.

## Project layout

| Path | What lives there |
|---|---|
| `src/pages/` | The Average and Swatches pages |
| `src/components/` | UI pieces: result card, code box, share sheet, toasts, illustrations |
| `src/hooks/` | Image analysis and swatch state |
| `src/lib/` | Pure logic: averaging, color math, share links, PNG export, transitions |
| `src/styles/` | Design tokens and all styles (`index.css`), font declarations (`fonts.css`) |
| `public/` | Logo, icons, web manifest, Open Graph image, hosting headers |
| `docs/` | README images, screenshots and how the logo was built |

## License

By contributing you agree that your work is released under the project's [MIT License](LICENSE), and that you'll follow the [Code of Conduct](CODE_OF_CONDUCT.md).
