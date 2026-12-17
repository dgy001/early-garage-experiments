import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 5173);
const hanziWriterScriptUrl = "https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js";
const hanziDataBaseUrl = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@latest";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function resolveFile(urlPathname) {
  const cleanPath = decodeURIComponent(urlPathname).replace(/^\/+/, "");
  const requested = normalize(join(root, cleanPath || "index.html"));

  if (!requested.startsWith(root)) {
    return join(root, "index.html");
  }

  try {
    const stats = statSync(requested);
    if (stats.isDirectory()) return join(requested, "index.html");
    return requested;
  } catch {
    return join(root, "index.html");
  }
}

async function proxyRemoteText(response, remoteUrl, contentType) {
  try {
    const upstream = await fetch(remoteUrl);
    if (!upstream.ok) {
      response.statusCode = upstream.status;
      response.end("Remote asset unavailable");
      return;
    }

    response.setHeader("Content-Type", contentType);
    response.setHeader("Cache-Control", "public, max-age=86400");
    response.end(await upstream.text());
  } catch {
    response.statusCode = 502;
    response.end("Remote asset unavailable");
  }
}

function getHanziDataUrl(pathname) {
  const filename = decodeURIComponent(pathname.split("/").pop() || "");
  if (!filename.endsWith(".json")) return "";
  const character = filename.slice(0, -5);
  if (!/^\p{Script=Han}$/u.test(character)) return "";
  return `${hanziDataBaseUrl}/${encodeURIComponent(character)}.json`;
}

createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

  if (url.pathname === "/vendor/hanzi-writer.min.js") {
    response.setHeader("Content-Type", "text/javascript; charset=utf-8");
    response.end("window.HanziWriter = null;");
    return;
  }

  if (url.pathname.startsWith("/hanzi-data/")) {
    const remoteUrl = getHanziDataUrl(url.pathname);
    if (!remoteUrl) {
      response.statusCode = 404;
      response.end("Not found");
      return;
    }
    await proxyRemoteText(response, remoteUrl, "application/json; charset=utf-8");
    return;
  }

  const filePath = resolveFile(url.pathname);
  const extension = extname(filePath);

  response.setHeader("Content-Type", mimeTypes[extension] || "application/octet-stream");
  if (extension === ".html") {
    response.setHeader("Cache-Control", "no-store");
    const source = readFileSync(filePath, "utf8")
      .replace(/\s*<script src="\/vendor\/hanzi-writer\.min\.js"><\/script>/, "")
      .replace(/\/app\.js\?v=[^"]+/, "/app.js?v=server-patch-1")
      .replace("先把老兵归乡变成 8 个镜头，再用画面选句、手写背诗和中考式小测，把诗句、顺序、情感锁在脑子里。", "先把老兵归乡变成 8 个镜头，再用画面选句、字牌接龙和中考式小测，把诗句、顺序、情感锁在脑子里。")
      .replace("<article><span>04</span><h3>手写背诗</h3><p>在田字格里写下一个字，笔画正确才露出诗句。</p></article>", "<article><span>04</span><h3>字牌接龙</h3><p>按顺序点下一个字，正确才露出诗句，卡住再看字形。</p></article>");
    response.end(source);
    return;
  }

  if (filePath === join(root, "app.js")) {
    response.setHeader("Cache-Control", "no-store");
    response.end(`${readFileSync(filePath, "utf8")}\n${memoryUpgradeScript}`);
    return;
  }

  createReadStream(filePath)
    .on("error", () => {
      response.statusCode = 500;
      response.end("Server error");
    })
    .pipe(response);
}).listen(port, "::", () => {
  console.log(`古诗文大作战已启动：http://localhost:${port}/`);
});
