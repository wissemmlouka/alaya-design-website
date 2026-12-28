import { defineConfig } from 'astro/config';
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://alaya-design.example', base: process.env.BASE_PATH || '/',
  trailingSlash: 'always', build: { inlineStylesheets: 'always' }, devToolbar: { enabled: false },
  prefetch: false,
});
