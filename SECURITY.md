# Security

Mean Colors runs entirely in your browser. There is no server-side code, no database and no accounts. Photos are read with the Canvas API and never uploaded.

## Reporting a vulnerability

Please **don't** open a public issue. Report it privately through GitHub instead:
[**Report a vulnerability**](https://github.com/yahsamirr/meancolors/security/advisories/new).

Include steps to reproduce and the browser you used. You should hear back within a week. Once a fix ships we're happy to credit you.

## In scope

- Anything that sends image data, swatches or names off the device
- Script injection through share links (`#/p/…`), file names or swatch names
- Weaknesses in the Content-Security-Policy or other response headers we ship

Only the latest version on `main` (deployed at meancolors.com) is supported.
