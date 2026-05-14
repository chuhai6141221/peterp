# Coatly Pet Grooming Booking Prototype

A dependency-free static prototype for a U.S.-market pet grooming appointment product.

## Run

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

Customer booking page:

```text
http://localhost:8000/book.html
```

Platform admin console:

```text
http://localhost:8000/admin.html
```

## Cloudflare Data Layer

The static app can be deployed on Cloudflare Pages. The project now also includes a Cloudflare Pages Functions API and D1 database schema for the production data layer.

Create the D1 database:

```bash
npx wrangler d1 create peterp-production
```

Copy `wrangler.example.toml` to `wrangler.toml`, then replace the D1 database IDs with the values returned by Cloudflare:

```bash
cp wrangler.example.toml wrangler.toml
```

Apply the schema:

```bash
npx wrangler d1 migrations apply peterp-production --remote
```

In Cloudflare Pages, add a D1 binding named `DB` for both Preview and Production. The current API surface is:

```text
GET    /api/health
POST   /api/shops
GET    /api/shops/:shopId/bootstrap
GET    /api/shops/:shopId/services
POST   /api/shops/:shopId/services
GET    /api/shops/:shopId/clients
POST   /api/shops/:shopId/clients
GET    /api/shops/:shopId/bookings
POST   /api/shops/:shopId/bookings
PATCH  /api/shops/:shopId/bookings/:bookingId/status
```

The browser app still keeps the existing `localStorage` prototype path until the UI is migrated to these APIs.

For local API testing with D1, run Pages through Wrangler instead of Python's static server:

```bash
npx wrangler pages dev . --d1 DB=<your-d1-database-id>
```

## Included

- Owner dashboard
- Platform admin console for shops, billing, support tickets, and plan controls
- Shop login, shop switching, and local tenant data isolation
- New shop onboarding flow
- Appointment creation
- Schedule board
- Public customer booking page with configurable hero image
- Editable client profiles with notes, removal, and multiple pets
- Fuzzy client and pet search with booking autofill
- Service history with date, time, client, and pet filters
- Customer SMS reminder consent and reminder queue prototype
- Manual appointment status changes
- Service menu
- Booking page preview, copy, deposit, and availability settings
