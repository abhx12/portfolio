import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 240));
  });
  await p.goto("http://localhost:5173");
  await p.waitForSelector(".ready canvas", { timeout: 45000 });
  async function shot(id) {
    await p.waitForTimeout(650);
    await p.screenshot({ path: "checks/" + id + ".jpg", quality: 82 });
  }
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [1920, 1080],
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [430, 932],
    [360, 800],
  ]) {
    await p.setViewportSize({ width, height });
    await shot(width);
    console.log(
      width,
      await p.evaluate(() => document.documentElement.scrollWidth),
    );
  }
  for (const i of [1, 3, 8]) {
    await p.evaluate(
      (i) => document.querySelector("#s" + i).scrollIntoView(),
      i,
    );
    await shot("m" + i);
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  for (const i of [8, 7, 6, 5, 4, 3, 2, 1, 0]) {
    await p.evaluate(
      (i) => document.querySelector("#s" + i).scrollIntoView(),
      i,
    );
    await shot("s" + i);
  }
  await p.locator(".mode").click();
  console.log("simple", await p.locator(".simple").count());
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.reload();
  await p.waitForSelector(".simple");
  console.log("reduced", await p.locator("canvas").count());
} finally {
  await browser.close();
}
