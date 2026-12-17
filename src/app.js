const $ = (selector) => document.querySelector(selector);
const state = load(),
  bag = state.bag,
  modal = $("dialog");
let page = "home",
  category = "All",
  search = "",
  sort = "",
  receipt,
  timer,
  totals;
const categories = [
  "All",
  "Gift Guide",
  ...new Set(collection.map((p) => p.category)),
];
const paths = {
  bag: "M4 7H20L21 22H3Z M8 9V6a4 4 0 0 1 8 0V9",
  heart: "M12 21 3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z",
  search: "M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l7 7",
  menu: "M2 6h20M2 12h20M2 18h20",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const photo = (id) =>
  `<img src="images/${id}.webp" alt="${collection[id].colour} ${collection[id].name}">`;
const options = (items, current) =>
  items
    .map((x) => `<option ${x === current ? "selected" : ""}>${x}</option>`)
    .join("");
const escapeText = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const nav = () =>
  categories
    .map(
      (c) =>
        `<button onclick="shop('${c}')">${c === "All" ? "Shop all" : c}</button>`,
    )
    .join("");
function header() {
  $("header").innerHTML = `
    <button class="mobile" aria-label="Menu" onclick="popup('<nav>'+nav()+'</nav>')">${icon("menu")}</button>
    <button class="logo" onclick="home()">VÉRAINE</button>
    <nav>${nav()}</nav>
    <div class="tools">
      <button aria-label="Search" onclick="findProducts()">${icon("search")}</button>
      <button aria-label="Wishlist" class="${state.likes.length ? "liked" : ""}" onclick="shop('Wishlist')">${icon("heart")}</button>
      <button aria-label="Bag, ${totals.count} item${totals.count === 1 ? "" : "s"}" onclick="go('bag')">${icon("bag")} (${totals.count})</button>
    </div>`;
}
function popup(html) {
  modal.innerHTML =
    `<button class="close" aria-label="Close" onclick="modal.close()">×</button>` +
    html;
  modal.showModal();
}
modal.onclick = (e) => {
  const rect = modal.getBoundingClientRect();
  if (
    !busy &&
    e.target === modal &&
    (e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom)
  )
    modal.close();
};
function message(text, action = "", label = "") {
  clearTimeout(timer);
  $("aside").hidden = false;
  $("aside").innerHTML =
    text + (action ? ` <button onclick="${action}">${label}</button>` : "");
  timer = setTimeout(() => ($("aside").hidden = true), 5000);
}
function render() {
  totals = quote(bag, state.code);
  const removed = state.code && !totals.coupon;
  state.code = totals.coupon?.code || "";
  try {
    localStorage.setItem("veraine-v1", JSON.stringify(state));
  } catch {
    message("This browser cannot save your bag.");
  }
  if (removed) message("Offer removed. Your bag no longer qualifies.");
  if (!bag.length && ["coupons", "checkout"].includes(page)) page = "bag";
  header();
  $("#main").innerHTML = {
    home: listing,
    bag: bagView,
    coupons: couponView,
    checkout: checkoutView,
    success: successView,
  }[page]();
  $("#main").ariaBusy = "false";
  if (page === "checkout") validatePayment();
}
function go(next) {
  modal.close();
  $("aside").hidden = true;
  page = next;
  render();
  $("#main").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function home() {
  category = "All";
  search = sort = "";
  go("home");
}
function shop(c, q = "") {
  category = c;
  search = q;
  go("home");
  $("#catalogue").scrollIntoView();
}
function findProducts() {
  popup(`<h2>Search Véraine</h2><form onsubmit="event.preventDefault();shop('All',this.query.value.trim())">
    <label>Product, colour or category<input autofocus name="query" type="search" required></label>
    <button class="primary">Search</button></form>`);
}
function listing() {
  const products = collection.filter((p) => {
    const matches =
      category === "Wishlist"
        ? state.likes.includes(p.id)
        : category === "Gift Guide"
          ? p.price < 1500
          : category === "All" || category === p.category;
    return (
      matches &&
      [p.name, p.category, p.colour, brand]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });
  if (sort)
    products.sort((a, b) =>
      sort === "Discount"
        ? b.discount - a.discount
        : (a.price - b.price) * (sort === "Price low to high" ? 1 : -1),
    );
  return `<section class="campaign" aria-label="Winter collection">
    <button aria-label="Gift Guide under ₹1,500" class="mosaic" onclick="shop('Gift Guide')">
      ${[4, 7, 2, 3, 1, 5, 6, 11, 12].map(photo).join("")}
      <span>The Gift Guide<small>Shop under ₹1,500</small></span>
    </button>
    <button aria-label="Shop the winter collection" class="cover" onclick="shop('All')">${photo(0)}<span>Winter in Paris<small>Shop the collection</small></span></button>
  </section>
  <section id="catalogue">
    <div class="bar"><h1>${search ? "“" + escapeText(search) + "”" : category === "All" ? "The Winter Edit" : category} <sup>${products.length}</sup></h1>
    <div><select aria-label="Filter category" onchange="shop(this.value)">${options([...categories, "Wishlist"], category)}</select>
    <select aria-label="Sort products" onchange="sort=this.selectedIndex?this.value:'';render()">${options(["Sort by", "Price low to high", "Price high to low", "Discount"], sort)}</select></div></div>
    <div class="grid">${products
      .map(
        (p) => `<article>
      <button class="product" onclick="pick(${p.id})">
        <div class="picture">${photo(p.id)}<b>+</b></div>
        <small>${brand}</small><h3>${p.name}</h3>
        ${money(p.price)} <s>${money(p.mrp)}</s> <em>${p.discount}% off</em>
      </button>
      <button class="heart ${state.likes.includes(p.id) ? "liked" : ""}" aria-pressed="${state.likes.includes(p.id)}" aria-label="Save ${p.name}" onclick="like(${p.id})">${icon("heart")}</button>
    </article>`,
      )
      .join("")}</div>
    ${products.length ? "" : empty(category === "Wishlist" ? "Save your favourites with the heart on each piece." : "No pieces match your search.")}
  </section>`;
}
function empty(text) {
  return `<div class="empty"><h2>${text}</h2><button class="primary" onclick="shop('All')">Browse all pieces</button></div>`;
}
function like(id) {
  if (state.likes.includes(id))
    state.likes = state.likes.filter((x) => x !== id);
  else state.likes.push(id);
  render();
}
function pick(id) {
  const p = collection[id];
  popup(`${photo(id)}<h2>${p.name}</h2>${p.colour} · ${money(p.price)}
  <form onchange="this.querySelector('button').disabled=false" onsubmit="event.preventDefault();add(${id},this.variant.value)">
  <fieldset><legend>Choose a variant</legend>${p.sizes.map((x) => `<label><input type="radio" name="variant" required value="${x}">${x}</label>`).join("")}</fieldset>
  <button class="primary" disabled>Add to bag</button></form>`);
}
function add(id, size) {
  mergeLine(bag, { id, size, qty: 1 });
  modal.close();
  render();
  message(collection[id].name + " added", "go('bag')", "View bag");
}
function summary() {
  const t = totals;
  return `<section class="summary"><h2>Order summary</h2>
    <p>MRP (${t.count} item${totals.count === 1 ? "" : "s"})<span>${money(t.mrp)}</span></p>
    <p>Product discount<span>−${money(t.mrp - t.subtotal)}</span></p>
    <p>Coupon ${state.code}<span>${t.saving ? "−" : ""}${money(t.saving)}</span></p>
    <p>Delivery<span>${t.delivery ? money(t.delivery) : "Free"}</span></p>
    <p class="total">Amount payable <strong>${money(t.total)}</strong></p>
    <em>You’re saving ${money(t.mrp - t.subtotal + t.saving)}</em>
    ${
      page === "bag"
        ? `<button class="primary" onclick="go('checkout')">Checkout · ${money(t.total)}</button>`
        : `<div class="pay"><button id="pay" class="primary" form="payment" disabled>Pay ${money(t.total)}</button></div>`
    }
  </section>`;
}
function back(target, title) {
  return `<button class="link" onclick="go('${target}')">← ${title}</button>`;
}
function bagView() {
  return `<div class="wrap">${back("home", "Continue shopping")}<h1>Shopping bag (${totals.count})</h1>
  ${
    !bag.length
      ? empty("Your bag is empty.")
      : `<div class="split"><section>
    ${totals.delivery ? `<p>Add ${money(1000 - totals.subtotal)} more for free delivery</p>` : ""}
    ${bag
      .map(({ id, size, qty }, i) => {
        const p = collection[id];
        return `<div class="line">${photo(id)}<div><h3>${p.name}</h3>${p.colour} ·
      <select aria-label="Variant for ${p.name}" onchange="resizeItem(${i},this.value)">${options(p.sizes, size)}</select>
      <div class="step"><button aria-label="Decrease quantity" ${qty === 1 ? "disabled" : ""} onclick="bag[${i}].qty--;render()">−</button>${qty}<button aria-label="Increase quantity" onclick="bag[${i}].qty++;render()">+</button></div>
      <button class="link" onclick="removeItem(${i})">Remove</button></div><strong>${money(p.price * qty)}</strong></div>`;
      })
      .join("")}
    <button class="link" onclick="go('coupons')">${state.code ? "Change offer" : "Explore coupons"} →</button>
    ${state.code ? `<button class="link" onclick="applyCode('')">Remove ${state.code}</button>` : ""}
  </section>${summary()}</div>`
  }</div>`;
}
function resizeItem(i, size) {
  mergeLine(bag, { ...bag.splice(i, 1)[0], size });
  render();
}
let removedItem;
function removeItem(i) {
  removedItem = bag.splice(i, 1)[0];
  render();
  message("Piece removed", "undoRemove()", "Undo");
}
function undoRemove() {
  mergeLine(bag, removedItem);
  $("aside").hidden = true;
  render();
}
function couponView() {
  const list = deals(totals.subtotal);
  return `<div class="wrap narrow">${back("bag", "Shopping bag")}<h1>Coupons</h1>
  <p>Bag subtotal · ${money(totals.subtotal)}${state.code ? " · Applied " + state.code : ""}</p>
  <form class="manual" onsubmit="event.preventDefault();applyCode(this.promo.value.trim().toUpperCase())">
  <input aria-label="Coupon code" name="promo" placeholder="Enter a code" required><button class="primary">Apply</button></form>
  <em role="alert" id="error"></em>
  ${["Available", "Unavailable"]
    .map(
      (title, index) => `<h2>${title}</h2>
    ${
      list
        .filter((o) => Boolean(o.reason) === Boolean(index))
        .map(
          (o, i) => `<div class="offer">
      <h3>${o.code} ${!index && !i ? "<em>Best offer</em>" : ""}</h3>
      <p>${o.title} — ${o.percent ? o.percent + "% off up to " + money(o.cap) : money(o.cap) + " off"}</p>
      Minimum ${money(o.min)} · Expires ${o.expiry}
      <div>${o.reason ? `<em>${o.reason}</em>` : `<button class="link" onclick="applyCode('${o.code}')">Apply · Save ${money(o.saving)}</button>`}</div>
    </div>`,
        )
        .join("") || "No offers in this section."
    }`,
    )
    .join("")}</div>`;
}
function applyCode(code) {
  if (page === "coupons") {
    const offer = deals(totals.subtotal).find((o) => o.code === code);
    if (!offer || offer.reason) {
      $("#error").textContent =
        offer?.reason ||
        "Code not recognised. Check the spelling or choose an offer below.";
      return;
    }
  }
  state.code = code;
  go("bag");
}
setTimeout(render, 220);
