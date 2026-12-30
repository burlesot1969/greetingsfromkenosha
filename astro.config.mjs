import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://greetingsfromkenosha.com',
  output: 'static',
  trailingSlash: 'never',
  integrations: [sitemap()],
  build: {
    assets: '_astro'
  }
});
