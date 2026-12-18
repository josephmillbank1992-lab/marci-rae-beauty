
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
  const asset = files.get(new URL(request.url, "http://localhost").pathname);
  if (!asset) {
    response.writeHead(404).end("Page not found");
    return;
  }
  try {
    const content = await readFile("dist/" + asset[0]);
    response.writeHead(200, { "Content-Type": asset[1] + "; charset=utf-8" }).end(content);
  } catch {
    response.writeHead(500).end("Run the build before starting the preview.");
  }
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () => {
  console.log("Preview on http://127.0.0.1:" + (process.env.PORT || 4173));
});
