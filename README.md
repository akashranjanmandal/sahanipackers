# Sahani Packers and Movers: website showcase

Next.js frontend only (no backend, no database). Builds to plain static files.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # writes the site to ./out

Deploy: upload everything inside `out/` (including the hidden `.htaccess`) to Hostinger `public_html`.

- Cities: `lib/cities.ts` (each city gets its own SEO page at /packers-and-movers/<city>/)
- Sample prices and trucks: `lib/pricing.ts` (replace with real rates before launch)
- Phone numbers: `lib/site.ts`
- Map: OpenStreetMap tiles, Photon search, OSRM routing (free demo services, fine for a showcase, not for production traffic)
- `_archive/` holds the two earlier static versions and is not part of the build.
