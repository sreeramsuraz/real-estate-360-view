const { chromium } = require("playwright"),
  sharp = require("sharp");
(async () => {
  const b = await chromium.launch({ ...(process.env.BROWSER_PATH ? {executablePath:process.env.BROWSER_PATH} : {channel:"msedge"}) });
  try {
    const p = await b.newPage({
      ignoreHTTPSErrors: true,
      viewport: { width: 1440, height: 900 },
    });
    const assert = require("node:assert/strict"),
      s = await (
        await import("vite")
      ).preview({
        preview: { host: "127.0.0.1", port: 4288, strictPort: true },
      });
    try {
      p.setDefaultTimeout(5500);
      let issues = [];
      p.on("pageerror", (e) => issues.push(e.message));
      p.on("console", (e) => {
        if (e.type() === "error") issues.push(e.text());
      });
      const base = "http://127.0.0.1:4288/#/";
      const click = async (sel) => {
        await p.locator(sel).first().click();
        await p.waitForTimeout(500);
      };
      const check = async (count) =>
        assert.equal(await p.locator(".catalog .homeCard").count(), count);
      await p.goto(base + "properties");
      await check(3);
      await p
        .locator("input[type=search]")
        .pressSequentially("terrace", { delay: 75 });
      await p.waitForTimeout(400);
      console.log(p.url(), await p.inputValue("input[type=search]"));
      await check(1);
      await click(".chips button:last-child");
      await check(3);
      await p.selectOption(
        ".desktopFilters select[name=type]",
        "Courtyard apartment",
      );
      await p.waitForTimeout(580);
      await check(1);
      await click(".chips button:last-child");
      for (const [key, v] of [
        ["location", "Visakhapatnam"],
        ["status", "Concept"],
        ["project", "The Horizon"],
      ]) {
        await p.selectOption(".desktopFilters select[name=" + key + "]", v);
        await p.waitForTimeout(530);
      }
      await check(2);
      await p.selectOption(".tools select", "name");
      await p.waitForTimeout(600);
      assert.match(
        await p.locator(".homeCard h3").first().innerText(),
        /Sunset/,
      );
      await click('[aria-label="List view"]');
      const list = p.url();
      await click(".cardImage");
      await click(".allPhotos");
      await p.keyboard.press("ArrowRight");
      await click('[aria-label="Toggle zoom"]');
      assert.equal(await p.locator(".zoom").count(), 1);
      await p.keyboard.press("Escape");
      await p.goBack();
      await p.waitForTimeout(700);
      assert.equal(p.url(), list);
      await check(2);
      await click('[aria-label="Grid view"]');
      await click(".cardLinks a:last-child");
      assert.equal(await p.inputValue("[name=Property]"), "The Sunset Home");
      await p.fill("[name=Name]", "Test");
      await p.fill("[name=Phone]", "1234567890");
      await click("form button");
      assert.match(
        await p.innerText("pre"),
        /Property: The Sunset Home\nProject: The Horizon/,
      );
      await p.setViewportSize({ width: 360, height: 800 });
      await click(".mobile");
      await click('.mobileMenu a[href="#/properties"]');
      await click(".filterToggle");
      await p.selectOption(".filterSheet select[name=project]", "The Grove");
      await click(".filterSheet .btn");
      await check(1);
      await click(".cardImage");
      await p.locator(".album").evaluate((target) => {
        for (const [type, x] of [
          ["touchstart", 290],
          ["touchend", 30],
        ]) {
          const t = new Touch({
            identifier: 1,
            target,
            clientX: x,
            clientY: 160,
          });
          target.dispatchEvent(
            new TouchEvent(type, {
              bubbles: true,
              touches: [t],
              changedTouches: [t],
            }),
          );
        }
      });
      await p.waitForTimeout(200);
      assert.match(await p.innerText(".pagination"), /2 \/ 3/);
      await click(".unitActions .btn");
      assert.equal(await p.inputValue("[name=Interest]"), "Schedule a Visit");
      assert.equal(await p.inputValue("[name=Property]"), "The Garden Home");
      console.log("Property tests passed", issues);
      assert.equal(issues.length, 0);
    } finally {
      s.httpServer.close();
    }
  } finally {
    await b.close();
  }
})();
