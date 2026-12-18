
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fresha } from "./content.mjs";

const pages = ["index.html", "treatments.html", "about.html"];
const docs = new Map(await Promise.all(pages.map(async file => [file, await readFile("dist/" + file, "utf8")])));
const destination = new URL(process.env.BOOKING_URL || fresha + "/booking").href.replaceAll("&", "&amp;");

for (const [file, html] of docs) {
  assert.equal((html.match(/<h1>/g) || []).length, 1, file);
  assert.equal((html.match(/aria-current="page"/g) || []).length, 1, file);
  assert.ok(html.includes('href="' + destination + '"'), "Booking destination on " + file);
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https:|mailto:|tel:)/.test(href)) continue;
    const [target, fragment] = href.split("#");
    if (target === "site.css") continue;
    const targetPage = docs.get(target || file);
    assert.ok(targetPage, "Unknown link " + href);
    if (fragment) assert.ok(targetPage.includes('id="' + fragment + '"'), "Unknown anchor " + href);
  }
}
console.log("Checked all three pages, navigation, booking destination and local anchors.");
