// Local preview server (no installs needed): serves public/ and /api/doors.
// Run:  PREVIEW_KEY=dev node scripts/dev.js   then open http://localhost:8888
// Preview a date:  http://localhost:8888/?preview=2026-12-10&key=dev

const http = require("http");
const fs = require("fs");
const path = require("path");

// Local-only default so previews work out of the box on this computer.
process.env.PREVIEW_KEY = process.env.PREVIEW_KEY || "dev";

const root = path.join(__dirname, "..", "public");
const port = Number(process.env.PORT) || 8888;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/doors") {
      // Re-load the function each time so edits to products.json show up.
      delete require.cache[require.resolve("../netlify/functions/doors.js")];
      delete require.cache[require.resolve("../data/products.json")];
      const { handler } = require("../netlify/functions/doors.js");
      const out = await handler({ queryStringParameters: Object.fromEntries(url.searchParams) });
      res.writeHead(out.statusCode, out.headers);
      return res.end(out.body);
    }
    let file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
    fs.readFile(file, (err, data) => {
      if (err) return res.writeHead(404).end("Not found");
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(port, () => console.log(`Advent calendar running at http://localhost:${port}`));
