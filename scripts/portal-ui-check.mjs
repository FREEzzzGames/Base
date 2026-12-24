// Run after a production build. Uses Playwright and its Chromium or CHROMIUM_PATH.
// The page has a real /Base/ URL. Resolve requests only from the build directory.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const dist = resolve(process.env.UI_DIST || fileURLToPath(new URL("../dist", import.meta.url)));
const base = "https://freezzzgames.github.io/Base/";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const sizes = [[320,568],[360,740],[390,844],[412,915],[768,1024],[844,390],[1280,800]];

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 900, reducedMotion: "reduce" });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", async route => {
    const url = route.request().url().split("?")[0];
    if (!url.startsWith(base)) return route.abort();
    const file = resolve(dist, url.slice(base.length) || "index.html");
    if (!file.startsWith(dist + sep) || !existsSync(file)) return route.abort();
    return route.fulfill({ path: file });
  });
  const locate = selector => page.locator(selector);
  const tap = selector => locate(selector).tap();
  const toolbar = name => tap('.portal-toolbar [data-view="' + name + '"]');
  const current = name => locate('[data-home-page="' + name + '"][aria-current="page"]').waitFor();
  const assertFit = async (label, selector) => {
    const clipped = await locate(selector).evaluateAll(elements => elements.flatMap(e => {
      if (!e.clientWidth || !e.clientHeight) return [];
      const r = e.getBoundingClientRect();
      const p = e.closest(".home-card, .home-hero, .open-game-card, .portal-toolbar-item");
      const b = p?.getBoundingClientRect();
      if ((b && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) ||
          e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) {
        return [e.className + " " + e.textContent.trim().slice(0, 27) + " " + [e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight].join("/")];
      }
      return [];
    }));
    assert.deepEqual(clipped.slice(0, 4), [], width + " " + label + " " + JSON.stringify(clipped.slice(0,4)));
  };
  const nav = async () => {
    assert.equal(await locate(".portal-toolbar-item").count(), 7);
    assert.equal(await locate(".portal-toolbar-item.active").count(), 1);
    const bad = await locate(".portal-toolbar-item, .portal-top-profile, [data-lang], [data-home-page]").evaluateAll(elements =>
      elements.filter(e => {
        const r = e.getBoundingClientRect();
        return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1 ||
          r.width < 37 || r.height < 37 || !e.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
      }).map(e => e.textContent.trim() || e.className));
    assert.deepEqual(bad, [], width + " obstructed controls " + bad);
    await assertFit("dock", ".portal-toolbar-label");
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight+1 && document.body.scrollHeight <= innerHeight+1));
  };
  try {
    await page.goto(base, { waitUntil:"domcontentloaded" });
    await current(0);
    await nav();
    assert.equal(await locate('[data-home-grid="0"] [data-portal-block]').count(), 9);
    await assertFit("home", ".home-hero-content, .home-hero-profile-trigger, .home-hero-content p, .home-card-title, .home-module-description");
    await page.evaluate(()=>{
      const style=document.documentElement.style;
      style.setProperty("--tg-safe-top","26px");
      style.setProperty("--tg-content-safe-area-inset-top","36px");
      style.setProperty("--tg-safe-bottom","24px");
      style.setProperty("font-size","20px","important");
    });
    await nav();
    assert.ok((await locate(".portal-top-profile").boundingBox()).y>=62);
    await assertFit("125% text", ".home-hero-content, .home-hero-profile-trigger, .home-hero-content p, .home-card-title, .home-module-description");
    await page.evaluate(()=>{
      for(const key of ["--tg-safe-top","--tg-content-safe-area-inset-top","--tg-safe-bottom","font-size"])document.documentElement.style.removeProperty(key);
    });
    if(width===390) {
      // Drag across CHAT instead of tapping the pager. The release must not open the player.
      const bounds=await locate('[data-portal-card="chat"]').boundingBox();
      await page.mouse.move(bounds.x+bounds.width-25,bounds.y+12);
      await page.mouse.down();
      await page.mouse.move(34,bounds.y+12,{steps:6});
      await page.mouse.up();
      await current(1);
      assert.equal(await locate("[data-mw]").count(),0);
      await tap('[data-home-page="0"]');
    }
    await tap(".home-hero-profile-trigger");
    await locate(".profile-overlay").waitFor();
    await tap(".profile-close");
    await tap('[data-home-page="1"]');
    await current(1);
    const catalog = locate('[data-home-grid="1"] .home-card');
    const count = await catalog.count();
    assert.ok(count >= 23);
    const misses = await catalog.evaluateAll(cards => cards.filter(e => {
      e.scrollIntoView({block:"center", behavior:"instant"});
      const r = e.getBoundingClientRect();
      const t = e.querySelector(".home-card-title").getBoundingClientRect();
      const d = e.querySelector(".home-module-description,.osiris-card-label")?.getBoundingClientRect();
      return (d && d.top < t.bottom - 1) || !e.contains(document.elementFromPoint(r.x + r.width/2,r.y + r.height/2));
    }).map(e => e.dataset.portalCard));
    assert.deepEqual(misses, [], width + " catalog " + misses.join(", "));
    const before = await locate('[data-home-screen="1"]').evaluate(e => {
      e.scrollTo({top:e.scrollHeight,behavior:"instant"});
      return e.scrollTop;
    });
    assert.ok(before>0);
    assert.ok(await locate('[data-portal-card="voice-studio"]').getAttribute("data-grid-size"));
    await tap('[data-lang="DE"]');
    await current(1);
    assert.ok(await locate('[data-home-screen="1"]').evaluate(e => e.scrollTop > 0));
    await tap('[data-lang="EN"]');
    await current(1);
    await tap('[data-home-page="0"]');
    await assertFit("EN", ".home-hero-content");
    await tap('[data-lang="RU"]');
    await toolbar("game");
    await locate(".open-game-card").first().waitFor();
    await nav();
    await assertFit("game", ".open-game-card,.open-game-actions button");
    const games = locate(".open-game-card");
    assert.ok(await games.count() > 100);
    assert.ok(await games.evaluateAll(cards => cards.every(c => c.getBoundingClientRect().height >= 120)));
    await games.last().scrollIntoViewIfNeeded();
    await locate("[data-open-game-search]").fill("2048");
    assert.ok(await games.count() > 0);
    await locate("[data-open-game-search]").fill("");
    await toolbar("live");
    await nav();
    await tap("[data-live-add-toggle]");
    await locate("#live-add-form input").first().waitFor();
    await tap("[data-live-add-toggle]");
    await locate("[data-live-card]").last().scrollIntoViewIfNeeded();
    assert.ok(await locate('[data-portal-layout="live"]').evaluate(e => e.scrollTop>0 && getComputedStyle(e).overflowY==="auto"));
    await locate("#live-catalog-search").fill("no-such-streamer-xyz");
    await locate("[data-live-empty]").waitFor();
    assert.equal(await locate("[data-live-card]:visible").count(), 0);
    await tap(".portal-top-profile");
    await tap(".profile-close");
    assert.equal(await locate("#live-catalog-search").inputValue(), "no-such-streamer-xyz");
    await toolbar("library");
    await nav();
    await assertFit("library", ".library-filters, .library-empty,.library-mode-tabs button");
    await toolbar("radio");
    await nav();
    await tap("[data-wr-settings]");
    assert.equal(await locate(".wr-filters").isVisible(), false);
    await tap("[data-wr-settings]");
    await locate(".wr-filters").waitFor();
    await toolbar("chat");
    await locate("[data-chat-retry]").waitFor();
    await nav();
    await toolbar("home");
    for (const id of ["chat","live","radio"]) {
      await tap('[data-portal-card="'+id+'"]');
      await tap('[data-mw-minimize="'+id+'"]');
      await nav();
      await tap('[data-os-restore="'+id+'"]');
      await tap('[data-mw-close="'+id+'"]');
      assert.equal(await locate("[data-os-restore]").count(), 0);
    }
    // A long title and a message with no spaces used to move Send offscreen.
    const longTitle="Проверка длинного названия ".repeat(5);
    await page.route("**/api/telegram/**", r=>{
      const u=new URL(r.request().url());
      if (r.request().method()!=="GET")return r.abort();
      const json=u.pathname.endsWith("/status")?{connected:true}:
        u.pathname.endsWith("/chats")?[{id:"1",title:longTitle,kind:"group",unreadCount:2}]:
        [{id:"1",chatId:"1",senderName:"Test",text:"X".repeat(220),date:"2026-01-01T10:00:00Z",outgoing:false}];
      return r.fulfill({json});
    });
    await toolbar("chat");
    if (await locate("[data-chat-retry]").count()) await tap("[data-chat-retry]");
    await locate(".chat-tg-message").first().waitFor();
    await locate("#telegram-message-input").fill("draft");
    await tap("[data-chat-dialogs]");
    await tap("[data-chat-dialogs-close]");
    assert.equal(await locate("#telegram-message-input").inputValue(), "draft");
    await assertFit("chat", ".chat-message-form,.chat-conversation,.chat-telegram-shell");
    await locate("#telegram-message-form button").tap({trial:true});
    await toolbar("home");
    await tap('[data-portal-card="pinterest"]');
    await locate(".pinterest-tool input").first().fill("example");
    await nav();
    await toolbar("home");
    await tap('[data-portal-card="ai"]');
    await page.frameLocator(".freezzz-ai-frame").locator("[data-ai-input]").fill("test");
    await nav();
    await toolbar("home");
    if (width===390) {
      const dock=await locate(".portal-toolbar").boundingBox();
      await page.mouse.move(25,dock.y+6);
      await page.mouse.down();
      await page.mouse.move(25,dock.y+50,{steps:6});
      await page.mouse.up();
      await tap("[data-hud-toggle]");
      await nav();
    }
    await tap(".fz-buddy");
    await tap(".fz-close");
    if (width===390 || width===320) {
      const tile=locate('[data-portal-card="live"]');
      await tile.scrollIntoViewIfNeeded();
      const r=await tile.boundingBox();
      await page.mouse.move(r.x+25,r.y+15);
      await page.mouse.down();
      await locate("[data-grid-shift-skin]").waitFor();
      await page.mouse.up();
      await tap("[data-grid-shift-skin]");
      await tap("[data-grid-shift-size]");
      await tap("[data-grid-shift-done]");
      assert.equal(await locate("[data-mw]").count(),0);
      assert.equal(await tile.getAttribute("data-grid-size"),"m");
      assert.equal(await tile.getAttribute("data-grid-skin"),"1");
      await page.reload({waitUntil:"domcontentloaded"});
      await current(0);
      assert.equal(await tile.getAttribute("data-grid-size"),"m");
      assert.equal(await locate(".home-tile-custom-skin").count(),1);
      await tap("[data-echo9-launch]");
      const echo=page.frameLocator(".echo9-frame");
      await echo.locator("#echo9Next").tap();
      await echo.locator("#echo9Prev").tap();
      await toolbar("home");
    }
    await tap('[data-home-page="1"]');
    await page.setViewportSize({width:height, height:width});
    await current(1);
    await nav();
    assert.deepEqual(errors, []);
    console.log("OK", width, height, count, "module cards");
  } finally { await page.close(); }
}

try {
  let failed = false;
  for (let i=0;i<sizes.length;i+=3) {
    const results=await Promise.allSettled(sizes.slice(i,i+3).map(size=>check(...size)));
    for (const [j,result] of results.entries()) {
      if (result.status==="rejected") {
        failed=true;
        console.error(sizes[i+j], result.reason);
      }
    }
  }
  if (failed) process.exitCode = 1;
} finally { await browser.close(); }
