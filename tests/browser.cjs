const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1440, 375, 360, 768, 1024]) {
      const p = await browser.newPage({
        viewport: { width, height: width < 600 ? 810 : 950 },
      });
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(pathToFileURL("index.html").href);
      const click = (s) => p.locator(s).first().click();
      const shot = async (name) => {
        const footer = await p.locator("footer").boundingBox();
        assert(footer && footer.y + footer.height === p.viewportSize().height,
          name + " footer " + width);
        if (name === "checkout" && width <= 800) {
          const pay = await p.locator("#pay").boundingBox();
          assert(pay.y >= 0 && pay.y + pay.height <= footer.y);
        }
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name + " overflow " + width,
        );
        if ([1440, 375].includes(width)) {
          fs.mkdirSync("docs", { recursive: true });
          const tall = ["bag", "checkout", "coupons"].includes(name);
          if (tall)
            await p.setViewportSize({
              width,
              height: await p.evaluate(() => document.body.offsetHeight),
            });
          await p.screenshot({
            path: "docs/" + width + "-" + name + ".jpg",
            quality: 88,
          });
          if (tall)
            await p.setViewportSize({ width, height: width < 600 ? 810 : 950 });
        }
      };
      await p.waitForSelector(".campaign");
      assert.equal(await p.locator(".product").count(), 13);
      await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      await shot("home");
      if (width < 1101) {
        await click(".mobile");
        await click("dialog nav button");
      }
      await click(".cover");
      await shot("listing");
      await click(".product");
      await click("dialog input[value=M]");
      await click("dialog .primary");
      await p.reload();
      await click(".tools button:last-child");
      await shot("bag");
      await click(".split section > .link");
      await shot("coupons");
      await p.fill(".manual input", "noel");
      await click(".manual button");
      assert.match(await p.innerText("#error"), /expired/);
      await click(".offer button");
      assert.match(await p.innerText(".total"), /₹2,849/);
      await click(".summary button");
      assert(await p.isDisabled("#pay"));
      await p.fill("#upi", "invalid");
      assert(await p.isDisabled("#pay"));
      await click('[value="PhonePe"]');
      assert(await p.isEnabled("#pay"));
      await shot("checkout");
      await click('[value="Card"]');
      await p.fill("#number", "4111111111111111");
      await p.fill("#expiry", "1235");
      await p.fill("#cvv", "123");
      await p.fill("#holder", "Test User");
      assert(await p.isEnabled("#pay"));
      await click('[value="Net banking"]');
      await click("[name=bank]");
      assert(await p.isEnabled("#pay"));
      await click('[value="UPI"]');
      if (width === 1440) {
        await p.fill("#upi", "fail@upi");
        await click("#pay");
        await p.waitForSelector("dialog", { state: "hidden" });
        assert.match(await p.innerText("#hint"), /declined/);
      }
      await p.fill("#upi", "demo@upi");
      await click("#pay");
      await p.waitForSelector(".tick");
      await p.waitForTimeout(600);
      await shot("success");
      await click(".wrap .primary");
      assert(await p.evaluate(() => document.querySelector("#catalogue").getBoundingClientRect().top < innerHeight));
      assert.equal(
        await p.locator(".tools button:last-child").innerText(),
        "(0)",
      );
      await click(".tools button:first-child");
      await p.fill("dialog input", "no such item");
      await click("dialog .primary");
      await p.waitForSelector(".empty");
      await click(".empty button");
      await click(".heart");
      await click(".tools button:nth-child(2)");
      assert.equal(await p.locator(".product").count(), 1);
      await click(".product");
      await click("dialog input[value=M]");
      await click("dialog .primary");
      await click(".tools button:last-child");
      await click(".step button:last-child");
      await click(".summary button");
      assert(await p.isDisabled('[value="Cash on delivery"]'));
      await click(".split .link");
      await p.fill("[name=person]", "Demo Buyer");
      await p.fill("[name=street]", "Demo lane");
      await p.fill("[name=city]", "Jaipur");
      await p.fill("[name=pin]", "302001");
      await click("dialog .primary");
      assert.match(await p.innerText("#address"), /Demo Buyer/);
      assert.deepEqual(errors, []);
      console.log("Passed", width);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
