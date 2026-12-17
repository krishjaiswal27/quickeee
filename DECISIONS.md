# Design and engineering notes

## From window display to checkout

The opening pairs a grid of gift details with one full-height portrait. The portrait leads to the collection. The mosaic filters the shop to pieces below ₹1,500. On phones the portrait comes first so the model and lettering stay legible. The ivory background (#FFFCF8) comes from the reference. Burgundy marks savings and saved pieces.

After browsing, the layout quiets down. A fixed mobile payment button keeps the amount in reach while the shopper enters details. A failed payment leaves the address, products and discount available for another attempt.

## How the numbers stay consistent

- `src/store.js` keeps the catalogue, offers, line merging and price calculation together. A line is identified by product and variant. Switching to a size already in the bag combines quantities.
- `quote` computes the sale subtotal once. Delivery is ₹49 through ₹999 and free from ₹1,000. Eligibility uses the pre-coupon sale subtotal, so accepting a discount cannot increase shipping. Empty bags cost zero.
- Percentage offers round to the nearest rupee and respect the cap. Eligible offers are sorted by actual savings. Expiry uses the end of the stated day in India. Dropping below a threshold removes the code.
- `src/app.js` renders the shop, bag and coupons. Browser storage holds only the bag, wishlist IDs and coupon code. Prices are recomputed on render.
- `src/checkout.js` keeps demo addresses in memory and limits card acceptance to test values. The processing dialog blocks repeat submissions. Success moves the lines to an in-memory receipt and clears the active bag immediately to prevent duplicate orders.

## Trade-offs and next steps

Rendering HTML from a small data set keeps the code easy to follow. Rebuilding large sections can move keyboard focus after a quantity or wishlist change. A larger catalogue would benefit from targeted DOM updates, URL-backed filters and focus restoration. The current receipt is temporary, so save it before refreshing.

For a real store, pricing, stock, coupon expiry and order creation would need server verification. Payment details would go through hosted payment fields. Product imagery would be replaced with verified photos of the actual inventory.
