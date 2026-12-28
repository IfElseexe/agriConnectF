# AgriConnect web app

Farmers list their harvest, an admin approves it, and buyers find it, ask questions, order and pay on delivery. This is the website, built with Angular 20. It needs the [AgriConnect API](https://github.com/IfElseexe/agriConnect).

| Farmer | Buyer | Admin |
| --- | --- | --- |
| List products with a photo, price and stock | Browse the shop in rows, search by crop, category or state | Approve, reject or take down products |
| Accept, ship or decline orders | Order from several farmers in one checkout | See all orders and settle problems |
| Compare market prices, see earnings | Confirm delivery or report a problem | Suspend or remove users, post announcements |

Anyone can browse the shop. Signing in is only needed to buy, chat or sell, and the product someone picked before signing in goes into their cart.

Everyone gets messages, account settings, light and dark colours, and a phone layout.

## Run it on your computer

You need Node 22.12 or newer.

1. Start the API on port 5000 (see its README).
2. In this folder run `npm install`, then `npm start`.
3. Open http://localhost:4200.

`npm start` passes `/api` on to `localhost:5000`, set in `proxy.conf.json`.

## Test and build

- `npm test` opens Chrome and re-runs the tests as you edit. Use `npm test -- --watch=false --browsers=ChromeHeadless` for a single run.
- `npm run build` writes the site to `dist/agriConnect/browser`.

## Deploy

The site is hosted on Vercel, which builds every push to `main` using `vercel.json`. The address of the API is in `src/environments/environment.ts`. Change it there if the API moves.

To create an admin, see the API's README. Admins can't sign up through the website.

## Where things are

- `src/app/core`: session, API calls, cart, inbox and route guards
- `src/app/ui`: shared pieces such as cards, badges, dialogs and the chart
- `src/app/layout`: `store` around the shop for visitors and buyers, `shell` (the sidebar) for farmers and admins
- `src/app/core/shelves.ts`: the sections of the shop front
- `src/app/pages`: one folder for each side, plus `shared` for orders, messages and account
- `src/styles.scss`: colours, type and common styles
