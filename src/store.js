const brand = "Véraine";
const clothing = ["XS", "S", "M", "L", "XL"];
const shoes = ["36", "37", "38", "39", "40", "41"];
const collection = [
  ["Colette Cardigan", "Knitwear", 3199, 3999, clothing, "Vermilion"],
  ["Margot Tote", "Accessories", 2799, 3499, ["Small", "Large"], "Oxblood"],
  ["Alice Pullover", "Knitwear", 2399, 2999, clothing, "Ivory"],
  ["Odette Hoops", "Jewellery", 799, 999, ["Pair"], "Gold"],
  ["Camille Boots", "Shoes", 4899, 6999, shoes, "Cognac"],
  ["Iris Silk Scarf", "Accessories", 899, 1499, ["Square"], "Bordeaux"],
  ["Manon Jacket", "Clothing", 4199, 5999, clothing, "Espresso"],
  ["Lucie Vase", "Homeware", 699, 999, ["20 cm"], "Chalk"],
  ["Lou Wool Coat", "Clothing", 5499, 7999, clothing, "Olive"],
  [
    "Aline Jeans",
    "Clothing",
    1999,
    2499,
    ["26", "28", "30", "32", "34"],
    "Indigo",
  ],
  ["Inès Pendant", "Jewellery", 999, 1299, ["45 cm"], "Gold"],
  ["Anaïs Blouse", "Clothing", 1799, 2999, clothing, "White"],
  ["Rose Flats", "Shoes", 2199, 2999, shoes, "Cherry"],
].map(([name, category, price, mrp, sizes, colour], id) => ({
  id,
  name,
  category,
  price,
  mrp,
  sizes,
  colour,
  discount: Math.round(100 * (1 - price / mrp)),
}));
const money = (n) => "₹" + n.toLocaleString("en-IN");
const offers = [
  ["BIENVENUE", "A little welcome", 499, 75],
  ["EDIT15", "The winter edit", 999, 300, 15],
  ["MERCI", "A gift from us", 1999, 350],
  ["ATELIER20", "Atelier privileges", 3499, 950, 20],
  ["MAISON", "The complete wardrobe", 5999, 1200],
  ["NOEL", "Festive special", 499, 100, 0, "2025-12-25"],
].map(([code, title, min, cap, percent, expiry = "2028-12-31"]) => ({
  code,
  title,
  min,
  cap,
  percent,
  expiry,
}));
function deals(subtotal, now = Date.now()) {
  return offers
    .map((o) => {
      const reason =
        now > Date.parse(o.expiry + "T23:59:59.999+05:30")
          ? "Offer expired"
          : subtotal < o.min
            ? "Add " + money(o.min - subtotal) + " more to unlock"
            : "";
      const saving = o.percent
        ? Math.min(o.cap, Math.round((subtotal * o.percent) / 100))
        : o.cap;
      return { ...o, reason, saving };
    })
    .sort((a, b) => b.saving - a.saving);
}
function quote(bag, code) {
  let mrp = 0,
    subtotal = 0,
    count = 0;
  for (const { id, qty } of bag) {
    mrp += collection[id].mrp * qty;
    subtotal += collection[id].price * qty;
    count += qty;
  }
  const coupon = deals(subtotal).find((o) => o.code === code && !o.reason);
  const delivery = count && subtotal <= 999 ? 49 : 0;
  const saving = coupon?.saving || 0;
  return {
    mrp,
    subtotal,
    count,
    coupon,
    delivery,
    saving,
    total: subtotal - saving + delivery,
  };
}
function mergeLine(bag, line) {
  const match = bag.find((i) => i.id === line.id && i.size === line.size);
  if (match) match.qty += line.qty;
  else bag.push({ ...line });
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem("veraine-v1"));
    if (
      Array.isArray(data?.likes) &&
      data.bag.every(
        (i) =>
          collection[i.id]?.sizes.includes(i.size) &&
          Number.isSafeInteger(i.qty) &&
          i.qty > 0,
      )
    )
      return data;
  } catch {}
  return { bag: [], likes: [], code: "" };
}
if (typeof module !== "undefined") module.exports = { quote, mergeLine, deals };
