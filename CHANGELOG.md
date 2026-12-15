# Changelog

All notable changes to Mean Colors are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## 1.2.1 (2026-12-15)

### Changed

- The donation suggestion names the International Primate Protection League again, with a visible note that it's just a suggestion and Mean Colors isn't affiliated with IPPL. The Terms keep every protection: no money or data, no affiliation or endorsement, your own decision, no liability.

## 1.2.0 (2026-12-15)

### Changed

- Grid sizes switch instantly: each photo's pixels are read once into a prefix-sum index covering every size from 2 × 2 to 32 × 32. On a 12-megapixel photo a slider step went from about 280 ms to under 30 ms.
- Averages use exact integer sums, so results never depend on the order pixels are added. Results are identical to before, apart from rare one-digit rounding ties.
- The donation section no longer names a charity. It suggests a primate sanctuary of your choice and links to the Global Federation of Animal Sanctuaries' accredited list. The Terms spell out that it's only a suggestion, with no affiliation, endorsement or liability.
- Dependencies: React 19.3, TypeScript 7, Vite 8.4, Oxlint 1.97, actions/checkout and actions/setup-node v7.
- `npm run lint` fails on any warning.

### Fixed

- Several React patterns that could cause extra renders: state set inside effects, refs written during render.

## 1.1.0 (2026-12-15)

### Added

- Smooth transitions between Whole image and Grid, and between Average and Swatches (View Transitions API, off with reduced motion)
- CSS export adds an `-rgb` channel variable per swatch, for `rgb(var(--name-rgb) / 50%)`

### Changed

- The "Saved" notice is a rounded pill with a round color chip and a View button
- Loading a photo or a sample always starts you at the top of the page
- CSS export uses lowercase hex, and variable names stay unique
- "Made by Yousef Samir" links to yousefsamir.com
- Terms say Mean Colors isn't affiliated with the donation charity

### Fixed

- Replacing a photo no longer briefly analyzes the previous one
- Share links no longer break when a swatch name contains `~`

## 1.0.0 (2026-12-15)

First public release.

### Added

- Exact, alpha-weighted mean color of any PNG, JPG or WEBP photo, computed at full resolution in the browser
- Grid mode: split a photo into up to 32 × 32 cells (20 × 20 on phones) and pick colors by region
- Swatches: save, rename, copy HEX / RGB / HSL, CSS variables or JSON
- Sharing: 1080 × 1920 story image, swatch card and sheet PNGs, a palette link that lives in the URL fragment, X and Bluesky intents, and the native share sheet on phones
- "How this was calculated" code box with the full calculation as JSON
- Self-hosted fonts, strict Content-Security-Policy, no analytics, no cookies
- Privacy and Terms pages
