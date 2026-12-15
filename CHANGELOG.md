# Changelog

All notable changes to Mean Colors are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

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
