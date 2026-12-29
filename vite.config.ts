import { defineConfig } from 'vitest/config';
import { staticProfile } from './src/static-html.ts';
import vercel from './vercel.json' with { type: 'json' };

const headers = Object.fromEntries(
  vercel.headers.flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
);

export default defineConfig({
  // Keep fonts as files: the Content-Security-Policy does not allow data: URIs.
  build: { assetsInlineLimit: 0 },
  // `npm run preview` sends the same headers as production.
  preview: { headers },
  plugins: [
    {
      name: 'static-profile',
      transformIndexHtml: (html) => html.replace('<!--static-profile-->', () => staticProfile()),
    },
  ],
});
