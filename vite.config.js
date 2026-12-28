import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

// The home page is a plain HTML page from design/site-draft (no React).
// After the build, the React app moves to app.html and HOME becomes index.html.
// vercel.json sends every other address (/pickleball, /claim, /ticket, ...) to
// app.html.
// HOME is the shirt design, made by `node design/shirt-build/build.mjs`.
// To go back to the design before it, set HOME to 'index.html'.
const HOME = 'site-mockup-5.html';
const SITE = 'https://www.boilerblockchain.org/';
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
      const html = fs.readFileSync(path.join(src, HOME), 'utf8');
      const head =
        '<title>Boiler Blockchain</title><link rel="icon" href="/favicon.ico"><meta name="description" content="Boiler Blockchain - Purdue\'s premier blockchain and cryptocurrency organization. Join us to learn, build, and innovate in the Web3 space.">' +
        // What shows when the link is shared.
        '<meta property="og:type" content="website"><meta property="og:site_name" content="Boiler Blockchain"><meta property="og:title" content="Boiler Blockchain">' +
        '<meta property="og:description" content="Purdue’s premier blockchain organization. Building the next generation of engineers, researchers, and founders.">' +
        `<meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}share-train.png">` +
        '<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
        '<meta property="og:image:alt" content="Boiler Blockchain, with a purple train pulling blocks into the sunset">' +
        // iMessage plays this in the link preview (made by design/shirt-build/share-loop.py).
        `<meta property="og:video" content="${SITE}share-train.mp4"><meta property="og:video:secure_url" content="${SITE}share-train.mp4">` +
        '<meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="1200"><meta property="og:video:height" content="630">' +
        `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}share-train.png">`;
      const live = html
        .replace(/<title>[^<]*<\/title>/, () => head)
        .replace(/<meta name="claude:search"[^>]*>/, '');
      if (!live.includes(head)) throw new Error(`design/site-draft/${HOME} has no <title>`);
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
