/*  */import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => console.log("error", e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto("http://localhost:5173");
  await p.waitForSelector(".ready canvas");
  const click = async (s) => {
    await p.locator(s).first().click();
    await p.waitForTimeout(1950);
  };
  const at = async (i) => {
    await p.waitForFunction(
      (i) =>
        Math.abs(document.querySelector("#s" + i).getBoundingClientRect().top) <
        3,
      i,
    );
    console.log("chapter", i);
  };
  await click(".actions .primary");
  await at(1);
  await click("nav button:nth-child(2)");
  await at(2);
  await click("#s2 button:nth-child(3)");
  assert.match(await p.innerText("#s2 p"), /FastAPI/);
  await click("nav button:nth-child(3)");
  await at(3);
  await p.keyboard.press("ArrowRight");
  await at(4);
  await click('#s4 [aria-label="Previous project"]');
  await at(3);
  await click('#s3 [aria-label="Nexora"]');
  await at(6);
  await click("nav button:last-child");
  await at(8);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.click("a[download]"),
  ]);
  console.log(download.suggestedFilename(), await download.failure());
  const [preview] = await Promise.all([
    p.waitForEvent("popup"),
    p.click("header a"),
  ]);
  await preview.waitForLoadState();
  console.log(preview.url());
  await preview.close();
  console.log(
    await p
      .locator("article a.primary")
      .evaluateAll((links) => links.map((l) => l.href)),
  );
  await click("footer button:last-child");
  await at(0);
  await p.setViewportSize({ width: 390, height: 844 });
  await click(".menu");
  await click("nav button:nth-child(3)");
  await at(3);
} finally {
  await b.close();
}
