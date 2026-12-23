import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    permissions: ["clipboard-write", "clipboard-read"],
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://localhost:5173");
  await p.waitForSelector(".ready canvas");
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [360, 800],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height });
    const shot = async (name, wait = 450) => {
      await p.waitForTimeout(wait);
      await p.screenshot({
        path: "checks/" + name + width + ".jpg",
        quality: 90,
      });
    };
    const go = async (i) => {
      await p.evaluate(
        (i) => document.querySelector("#s" + i).scrollIntoView(),
        i,
      );
      await p.waitForTimeout(480);
    };
    await go(0);
    await shot("hero");
    await go(7);
    await p.getByRole("button", { name: "Chess", exact: true }).click();
    await shot("chess", 40);
    await shot("e4", 1800);
    await p.getByRole("button", { name: "Football" }).click();
    await shot("ball", 1040);
    await go(8);
    await p.locator(".email-row button").click();
    await p.waitForSelector("output:not(:empty)");
    assert.equal(
      await p.evaluate(() => navigator.clipboard.readText()),
      "jrabhishek2006@gmail.com",
    );
    await p.locator("#s8 footer").scrollIntoViewIfNeeded();
    await shot("contact");
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    console.log(width, "OK");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
