import { SITE } from "../config";
import type { AppPage } from "../types/color";
import { IconGithub } from "./Icons";
import { LogoLockup, LogoMark } from "./Logo";

type AppHeaderProps = {
  page: AppPage;
  swatchCount: number;
  onNavigate: (page: AppPage) => void;
};

export function AppHeader({ page, swatchCount, onNavigate }: AppHeaderProps) {
  const tabs: { id: AppPage; label: string; href: string }[] = [
    { id: "average", label: "Average", href: "#/" },
    { id: "swatches", label: "Swatches", href: "#/swatches" },
  ];

  return (
    <header className="app-header">
      <div className="header-bar">
        <a
          className="brand-link"
          href="#/"
          aria-label={`${SITE.name} home`}
          onClick={(event) => {
            event.preventDefault();
            onNavigate("average");
          }}
        >
          <LogoLockup height={22} className="brand-lockup" />
          <LogoMark size={28} className="brand-mark" />
        </a>

        <nav className="tabs" aria-label="Sections">
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href={tab.href}
              className={`tab${page === tab.id ? " is-active" : ""}`}
              aria-current={page === tab.id ? "page" : undefined}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(tab.id);
              }}
            >
              {tab.label}
              {page === tab.id ? <span className="tab-line" aria-hidden="true" /> : null}
              {tab.id === "swatches" && swatchCount > 0 ? (
                <span className="tab-badge" key={swatchCount} aria-label={`${swatchCount} saved`}>
                  {swatchCount}
                </span>
              ) : null}
            </a>
          ))}
        </nav>

        <a className="header-gh" href={SITE.repoUrl} target="_blank" rel="noopener noreferrer" aria-label="Source on GitHub">
          <IconGithub size={18} />
          <span>GitHub</span>
        </a>
      </div>
    </header>
  );
}
