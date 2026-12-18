
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/treatments.html", ["treatments.html", "text/html"]],
  ["/about.html", ["about.html", "text/html"]],
  ["/site.css", ["site.css", "text/css"]],
]);

createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const image = /^\/assets\/[a-z][a-z-]+\.webp$/.test(pathname);
  const asset = files.get(pathname) ?? (image ? [pathname.slice(1), "image/webp"] : undefined);
  if (!asset) {
    response.writeHead(404).end("Page not found");
    return;
  }
  try {
    const content = await readFile("dist/" + asset[0]);
    response.writeHead(200, { "Content-Type": asset[1] + "; charset=utf-8" }).end(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      response.writeHead(404).end("Page or asset not found");
      return;
    }
    response.writeHead(500).end("The preview could not read the requested file.");
  }
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () => {
  console.log("Preview on http://127.0.0.1:" + (process.env.PORT || 4173));
});
