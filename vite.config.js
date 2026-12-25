import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

// The home page is the redesign in design/site-draft (plain HTML, no React).
// After the build, the React app moves to app.html and the redesign becomes
// index.html. vercel.json sends every other address (/pickleball, /claim,
// /ticket, ...) to app.html. To go back to the old home page, revert the commit
// that added this.
function redesignHome() {
  const src = path.resolve(__dirname, 'design/site-draft');
  const out = path.resolve(__dirname, 'build');
  const skip = new Set(['vercel.json', 'font-preview.html', 'hero-preview.html', 'site-mockup-4.html', 'site-mockup-4-home.png', 'site-mockup-5.html']);
  return {
    name: 'redesign-home',
    apply: 'build',
    closeBundle() {
      fs.renameSync(path.join(out, 'index.html'), path.join(out, 'app.html'));
      for (const name of fs.readdirSync(src)) {
        if (skip.has(name) || name.startsWith('.')) continue;
        if (fs.existsSync(path.join(out, name))) {
          throw new Error(`design/site-draft/${name} would overwrite a file in the build`);
        }
        fs.cpSync(path.join(src, name), path.join(out, name), { recursive: true });
      }
      const page = path.join(out, 'index.html');
      const html = fs.readFileSync(page, 'utf8');
      const head =
        '<title>Boiler Blockchain</title><link rel="icon" href="/favicon.ico"><meta name="description" content="Boiler Blockchain - Purdue\'s premier blockchain and cryptocurrency organization. Join us to learn, build, and innovate in the Web3 space.">';
      const live = html
        .replace(/<title>[^<]*<\/title>/, () => head)
        .replace(/<meta name="claude:search"[^>]*>/, '');
      if (!live.includes(head)) throw new Error('design/site-draft/index.html has no <title>');
      fs.writeFileSync(page, live);
    },
  };
}

export default defineConfig({
  plugins: [react(), redesignHome()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'build',
    // Anything larger than this stays a separate request instead of being
    // inlined as a base64 data URI. CRA's default inlining is what put
    // multi-megabyte images into the JS bundle.
    assetsInlineLimit: 4096,
  },
});
