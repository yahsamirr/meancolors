import { DONATION, SITE } from "../config";
import type { AppPage } from "../types/color";
import { IconArrowRight, IconGithub } from "./Icons";
import { LogoLockup } from "./Logo";
import { MonkeyArt } from "./MonkeyArt";

type FooterProps = { onNavigate: (page: AppPage) => void };

export function Footer({ onNavigate }: FooterProps) {
  const link = (page: AppPage, label: string) => (
    <a
      href={`#/${page}`}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(page);
      }}
    >
      {label}
    </a>
  );

  return (
    <footer className="site-footer">
      <section className="donate-card" aria-labelledby="donate-title">
        <MonkeyArt className="donate-monkey" />
        <div className="donate-copy">
          <h2 id="donate-title">Like it? Help some monkeys.</h2>
          <p>
            {SITE.name} is free, with no ads or accounts. If it saved you some time,
            consider donating to a primate sanctuary of your choice.
          </p>
          <p className="donate-note">
            Just a suggestion. {SITE.name} takes no money and isn't affiliated with any
            charity. The link goes to a list of accredited sanctuaries kept by the{" "}
            {DONATION.directory}.
          </p>
        </div>
        <a
          className="btn btn-primary donate-btn"
          href={DONATION.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {DONATION.label}
          <IconArrowRight size={16} />
        </a>
      </section>

      <div className="footer-bar">
        <div className="footer-brand">
          <LogoLockup height={17} />
          <span>
            Made by{" "}
            <a href={SITE.authorUrl} target="_blank" rel="noopener noreferrer">
              {SITE.author}
            </a>
            . Your photos never leave your device.
          </span>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {link("privacy", "Privacy")}
          {link("terms", "Terms")}
          <a href={SITE.repoUrl} target="_blank" rel="noopener noreferrer">
            <IconGithub size={14} /> Source (MIT)
          </a>
        </nav>
      </div>
    </footer>
  );
}
