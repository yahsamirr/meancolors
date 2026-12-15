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
 * The footer's donation suggestion. It deliberately names no charity: it links
 * to a directory of accredited sanctuaries so people choose for themselves.
 * Mean Colors never handles money. Forks can point it anywhere.
 */
export const DONATION = {
  directory: "Global Federation of Animal Sanctuaries",
  url: "https://sanctuaryfederation.org/",
  label: "Find a sanctuary",
} as const;

/** public/logo.svg (μ + wordmark lockup): viewBox width ÷ height, and where the baseline sits (0 = top, 1 = bottom). */
export const LOCKUP_RATIO = 297.2 / 59.6;
export const LOCKUP_BASELINE = 43.0 / 59.6;
