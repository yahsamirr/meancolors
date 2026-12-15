import { DONATION, SITE } from "../config";
import { MAX_SWATCHES, MAX_IMAGE_BYTES, MAX_IMAGE_DIMENSION } from "../lib/limits";

const UPDATED = "December 15, 2026";

type LegalPageProps = { kind: "privacy" | "terms"; onBack: () => void };

export function LegalPage({ kind, onBack }: LegalPageProps) {
  return (
    <main className="app legal page-enter" key={kind}>
      <button type="button" className="back-link" onClick={onBack}>
        ← Back to the app
      </button>
      {kind === "privacy" ? <Privacy /> : <Terms />}
    </main>
  );
}

function Privacy() {
  return (
    <article className="prose">
      <p className="eyebrow">Last updated {UPDATED}</p>
      <h1>Privacy</h1>
      <p className="lede">
        Short version: <strong>I don't collect anything.</strong> {SITE.name} is a
        static web page made by {SITE.author}. Your photos are processed by your own browser and are
        never uploaded.
      </p>

      <h2>What happens to your photos</h2>
      <ul>
        <li>
          When you pick or drop an image, your browser reads it into memory and
          averages its pixels using a local <code>&lt;canvas&gt;</code>. No
          network request is made with the image.
        </li>
        <li>
          The image is held only for as long as the tab is open. Reloading or
          closing the tab discards it.
        </li>
      </ul>

      <h2>Your swatches</h2>
      <p>
        Swatches you save live in memory only. Nothing is written to cookies,
        localStorage, IndexedDB, or any server, so your swatches clear on refresh.
      </p>

      <h2>No tracking</h2>
      <ul>
        <li>No accounts, cookies, analytics, ads, or third-party trackers.</li>
        <li>
          Fonts are bundled with the site, so loading the page makes no requests
          to Google or any other font service.
        </li>
        <li>
          Like any website, the server hosting these files may keep standard
          access logs (IP address, user agent, time). Those logs belong to the
          hosting provider; {SITE.name} doesn't add to them or use them.
        </li>
      </ul>

      <h2>When you share</h2>
      <ul>
        <li>
          <strong>Share links</strong> store your colors in the part of the URL
          after <code>#</code>. Browsers never send that part to a server, but
          anyone you give the link to can see the colors and names in it.
        </li>
        <li>
          <strong>Share sheet / Instagram / X / Bluesky:</strong> the image or
          text goes to the app or site <em>you</em> choose, under that service's
          privacy policy. Nothing goes through me.
        </li>
        <li>
          <strong>Downloads</strong> are generated on your device and saved
          straight to it.
        </li>
      </ul>

      <h2>External links</h2>
      <p>
        The donation suggestion links to the website of the {DONATION.directory}.
        I don't receive any data about whether, where or how much you donate.
      </p>

      <h2>Changes &amp; contact</h2>
      <p>
        {SITE.name} is open source, so you can check every claim on this page
        against the code. Changes to this policy are tracked in the repository's
        history. Questions or concerns:{" "}
        <a href={`${SITE.repoUrl}/issues`} target="_blank" rel="noopener noreferrer">
          open an issue
        </a>
        .
      </p>
    </article>
  );
}

function Terms() {
  return (
    <article className="prose">
      <p className="eyebrow">Last updated {UPDATED}</p>
      <h1>Terms of use</h1>
      <p className="lede">
        {SITE.name} is a free, open-source tool made by {SITE.author}. Anyone can
        use it, download it, copy it, change it or build on it, for anything,
        personal or commercial. There are no promises attached.
      </p>

      <h2>1. Use it for anything</h2>
      <p>
        No account, no fee, no sign-up. Use the site as much as you like. Just
        don't use it to break the law or to attack the site or its hosting.
      </p>

      <h2>2. Take the code</h2>
      <p>
        The source code is released under the{" "}
        <a href={`${SITE.repoUrl}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">
          MIT License
        </a>
        . You can download it, fork it, modify it, sell it or ship it in your own
        product. The only condition is that you keep the license notice with
        the code.
      </p>

      <h2>3. Your images and colors are yours</h2>
      <p>
        You keep every right to the images you open and the colors, names and
        exports you make. Only open images you're allowed to use. Everything
        runs on your device, so I never receive or store your content.
      </p>

      <h2>4. No promises</h2>
      <p>
        {SITE.name} is provided <strong>“as is”</strong>, with no warranty of
        any kind. I don't promise that it's accurate, that it'll stay online,
        that it'll keep working the same way, or that anyone will answer
        questions about it. It can change or disappear at any time. To the
        fullest extent the law allows, {SITE.author} isn't liable for any
        damage or loss that comes from using it.
      </p>

      <h2>5. Color accuracy</h2>
      <p>
        Results are the mathematical mean of the pixel values your browser
        decodes (sRGB, alpha-weighted). Screens, color profiles and printing
        all vary, so don't rely on {SITE.name} alone for color-critical work.
      </p>

      <h2>6. Names and trademarks</h2>
      <p>
        Chip codes such as <code>MC A850-7A</code> are just the hex value
        restyled. They aren't Pantone® or any other proprietary color codes.
        {` ${SITE.name}`} isn't affiliated with or endorsed by Pantone LLC,
        Instagram, X, Bluesky or any other company named on this site.
      </p>

      <h2>7. Donations are only a suggestion</h2>
      <p>
        The footer suggests donating to a primate sanctuary and links to a list of
        accredited sanctuaries kept by the {DONATION.directory}. That's a suggestion,
        not a recommendation of any particular organization.
      </p>
      <ul>
        <li>
          {SITE.name} doesn't collect, process or receive donations, and{" "}
          {SITE.author} gets no money, commission or data from them.
        </li>
        <li>
          {SITE.name} isn't affiliated with, and doesn't vet, endorse or speak for,
          any charity, sanctuary or directory, including the one linked.
        </li>
        <li>
          Any donation is your own decision, made directly with the organization you
          choose. Please research it first. Whether a gift is tax-deductible is
          between you and that organization.
        </li>
        <li>
          To the fullest extent the law allows, {SITE.author} isn't responsible or
          liable for any organization's conduct, its use of donations, or anything
          that comes from a donation you choose to make.
        </li>
      </ul>

      <h2>8. Limits</h2>
      <p>
        Images up to {MAX_IMAGE_BYTES / (1024 * 1024)} MB and{" "}
        {MAX_IMAGE_DIMENSION}×{MAX_IMAGE_DIMENSION}px, and up to {MAX_SWATCHES}{" "}
        saved swatches. These keep your browser fast and stable.
      </p>

      <h2>9. Changes</h2>
      <p>
        These terms may change. The date at the top changes when they do, and
        the full history is in the public repository.
      </p>
    </article>
  );
}
