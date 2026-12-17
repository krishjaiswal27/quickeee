# Véraine — The Winter Collection

[Live demo](https://krishjaiswal27.github.io/quickeee/) · [37-second checkout walkthrough](docs/walkthrough.webm) · [Engineering decisions](DECISIONS.md)

Véraine is a responsive fashion storefront built by Krish Jaiswal for the Quickeee engineering assignment. Try the full shopping flow from a 13-piece winter collection to a printable receipt. All payments are simulated.

![Véraine homepage with the Gift Guide and Winter in Paris collections](docs/1440-home.jpg)

## Features

- Search, filter and sort the collection. Save favourites and revisit them after a refresh.
- Choose sizes and adjust quantities. Changing to a size already in the bag merges the two lines.
- Compare coupons by actual savings and see the delivery fee before checkout.
- Try UPI, card, net banking or cash on delivery. Retry a declined payment without rebuilding the bag.

## Tech stack

The storefront uses HTML, CSS and vanilla JavaScript with local WebP images. Browser local storage keeps the bag, wishlist and selected coupon. Addresses and receipts stay in memory until you refresh. Node.js and Playwright are used only for testing.

## Run locally

Open `index.html` directly in Chrome or Edge, or run the following command from the repository root for consistent browser storage.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000). No build step, backend or API keys are required.

## Try the flow

1. On the homepage, choose Winter in Paris, open the Colette Cardigan, select M and add it. Refresh and reopen the bag.
2. Open coupons. Try `NOEL` for an expired offer, then `MERCI` for ₹350 off. The ₹3,199 cardigan now costs ₹2,849 with free delivery.
3. At checkout, select UPI and try `fail@upi`, then `demo@upi` to retry. The bag stays intact on failure. The receipt can be printed or saved as a PDF.
4. For a card demo use `4111 1111 1111 1111`, a future expiry, `123` and a fictional name. The form also lists Mastercard and RuPay test numbers. Never enter real credentials. No payment is sent.
5. Try the ₹999 Inès Pendant by itself for paid delivery, or the Lou Wool Coat for the cash-on-delivery limit.

## Screens

| View | Desktop | Mobile |
| --- | --- | --- |
| home | [1440 px](docs/1440-home.jpg) | [375 px](docs/375-home.jpg) |
| listing | [1440 px](docs/1440-listing.jpg) | [375 px](docs/375-listing.jpg) |
| bag | [1440 px](docs/1440-bag.jpg) | [375 px](docs/375-bag.jpg) |
| coupons | [1440 px](docs/1440-coupons.jpg) | [375 px](docs/375-coupons.jpg) |
| checkout | [1440 px](docs/1440-checkout.jpg) | [375 px](docs/375-checkout.jpg) |
| success | [1440 px](docs/1440-success.jpg) | [375 px](docs/375-success.jpg) |

## Tests

Run `node --test tests/store.test.js` on Node 22 or newer for pricing, variant merging and coupon rules. For browser tests install Playwright with `npm install --no-save --package-lock=false playwright` and run `node tests/browser.cjs` with Google Chrome installed. This regenerates the screenshots in `docs/`. The script exercises 360, 375, 768, 1024 and 1440 px widths.

## Credits

The supplied Sézane reference informed the editorial composition. The Véraine brand, products and offers are fictional. Campaign and product imagery was generated for this prototype with OpenAI image generation. AI assistance was used for implementation, documentation and testing.
