# Divine AutoCare website

Static marketing website for Divine AutoCare, owned by `divineautocaretx`.

## Deploy from the Divine account

1. Sign in to Vercel using the Divine account and connect its GitHub account.
2. Import `divineautocaretx/Divineautocaretx.com`.
3. Leave the root directory at the repository root (`./`).
4. Use framework preset **Other**, build command **npm run build**, and output directory **dist**. These settings are already in `vercel.json`.
5. Deploy the `main` branch. No environment variables, API keys, database, or paid integration are required.
6. Verify the generated Vercel URL before adding `divineautocaretx.com` and `www.divineautocaretx.com` in the project's Domains settings. Use the DNS records Vercel provides for this project.

Future GitHub pushes to the configured production branch deploy through Vercel's Git integration. No separate GitHub Actions deployment workflow or Vercel token is needed. Vercel account permissions and the initial hosted deployment must be verified after import.

## Development

Use Node.js 22 or later:

```sh
npm run build
python3 -m http.server 8765 --directory dist --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. The Python server serves physical `.dc.html` pages; the short aliases in `vercel.json` are provided by Vercel.

Edit `Home.dc.html` for the homepage; the build copies it to `dist/index.html`. Other customer pages use the shared `SiteNav.dc.html` and `SiteFooter.dc.html` components. The build validates local links and includes only the customer-facing pages and required runtime files. Original design exports and the old generic template remain available in Git history; unused exports are not deployed.

## Current integrations

- **Booking:** customers call **281-745-7621**. Service selection is informational; there is no online submission, appointment storage, payment, or confirmation workflow. The export's simulated success form was removed to prevent lost bookings.
- **Member support:** phone support for schedule changes. No account login or scheduling provider is connected.
- **Reviews:** Google and Yelp business-search links. Replace with verified direct business/review URLs when available.
- **Images:** the export had empty editable photo widgets and no relevant automotive photographs. Production uses the supplied design's typography and dark backgrounds without editor controls.
- **Runtime:** React 18.3.1 and React DOM 18.3.1 are served from `vendor/`, with original integrity hashes and MIT licenses. Google Fonts is optional; local font fallbacks are defined. The design runtime supports optional JSX/Babel imports, but this site does not use them.

The business phone number, services, prices, service areas, and warranty/licensing copy come from the supplied export. The repository preparation does not independently verify those business claims.

## Hosting checks after import

Check the homepage, service navigation, booking phone link, mobile menu, service-area directory and one area page, and the custom 404 page. Confirm the final domain's HTTPS and redirects after DNS setup. This repository does not create or link a Vercel project automatically.
