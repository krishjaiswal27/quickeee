const addresses = ["Ananya Sharma, 18 Ashok Nagar, Jaipur, Rajasthan 302001"];
let address = 0,
  busy = false;
const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Federal Bank",
  "IDFC First Bank",
  "IndusInd Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Yes Bank",
];
function editAddress() {
  popup(`<h2>Delivery address</h2>
  ${addresses.map((a, i) => `<button class="link" onclick="selectAddress(${i})">${escapeText(a)}</button>`).join("")}
  <form onsubmit="event.preventDefault();saveAddress(this)" autocomplete="off">
  <h3>Add a demo address</h3>
  <label>Full name<input name="person" required pattern=".*[^ ]+.*" maxlength="60"></label>
  <label>Street and house number<input name="street" required pattern=".*[^ ]+.*" maxlength="100"></label>
  <label>City and state<input name="city" required pattern=".*[^ ]+.*" maxlength="80"></label>
  <label>PIN code<input name="pin" required pattern="[1-9][0-9]{5}" inputmode="numeric" title="Six digits starting with 1–9"></label>
  <button class="primary">Use this address</button></form>`);
}
function saveAddress(form) {
  const values = [...new FormData(form).values()].map((v) => v.trim());
  if (values.some((v) => !v)) return;
  addresses.push(values.join(", "));
  selectAddress(addresses.length - 1);
}
function selectAddress(i) {
  address = i;
  $("#address").textContent = addresses[i];
  modal.close();
}
function checkoutView() {
  return `<div class="wrap">${back("bag", "Shopping bag")}<h1>Checkout</h1>
    <div class="split"><section>
    <h2>Delivery address</h2><div id="address">${escapeText(addresses[address])}</div>
    <button class="link" onclick="editAddress()">Change or add address</button>
    <h2>Payment</h2><p>Demo only. Use fictional details.</p>
    <form id="payment" autocomplete="off" onsubmit="event.preventDefault();payOrder()" oninput="validatePayment()">
      <fieldset><legend>Payment method</legend>
      ${["UPI", "Card", "Net banking", "Cash on delivery"].map((m, i) => `<label><input type="radio" name="method" value="${m}" ${i === 0 ? "checked" : ""} ${i === 3 && totals.total >= 5000 ? "disabled" : ""} onchange="changeMethod()">${m}</label>`).join("")}</fieldset>
      ${totals.total >= 5000 ? "Cash on delivery is available below ₹5,000." : ""}
      <div id="fields">${paymentFields("UPI")}</div><em id="hint" role="status"></em>
    </form></section>${summary()}</div></div>`;
}
function radios(items, group) {
  return `<fieldset><legend>Choose an option</legend>${items.map((x) => `<label><input type="radio" name="${group}" value="${x}">${x}</label>`).join("")}</fieldset>`;
}
function paymentFields(method) {
  switch (method) {
    case "UPI":
      return (
        radios(["Google Pay", "PhonePe", "Paytm"], "app") +
        `
      <label>Or enter a UPI ID<input id="upi" placeholder="demo@upi" oninput="document.querySelectorAll('[name=app]').forEach(x=>x.checked=false)"></label>
      Try fail@upi to simulate a declined payment.`
      );
    case "Card":
      return `<p>Test numbers only — 4111 1111 1111 1111, 5555 5555 5555 4444 or 6070 0000 0000 0000.</p>
      <label>Card number <strong id="network"></strong><input id="number" inputmode="numeric" maxlength="19" required></label>
      <label>Expiry (MM/YY)<input id="expiry" inputmode="numeric" maxlength="5" required></label>
      <label>CVV (use 123)<input id="cvv" inputmode="numeric" type="password" maxlength="3" required></label>
      <label>Name on card<input required id="holder" maxlength="60"></label>`;
    case "Net banking":
      return (
        radios(banks.slice(0, 3), "bank") +
        `<label>All participating banks<select id="bankList">${options(["Select bank", ...banks])}</select></label>`
      );
    default:
      return "<p>Pay the courier when your order arrives.</p>";
  }
}
function changeMethod() {
  $("#fields").innerHTML = paymentFields($("#payment").method.value);
  validatePayment();
}
function validatePayment() {
  const method = $("#payment").method.value;
  let valid = false,
    hint = "";
  if (method === "UPI" && $("#upi")) {
    const app = $("[name=app]:checked");
    if (app) $("#upi").value = "";
    const id = $("#upi").value.trim();
    valid =
      !!app || /^[a-z0-9][a-z0-9._-]{1,63}@[a-z][a-z0-9]{1,31}$/i.test(id);
    if (id && !valid) hint = "Enter a UPI ID like demo@upi.";
  } else if (method === "Card" && $("#number")) {
    const n = $("#number").value.replace(/\D/g, "").slice(0, 16);
    $("#number").value = n.match(/.{1,4}/g)?.join(" ") || "";
    $("#network").textContent = /^4/.test(n)
      ? "Visa"
      : /^5[1-5]/.test(n)
        ? "Mastercard"
        : /^60/.test(n)
          ? "RuPay"
          : "";
    const exp = $("#expiry").value.replace(/\D/g, "").slice(0, 4);
    $("#expiry").value = exp.replace(/^(\d\d)(\d+)/, "$1/$2");
    const month = Number(exp.slice(0, 2));
    if (
      !["4111111111111111", "5555555555554444", "6070000000000000"].includes(n)
    )
      hint = "Use one of the test numbers above.";
    else if (
      exp.length !== 4 ||
      month < 1 ||
      month > 12 ||
      new Date(2000 + Number(exp.slice(2)), month, 1) <= new Date()
    )
      hint = "Enter a current or future month as MM/YY.";
    else if ($("#cvv").value !== "123") hint = "Enter the test CVV 123.";
    else if (!/^[\p{L}][\p{L} .’-]+$/u.test($("#holder").value.trim()))
      hint = "Enter the cardholder name.";
    valid = !hint;
  } else if (method === "Net banking" && $("#bankList")) {
    const list = $("#bankList");
    if (document.activeElement === list)
      document
        .querySelectorAll("[name=bank]")
        .forEach((x) => (x.checked = false));
    if ($("[name=bank]:checked")) list.selectedIndex = 0;
    valid = !!$("[name=bank]:checked") || list.selectedIndex > 0;
  } else if (method === "Cash on delivery") valid = totals.total < 5000;
  $("#hint").textContent = hint;
  $("#pay").disabled = busy || !valid;
  $("#pay").textContent =
    (method === "Cash on delivery" ? "Place order · " : "Pay ") +
    money(totals.total);
  return valid;
}
function payOrder() {
  if (busy || !validatePayment()) return;
  busy = true;
  const method = $("#payment").method.value;
  const fail = $("#upi")?.value.trim().toLowerCase() === "fail@upi";
  modal.innerHTML = "<h2>Processing your order…</h2>";
  modal.oncancel = (e) => e.preventDefault();
  modal.showModal();
  setTimeout(() => {
    busy = false;
    modal.oncancel = null;
    modal.close();
    if (fail) {
      $("#hint").textContent =
        "Payment declined. Your bag is safe. Try demo@upi or another method.";
      $("#upi").select();
      return;
    }
    const now = new Date(),
      delivery = new Date(now);
    delivery.setDate(now.getDate() + 5);
    receipt = {
      saving: totals.saving,
      code: state.code,
      deliveryFee: totals.delivery,
      id: "VR-" + now.getTime().toString(36).toUpperCase(),
      method,
      total: totals.total,
      time: now.toLocaleString("en-IN"),
      delivery: delivery.toLocaleDateString("en-IN", { dateStyle: "long" }),
      items: bag.splice(0),
    };
    state.code = "";
    go("success");
  }, 1300);
}
function successView() {
  return `<div class="wrap narrow"><div class="tick">✓</div><h1>Order confirmed</h1>
    <p>${receipt.id} · ${receipt.time}</p>
    <h2>${receipt.method === "Cash on delivery" ? "Due on delivery" : "Paid"} ${money(receipt.total)}</h2>
    <p>${receipt.method} · Estimated delivery by ${receipt.delivery}</p>
    ${receipt.items.map((i) => `<div class="line">${photo(i.id)}<div><h3>${collection[i.id].name}</h3>${i.size} × ${i.qty}</div>${money(collection[i.id].price * i.qty)}</div>`).join("")}
    ${receipt.saving ? "<p>" + receipt.code + " · −" + money(receipt.saving) + "</p>" : ""}<p>Delivery · ${receipt.deliveryFee ? money(receipt.deliveryFee) : "Free"}</p><button class="link" onclick="window.print()">Print or save receipt</button>
    <button class="primary" onclick="shop('All')">Continue shopping</button></div>`;
}
