import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://greetingsfromkenosha.com',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      // Exclude unlisted Feature 02 Part 1 & Part 2 until Substack posts publish
      filter: (page) =>
        !page.includes('/features/ordinary-monuments-linen-texture') &&
        !page.includes('/features/visual-democracy-in-flat-ink')
    })
  ],
  build: {
    assets: '_astro'
  }
});
