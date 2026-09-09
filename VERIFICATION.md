# Deployment preparation verification

Verified locally on September 9, 2026 against the generated `dist/` output.

- `npm run build` passes and checks the published pages' local links and shared component files.
- All 13 customer pages rendered at 390px and 1440px widths: 26 successful page checks.
- Browser checks found no JavaScript errors, failed resource requests, unresolved template expressions, or horizontal overflow.
- 123 internal URLs discovered during that crawl returned HTTP 200, including service-area and booking-intent links.
- The service-area directory rendered all 97 communities; Sugar Land's page rendered its matching heading and local content.
- Mobile menu opens and closes. Booking intent from the URL selects the correct service, and switching to Full Detail updates the heading and selected-service text.
- Booking has no submission form or simulated success state. Its booking link is `tel:2817457621`; no phone call was placed during testing.
- Visual checks covered 390px, 1024px, and 1440px. The tablet navigation breakpoint was adjusted to prevent cramped multiline desktop labels, and the shared navigation was rechecked at 1024px and 1440px.
- React and React DOM were downloaded at the export's original pinned versions and checked against the original SHA-384 integrity hashes before being bundled locally.
- JavaScript syntax and `git diff --check` pass.

## Still requires the Divine Vercel account

The GitHub repository is prepared for import. No Vercel project was created or linked during this preparation. The first Vercel build, hosted redirects/short aliases/custom 404 handling, domain/DNS/HTTPS, and automatic deployment from GitHub must be checked after the owner imports the repository. The local Python server used for the browser checks serves the physical HTML files and does not emulate Vercel routing.

Online scheduling, form delivery, payments, member authentication, and direct Google/Yelp business-profile IDs are not configured. Phone booking is the current customer path. Business claims and pricing are inherited from the supplied export.
