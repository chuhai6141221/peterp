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
