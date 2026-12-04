# Унана — children's fashion storefront

Frontend v1 for the future Supabase + Vercel commerce platform. React + Vite. Mongolian storefront, lavender editorial design, fabric-inspired opening, scroll motion, variant-based cart, wishlist, filters, product viewer, size finder, outfit builder, gift preview, checkout and admin UI preview.

## Run
    npm install
    npm run dev
    npm test
    npm run build

## Deployment
Import the repository/feature branch in Vercel (Vite, dist). Vercel uses root base. For existing GitHub Pages, set UNANA_PAGES=1 at build time; the old Pages workflow is not the intended production pipeline. This branch does not provision or deploy anything.

## Scope & truthful demo behavior
- Products, prices, stocks, order examples and all business policies are illustrative. Checkout does not accept payments, transmit contact information, or create an order. Admin views are previews, not authenticated administration. Cart and favorites persist on this device only.
- Editorial reference photos come from free-stock Pexels pages, listed below. They are **not verified supplier/catalog photos**, nor proof that models endorse the brand. Before public launch replace them with approved owned/supplier images and verify permissions and releases for intended commercial use. No external image bytes were downloaded or checked in; the demo uses Pexels CDN URLs and a graceful fallback.
- The product viewer can play an ordered sequence of at least 24 genuine angle photos from product.spinFrames. No true spin sequence was supplied; current products have normal galleries, never fake 360° views. Later extend media schema for GLB.
- CSS perspective fabric opening is a lightweight visual effect, not a cloth-physics simulation. Respects reduced motion and is skippable.
- Size suggestions use sample height labels, not verified garment measurements.

## Backend handoff
src/data.js is the replaceable catalog source; src/commerce.js isolates cart math and sample inventory validation. Replace catalog and variant lookups with typed Supabase queries. Enforce inventory, price and order logic on the server via transactions. Never trust the demo cart quantities or totals. Implement RLS, role-based auth, server-side checkout, payment verification and audited admin actions before launch.

## Image sources (editorial reference)
Pexels pages (photo IDs): 5559998, 5559990, 5559988, 5560017, 5559989, 5559993, 5560770, 5561136 (Amina Filkins); 17713240 (Elina Volkova); 2565272 (Lisa Fotios); 9810137 (Vera Mezenkova); 27112918 (Zeynep Öngel); 7849073 (Vika Glitter); 19163668 (Adedayo Agboola); 10971276 (medinegurbet); 7671068 (Anastasia Shuraeva). See https://www.pexels.com/license/ and each photo's source page.

## Review
Run build/test and manually check 320, 390, 768, 1440px screens, reduced-motion mode, keyboard navigation, product search, size selection, out-of-stock, cart quantity limits, persistence, galleries and preview checkout. Do not use this frontend as a real store until backend, assets and policies have been verified.

## Living Storybook rebuild
The same React commerce components and sample catalog remain. The desktop scene uses one lazy-loaded Three.js renderer and a reversible native scroll controller (no R3F/GSAP duplication). The turning page integrates a changing tangent around an anchored spine; chapter controls remain HTML. The book uses lightweight canvas preview textures during turns, not full DOM rasterization. On small viewports the book uses a portrait CSS turn, and reduced-motion/WebGL errors use flat semantic paper spreads. Product catalog, filters and studio tools open through existing drawers; no backend was added. Sale chapter shows an empty state until verified original prices are supplied. The logo is local; catalog photos remain reference images. Existing admin preview is accessible through the account panel. Three.js is pinned to 0.170.0. 

Run npm test and npm run build. Manual verification still required: book page alignment, lighting, texture CORS, scrolling and reverse scrolling, 320/390/768/1024/1440 widths, keyboard/focus return, context-loss fallback, real mobile performance and full commerce journeys. No production promotion is authorized.
