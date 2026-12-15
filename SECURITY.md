# Security policy

Mean Colors is a static web page. There is no server-side code, database, account system or analytics. Photos are decoded and averaged by your browser and are never uploaded. That keeps the attack surface small, but not zero, and reports are very welcome.

## Supported versions

| Version | Supported |
|---|---|
| Latest release on `main`, deployed at [meancolors.com](https://meancolors.com) | ✅ |
| Older releases and forks | ❌ |

## Reporting a vulnerability

**Please don't open a public issue.** Report privately through GitHub instead:

**→ [Report a vulnerability](https://github.com/yahsamirr/meancolors/security/advisories/new)**

Please include:

- what the issue is and what an attacker could do with it
- steps to reproduce, or a proof of concept (a share link, a crafted file name, a sample image)
- the browser and operating system you tested on

## What to expect

| When | What happens |
|---|---|
| Within 7 days | You get an acknowledgement |
| Within 30 days | A fix ships, or you get an explanation and a timeline |
| After the fix | A GitHub security advisory is published, and you're credited unless you'd rather not be |

This is a one-person, unpaid project, so there's no bug bounty. Your help is still genuinely appreciated.

## Scope

**In scope**

- Anything that sends photos, swatches, names or other user data off the device
- Script injection or HTML injection through share links (`#/p/…`), file names, swatch names or exported files
- Weaknesses in the Content-Security-Policy or other headers shipped in `index.html`, `vercel.json` or `public/_headers`
- Malicious images that crash or hang the tab despite the size limits
- Vulnerable dependencies that are actually reachable in the shipped app

**Out of scope**

- Issues in browsers, hosting providers or third-party sites the app links to (X, Bluesky, the donation page)
- Missing headers on forks or self-hosted copies
- Attacks that need physical access to an unlocked device or a malicious browser extension
- Automated scanner output with no demonstrated impact

## Safe harbor

Good-faith research that respects users' privacy, avoids harming the service and gives a reasonable time to fix before disclosure is welcome. It won't lead to complaints or legal action from this project.
