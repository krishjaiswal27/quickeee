# Véraine

A winter boutique by Krish Jaiswal for the Quickeee engineering assignment. Browse 13 pieces, save favourites, combine sizes in a bag, compare offers and complete a simulated payment.

![Véraine winter campaign](docs/1440-home.jpg)

[Watch the 67-second walkthrough](docs/walkthrough.webm) · [Design and engineering decisions](DECISIONS.md)

## Run locally

Open `index.html` in Chrome or Edge. For consistent local storage across reloads, serve the repository root from VS Code's terminal with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). No build, application dependencies, keys or backend.

The storefront uses HTML, CSS, vanilla JavaScript and local WebP images. A small static catalogue made a browser-only build practical. Native dialogs, forms and radio groups handle keyboard interactions.

## Try the flow

1. Choose Winter in Paris, open the Colette Cardigan, select M and add it. Refresh and reopen the bag.
2. Open coupons. Try `NOEL` for an expired offer, then `MERCI` for ₹350 off. The ₹3,199 cardigan now costs ₹2,849 with free delivery.
3. At checkout, try `fail@upi`, then `demo@upi` to retry. The bag stays intact on failure. The receipt can be printed or saved as a PDF.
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

## Publish

Push this folder as the repository root. For GitHub Pages, use **Settings → Pages → Deploy from a branch → main → / (root)**. All paths are relative. Test the published URL in a private window before sharing.

## Credits

The supplied Sézane reference informed the editorial composition. The Véraine brand, products and offers are fictional. Campaign and product imagery was generated for this prototype with OpenAI image generation. AI assistance was used for implementation, documentation and testing.
