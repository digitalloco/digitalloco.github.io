// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// URLs are fixed here because readers are encouraged to bookmark
// pages: every page is a directory with a trailing slash
// (/blog/2026/slug/). Never change a published URL.
export default defineConfig({
  site: 'https://digitalloco.com',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  // Unlisted pages are served but linked from nowhere, so they are
  // kept out of the sitemap too. Each also sets noindex in its route.
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/csb1-railcom-reader/'),
    }),
  ],
  // Code highlighting at build time. Each token carries both colours
  // through CSS light-dark(), so code follows the light/dark toggle.
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light-dark()',
    },
  },
});
