// Public origin of the site, used for absolute URLs (sitemap, robots). Same value Better Auth uses.
export const siteUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
