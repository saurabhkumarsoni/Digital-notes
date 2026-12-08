import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const apiUrl = process.env.API_URL?.trim().replace(/\/+$/, '');

if (!apiUrl) {
  console.log('[set-env] API_URL not set; keeping committed environment.prod.ts');
  process.exit(0);
}

if (!/^https?:\/\/[^\s'"`]+$/.test(apiUrl)) {
  console.error(`[set-env] API_URL must be an http(s) URL, got: ${apiUrl}`);
  process.exit(1);
}

const target = fileURLToPath(new URL('../src/environments/environment.prod.ts', import.meta.url));
writeFileSync(
  target,
  `// Overwritten at build time by scripts/set-env.mjs when API_URL is set.
export const environment = {
  production: true,
  apiUrl: ${JSON.stringify(apiUrl)},
};
`,
);
console.log(`[set-env] apiUrl = ${apiUrl}`);
