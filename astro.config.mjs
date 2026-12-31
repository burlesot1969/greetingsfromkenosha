import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://greetingsfromkenosha.com',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      // Exclude unlisted Feature 02 until Substack Part 1 publishes
      filter: (page) => !page.includes('/features/ordinary-monuments-linen-texture')
    })
  ],
  build: {
    assets: '_astro'
  }
});
