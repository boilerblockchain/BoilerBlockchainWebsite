# Website redesign handoff

## Read this first

**The design is bad. The content and structure are right.** All the information needed is in the draft, placed where I want it. Your job is the design.

**Do not change the wording.** The phrases are accurate. They could use more calls to action and aspirational language, but that is a later problem. Focus on design only.

## What to do

1. **Redo the visual design.** Keep the content and where it sits.
2. **Change the font.** The draft uses Inter Tight (with JetBrains Mono loaded alongside). Replace it.
3. **Make it render properly on mobile.** Check every page and popup on a real phone, not only a narrow browser window.

**Reference I like:** [Blockchain at Berkeley](https://blockchain.studentorg.berkeley.edu/).

## Structure to keep

- **Internal dev:** their page is dedicated to project writeups. The draft has a Development page (internal projects, external projects, hackathons) and a starting `#projects` page to work from.
- **Operations:** has a Proof of Work section (events, with a popup of photos and posts for each), then Partners.
- Other pages: Home, DeFi, Education, About, Join.

## Where things are

- Draft: `design/site-draft/index.html`, with styles in `themes/unfold.css` and behavior in `themes/unfold.js` (static, hash routes). Open `index.html` in a browser.
- Branch: `website-redesign`. Nothing here is part of the live site.
- Commentable copy: https://claude.ai/artifact/JRbPkmGpuUVx18ugNu73HL
- Preview deploy: https://boiler-blockchain-redesign.vercel.app
- Earlier decisions: `design/README.md`. Its font and style notes describe the current draft, so the notes above take priority.

## Also open

- Education page says details for Spring 2027 are coming soon.
- The draft has not been built into `src/` yet.
- **Do not change the pickleball tournament** (https://www.boilerblockchain.org/pickleball). It stays static, as it is. It shares the theme, nav and footer with the rest of the site, so give it its own copy of the current styles before building the redesign.
