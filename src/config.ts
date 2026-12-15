/**
 * Site-wide settings. Forks: change these and you're done.
 */
export const SITE = {
  name: "Mean Colors",
  url: "https://meancolors.com",
  repoUrl: "https://github.com/yahsamirr/meancolors",
  tagline: "Find the true average color of any photo.",
  author: "Yousef Samir",
  authorUrl: "https://github.com/yahsamirr",
} as const;

/**
 * Where the “Donate to monkeys” link goes. Nobody here sees a cent —
 * it links straight to the charity. See README for alternatives.
 */
export const DONATION = {
  org: "International Primate Protection League",
  short: "IPPL",
  url: "https://ippl.org/donate/",
  blurb:
    "A 501(c)(3) that runs a gibbon sanctuary and funds primate rescue centers around the world.",
} as const;

/** public/logo.svg (μ + wordmark lockup): viewBox width ÷ height, and where the baseline sits (0 = top, 1 = bottom). */
export const LOCKUP_RATIO = 297.2 / 59.6;
export const LOCKUP_BASELINE = 43.0 / 59.6;
