import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  outDir: 'dist',
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  sourcemap: true,
  clean: true,
  // esbuild hoists the bundled chunks above src/server.ts's own imports, so
  // `env` (which snapshots process.env at module init) would be evaluated
  // BEFORE dotenv ran — leaving MONGODB_URI empty in production.
  // Prepending the banner forces dotenv to load first.
  banner: { js: "import 'dotenv/config';" },
  // tsup externalises package.json dependencies, so native/heavy modules
  // (puppeteer, mongoose, pdf-parse) are required at runtime instead of bundled.
});
