const { chromium } = require("playwright-core");
const { readFileSync } = require("node:fs");
const { execFileSync } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");

const homePage = "https://narrow.one/";
const fileName = "index-CGd_1Yik.js";
const scriptUrl = new URL("js/" + fileName, homePage).href;
const timingMarker = "narrow-stock-local";

function profilePath() {
  const base = process.platform === "darwin"
    ? path.join(os.homedir(), "Library", "Application Support")
    : process.env.LOCALAPPDATA || process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");
  return path.join(base, "NarrowOneStockCG", "Chrome");
}

function networkProxy() {
  if (process.platform === "darwin") {
    const settings = execFileSync("/usr/sbin/scutil", ["--proxy"], { encoding: "utf8" });
    const host = settings.match(/^\s*HTTPSProxy : (\S+)$/m);
    const port = settings.match(/^\s*HTTPSPort : (\d+)$/m);
    if (/^\s*HTTPSEnable : 1$/m.test(settings) && host && port) {
      return { server: "http://" + host[1] + ":" + port[1] };
    }
  }
  return undefined;
}

async function launchStockClient({ profile = profilePath(), headless = false } = {}) {
  const stock = readFileSync(path.join(__dirname, fileName));
  const context = await chromium.launchPersistentContext(profile, {
    channel: "chrome",
    headless,
    proxy: networkProxy(),
    viewport: null,
    args: headless ? ["--enable-unsafe-swiftshader"] : [],
  });
  try {
    // The site also fetches the entry while installing its offline cache.
    // A context route handles that worker request as well as ordinary page requests.
    await context.route(scriptUrl, async (route) => {
      const request = route.request();
      if (request.method() !== "GET") return route.continue();
      let upstream;
      try {
        upstream = await route.fetch({ timeout: 10000, maxRedirects: 0 });
        if (upstream.status() !== 200 || !(await upstream.body()).equals(stock)) {
          return await route.fulfill({ response: upstream });
        }
        const headers = { ...upstream.headers() };
        delete headers["content-encoding"];
        delete headers["content-length"];
        headers["server-timing"] = [headers["server-timing"], timingMarker].filter(Boolean).join(", ");
        await route.fulfill({ status: 200, headers, body: stock });
      } catch (error) {
        console.warn("本次请求交由官网处理。", error.message);
        await route.continue().catch(() => {});
      } finally {
        if (upstream) await upstream.dispose().catch(() => {});
      }
    });
    return context;
  } catch (error) {
    await context.close();
    throw error;
  }
}

if (require.main === module) {
  (async () => {
    const context = await launchStockClient();
    const page = context.pages().find(p => p.url() === "about:blank") || await context.newPage();
    await page.goto(homePage, { waitUntil: "domcontentloaded" });
  })().catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { launchStockClient, homePage, scriptUrl, timingMarker };
