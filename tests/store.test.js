const test = require("node:test");
const assert = require("node:assert/strict");
const { quote, mergeLine, deals } = require("../src/store");
test("delivery uses sale subtotal before coupons", () => {
  assert.equal(quote([]).total, 0);
  const bag = [{ id: 10, qty: 1 }];
  assert.equal(quote(bag, "EDIT15").total, 898);
  bag.push({ id: 7, qty: 1 });
  assert.equal(quote(bag, "EDIT15").delivery, 0);
});
test("caps, expiry and eligibility", () => {
  const bag = [{ id: 0, qty: 1 }];
  assert.equal(quote(bag, "EDIT15").saving, 300);
  assert.equal(quote(bag, "NOEL").saving, 0);
  assert.equal(quote(bag, "MAISON").saving, 0);
  assert.ok(deals(5000, Date.UTC(2029, 1)).every((o) => o.reason));
});
test("merge only matching sizes", () => {
  const bag = [];
  for (const size of ["S", "M", "S"]) mergeLine(bag, { id: 0, qty: 1, size });
  assert.deepEqual(
    bag.map((i) => i.qty),
    [2, 1],
  );
  assert.equal(quote(bag, "MAISON").total, 8397);
});
