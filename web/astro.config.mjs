// @ts-check

import sanity from '@sanity/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import cloudflare from '@astrojs/cloudflare';

const { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } = loadEnv(
    process.env.NODE_ENV ?? 'development',
    process.cwd(),
    '',
);

// https://astro.build/config
export default defineConfig({
  output: 'server',
  integrations: [
      sanity({
          projectId: PUBLIC_SANITY_PROJECT_ID,
          dataset: PUBLIC_SANITY_DATASET,
          useCdn: false,
          apiVersion: '2026-12-18',
      }),
	],

  vite: {
      plugins: [tailwindcss()],
	},

  adapter: cloudflare(),
});