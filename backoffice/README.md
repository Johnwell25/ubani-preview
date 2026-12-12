# UBANI Business Suite — back office prototype

Design prototype of the UBANI back office (POS, ERP, CRM, finance and admin), for testing and review. Not the production app.

Every name, number, order and customer in these screens is sample data.

## What is here

- `ubani.css` — the shared theme: colours, type, spacing, tables, popups and phone layouts.
- `screens/` — one file per screen (`*.dc.html`), plus `canvas.json`, which lays them out on the design canvas.
  - `Nav.dc.html` — the sidebar and phone header, shared by every screen.
  - `Main` Overview · `Notifications` · `SignIn`
  - `Pos` Point of Sale · `PosClose` cash register · `Orders` · `Returns` · `Availability` online store · `Promotions`
  - `Customers` · `Email` marketing
  - `Product` products and labels · `Inventory` · `Fulfil` fulfilment · `PhoneFulfil`, `PhoneOrder` packing on a phone
  - `Money` finance · `Reports`
  - `Team` · `Roles` permissions · `Audit` logs · `Integrations` · `Settings`
  - `Modules`, `Functions`, `Data` — the module map, server functions and data model for the build
  - `Ph*` and `Ip*` — phone (390 × 844) and iPad (820 × 1180) previews of each screen

## How to open it

The `.dc.html` files are design-canvas source and need the canvas viewer to run. They do not open as plain web pages. To test them, use the UBANI back office canvas on claude.ai. Press Play on any frame to tap through it.

## Rules carried into the build

- Website content stays on GitHub; there is no CMS in the back office.
- Promotion codes are created and managed in Stripe; the back office shows them read-only.
- Roles: Owner, Manager, Sales, Stock, Marketing. The server checks every action.
- Modules marked "Soon" stay switched off until they are built.
- One location for now; the location picker returns when a second location opens.
