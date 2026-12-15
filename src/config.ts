/**
 * Site-wide settings. Forks: change these and you're done.
 */
export const SITE = {
  name: "Mean Colors",
  url: "https://meancolors.com",
  repoUrl: "https://github.com/yahsamirr/meancolors",
  tagline: "Find the true average color of any photo.",
  author: "Yousef Samir",
  authorUrl: "https://yousefsamir.com",
} as const;

/**
 * The footer's donation suggestion. It's only a suggestion: the link goes
 * straight to the charity, and Mean Colors never handles money or data.
 * Forks can point it anywhere.
 */
export const DONATION = {
  org: "International Primate Protection League",
  short: "IPPL",
  url: "https://ippl.org/donate/",
  blurb: "which runs a gibbon sanctuary",
  label: "Donate to monkeys",
} as const;

/** public/logo.svg (μ + wordmark lockup): viewBox width ÷ height, and where the baseline sits (0 = top, 1 = bottom). */
export const LOCKUP_RATIO = 297.2 / 59.6;
export const LOCKUP_BASELINE = 43.0 / 59.6;
