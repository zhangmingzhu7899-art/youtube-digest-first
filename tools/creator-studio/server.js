/**
 * 口播选题工坊 — 本地服务器
 *
 * 两个职责：
 * 1. 提供工具页面（index.html）。
 * 2. 把 /api/chat 请求转发到 DeepSeek API。
 *
 * 为什么要本地服务器：DeepSeek API 不允许浏览器网页直接调用（跨域限制），
 * 所以页面把请求发给 localhost 上的这个小服务器，由它转发到
 * https://api.deepseek.com。你的 API Key 只经过你自己的电脑，
 * 不会上传到任何第三方。
 *
 * 运行方式：双击 start.command，或终端执行 `node server.js`，
 * 然后浏览器打开 http://localhost:8790
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8790;
const ROOT = __dirname;
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const server = http.createServer(async (req, res) => {
  // ---------------- API 代理 ----------------
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY_BYTES) req.destroy();
    });
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (error) {
        return sendJson(res, 400, { error: { message: "请求不是有效的 JSON。" } });
      }

      const apiKey = typeof payload.apiKey === "string" ? payload.apiKey.trim() : "";
      if (!apiKey) {
        return sendJson(res, 400, {
          error: { message: "请先在页面里填写 DeepSeek API Key。" },
        });
      }

      try {
        const upstream = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: payload.model || "deepseek-v4-flash",
            messages: payload.messages,
            temperature: typeof payload.temperature === "number" ? payload.temperature : 0.8,
            max_tokens: payload.maxTokens || 4096,
            response_format: { type: "json_object" },
            thinking: { type: "disabled" },
          }),
        });

        const text = await upstream.text();
        res.writeHead(upstream.status, { "Content-Type": "application/json; charset=utf-8" });
        res.end(text);
      } catch (error) {
        console.error("[creator-studio] upstream error:", error.message);
        return sendJson(res, 502, {
          error: { message: `无法连接 DeepSeek：${error.message}` },
        });
      }
    });
    return;
  }

  // ---------------- 静态文件 ----------------
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, `http://localhost:${PORT}`).pathname);
  } catch {
    return sendText(res, 400, "Bad request");
  }
  if (urlPath === "/") urlPath = "/index.html";

  const filePath = path.normalize(path.join(ROOT, urlPath));
  if (!filePath.startsWith(ROOT)) {
    return sendText(res, 403, "Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) return sendText(res, 404, "Not found");
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
});

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

server.listen(PORT, () => {
  console.log(`口播选题工坊已启动：http://localhost:${PORT}`);
  console.log("按 Ctrl+C 停止。");
});
