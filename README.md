# LOUVE — Maison de Beauté

React + Vite luxury beauty storefront prototype with Mongolian UI, burgundy/rose/ivory/espresso themes, editorial photography, product discovery, shade selection, product details, persistent guest wishlist and cart, gift builder, beauty quiz, and **demonstration-only** checkout.

## Local development

Requires Node.js 20+.

```bash
npm install
npm run dev
npm run build
```

## Brand

- Burgundy `#491D29`
- Dusty Rose `#C88F9D`
- Soft Pink `#F1DCE0`
- Ivory `#F8F4EF`
- Espresso `#211D1E`

Typography: Cormorant Garamond (Latin headings), Noto Serif (Cyrillic headings), Manrope (UI).

## Important production notes

- This is a **frontend prototype**. Authentication, newsletter, QPay, real orders, inventory, delivery, and backend checkout are **not connected**. The checkout explicitly confirms no real order or payment occurred.
- Prices, discounts and descriptions in `src/data.js` are example values. Do not present them as verified inventory or launch unconfirmed promotions.
- The two local `.webp` assets in `public/images` were supplied in the design conversation as references. Confirm their rights and replace with licensed LOUVE-owned imagery before a public launch.
- Additional photos in `src/data.js` are demonstrative remote Unsplash image URLs and **have not been verified as exact matches or approved product photographs**. Replace with audited, licensed, per-product images. The app displays a styled fallback if an image fails.
- Theme, guest wishlist and cart use `localStorage`; no sensitive payment information is stored.
- When a shade-specific image does not exist, the Shade Studio shows a separate swatch instead of pretending the photo color changes.
- Google-hosted fonts have fallback stacks; for production self-host properly licensed font files and audit Cyrillic glyph coverage.
- Image remote URLs are a temporary demo dependency; production images should be stored locally/CDN with verified provenance and responsive sizes.

## Manual QA targets

Test widths 320, 375, 390, 768, 1024, 1440 and 1920px; verify light/dark text contrast, keyboard focus and Escape dismissal, product filters, wishlist, cart quantities, shade variants, gift builder, demo checkout, and reduced-motion handling.

## Architecture

`src/App.jsx`: storefront and interactive React components. `src/data.js`: replaceable illustrative catalog. `src/styles.css`: semantic tokens and responsive editorial styling. `public/images`: provided campaign reference photography.

## 3D studio

Procedural Three.js tumbler with 6 colors, 3 finishes, custom Unicode name, dynamic sample pricing, save/share URL, camera presets, explode view, lighting modes and PNG export. This is an interactive prototype, not a live ordering/payment system. Run `npm install` then `npm run dev`. Run `npm run build` to verify.
