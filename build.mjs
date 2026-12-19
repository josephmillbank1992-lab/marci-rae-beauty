
import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { fresha, hours, instagram, photos, treatments } from "./content.mjs";

const booking = new URL(process.env.BOOKING_URL || fresha + "/booking");
if (booking.protocol !== "https:" || booking.username || booking.password) {
  throw new Error("BOOKING_URL must be a public HTTPS booking link.");
}

const photoFiles = new Map([
  ["founder", "marci-portrait.webp"],
  ["about", "marci-sage-blazer.webp"],
  ["salon", "salon-exterior.webp"],
  ["logo", "marci-rae-logo.webp"],
  ["training", "one-to-one-training.webp"],
  ["materials", "training-materials.webp"],
  ["hands", "hands-on-treatment.webp"],
  ["lash", "lash-lift.webp"],
  ["brow", "brow-lamination.webp"],
  ["package", "lash-and-brow-package.webp"],
]);
const suppliedFiles = new Set(await readdir("assets").catch(error => {
  if (error.code === "ENOENT") return [];
  throw error;
}));
const availablePhotos = new Map([...photoFiles].filter(([, file]) => suppliedFiles.has(file)));
const photo = (key) => availablePhotos.has(key) ? "assets/" + availablePhotos.get(key) : photos[key];

const escape = (value) => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const link = (url, label, style = "") =>
  '<a' + (style ? ' class="' + style + '"' : '') + ' href="' + escape(url) + '">' + label + '</a>';
const book = (label = "Book now") => link(booking.href, label, "button");
const photoDimensions = {
  founder: [1066, 1600], about: [1200, 1600], salon: [1536, 1024],
  logo: [1536, 1114], training: [1600, 1066], materials: [1229, 1536],
  hands: [1025, 1536], lash: [1228, 1536], brow: [1229, 1536], package: [1152, 1536],
};
const dimensions = key => availablePhotos.has(key) && photoDimensions[key]
  ? 'width="' + photoDimensions[key][0] + '" height="' + photoDimensions[key][1] + '" '
  : '';
const image = (key, alt, priority = false) =>
  '<img src="' + escape(photo(key)) + '" alt="' + escape(alt) + '" ' + dimensions(key) +
  (priority ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
const nav = [["index.html", "Home"], ["treatments.html", "Treatments & prices"], ["about.html", "About & contact"]];

function layout(file, title, description, body) {
  const navigation = nav.map(([path, name]) =>
    '<a href="' + path + '"' + (path === file ? ' aria-current="page"' : '') + '>' + escape(name) + '</a>').join("");
  return '<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escape(title) + '</title><meta name="description" content="' + escape(description) + '">' +
    '<link rel="stylesheet" href="site.css"></head><body>' +
    '<a class="skip" href="#content">Skip to content</a><header class="top"><div class="wrap header">' +
    '<a class="wordmark" href="index.html">' +
    (availablePhotos.has("logo") ? image("logo", "Marci Rae Beauty") : 'MARCI RAE<small>BEAUTY</small>') +
    '</a>' +
    '<nav aria-label="Main navigation">' + navigation + '</nav>' + book() + '</div></header>' +
    '<main id="content">' + body + '</main><footer><div class="wrap foot"><div>Marci Rae Beauty<br>Mackworth, Derby</div>' +
    '<div class="actions">' + link("treatments.html#booking-policies", "Booking policies") +
    link(instagram, "Instagram") + '</div></div></footer><script>' + "(() => {\n  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n  const observer = new IntersectionObserver(entries => {\n    for (const entry of entries) {\n      if (!entry.isIntersecting) continue;\n      entry.target.classList.add('motion-in');\n      observer.unobserve(entry.target);\n    }\n  }, { threshold: 0.06 });\n  const targets = document.querySelectorAll('.section-head, .cards > .card, .services > section, .photo-gallery > figure, .feature .split > *, .first-visit .split > *, .policies > details, .review-card, main > .split:not(:first-child) > *');\n  targets.forEach((el, i) => {\n    if (el.getBoundingClientRect().top < innerHeight * .85) return;\n    el.style.setProperty('--reveal-delay', (i % 3) * 65 + 'ms');\n    observer.observe(el);\n  });\n})();" + '</script></body></html>\n';
}

const results = [
  ["lash", "Lifted natural lashes", "A close-up of lifted natural lashes", "#lashes"],
  ["brow", "Defined brows", "A close-up of brushed and defined brows", "#brows"],
  ["package", "Lashes and brows together", "A client’s lifted lashes and styled brows", "#packages"],
].filter(([key]) => availablePhotos.has(key));
const resultGallery = results.length ? '<section class="section wrap" id="results">' +
  '<div class="section-head"><h2>Lash & brow results</h2>' + link(instagram, "More on Instagram") + '</div>' +
  '<div class="photo-gallery">' + results.map(([key, caption, alt, target]) =>
    '<figure>' + image(key, alt) + '<figcaption>' + link(target, caption) + '</figcaption></figure>'
  ).join("") + '</div></section>' : "";
const home =
  '<div class="hero"><div class="hero-text"><p class="kicker">Lash & brow salon · Mackworth, Derby</p>' +
  '<h1>Lashes &amp; brows,<br>tailored to you.</h1>' +
  '<p>Tailored lash and brow treatments with Marci, in a calm home salon where you can take a little time for yourself.</p>' +
  '<div class="actions">' + book() + link("treatments.html", "Explore treatments") + '</div></div>' +
  '<figure class="hero-photo">' + (availablePhotos.has("founder") ?
    image("founder", "Marci, founder of Marci Rae Beauty", true) :
    image("salon", "The treatment room at Marci Rae Beauty", true)) + '</figure></div>' +
  '<div class="band"><div class="wrap"><span>Over 4 years in the beauty industry</span><span>Free on-site parking</span>' +
  link(fresha + "#reviews", "Read reviews on Fresha") + '</div></div>' +
  '<section class="section wrap"><div class="section-head"><div class="stack"><p class="kicker">The treatment menu</p><h2>Brows, lashes & packages</h2></div>' +
  link("treatments.html", "View prices & timings") + '</div><div class="cards">' +
  '<article class="card treatment-card">' + (availablePhotos.has("brow") ? '<div class="card-photo">' + image("brow", "Defined brows by Marci") + '</div>' : '') + '<div class="card-copy"><h3>Brows</h3><p>From a simple wax and shape to hybrid tinting and brow lamination.</p>' +
  link("treatments.html#brows", "Brow treatments") + '</div></article>' +
  '<article class="card treatment-card">' + (availablePhotos.has("lash") ? '<div class="card-photo">' + image("lash", "Lifted natural lashes by Marci") + '</div>' : '') + '<div class="card-copy"><h3>Lashes</h3><p>Korean lash lifts, extensions and infills to suit the look you love.</p>' +
  link("treatments.html#lashes", "Lash treatments") + '</div></article>' +
  '<article class="card treatment-card">' + (availablePhotos.has("package") ? '<div class="card-photo">' + image("package", "Lash and brow results by Marci") + '</div>' : '') + '<div class="card-copy"><h3>Lash & brow packages</h3><p>Pair your favourite lash and brow treatments in a single visit.</p>' +
  link("treatments.html#packages", "View packages") + '</div></article></div></section>' +
  '<section class="section feature"><div class="wrap split"><figure>' + (availablePhotos.has("salon") ?
    image("salon", "Exterior of the Marci Rae Beauty salon") : image("treatment", "Lash treatment in progress")) +
  '</figure><div class="stack"><p class="kicker">Meet Marci</p><h2>A little time for yourself</h2>' +
  '<p>I’m Marci, the face behind Marci Rae Beauty. I specialise in natural lash and brow enhancements and tailor each appointment to you.</p>' +
  '<div class="actions">' + link("about.html", "More about Marci", "button secondary") +
  link("about.html#training", "Explore 1-to-1 training") + '</div></div></div></section>';

const keys = ["brows", "lashes", "packages", "patch-tests"];
const menus = treatments.map(([category, items], index) =>
  '<section id="' + keys[index] + '"><h2>' + escape(category) + '</h2><ul class="menu">' +
  items.map(([name, price, duration]) => '<li><span>' + escape(name) +
    (duration ? '<small>' + escape(duration) + '</small>' : '') + '</span><strong>' +
    (price ? '£' + price : 'Free') + '</strong></li>').join("") + '</ul></section>').join("");

const reviewCard = ({ quote, author, detail, stars = false }) =>
  '<figure class="review-card">' +
  (stars ? '<div class="review-stars" aria-label="5 out of 5 stars">★★★★★</div>' : '') +
  '<blockquote>' + quote.map(p => '<p>' + escape(p) + '</p>').join("") +
  '</blockquote><figcaption><strong>' + escape(author) + '</strong><span>' + escape(detail) +
  '</span></figcaption></figure>';

const treatmentReviews = '<section class="section wrap review-section" id="treatment-reviews">' +
  '<div class="section-head"><h2>Kind words from clients</h2>' +
  link(fresha + "#reviews", "Read more on Fresha") + '</div><div class="review-grid">' +
  reviewCard({stars:true, author:"Farhaana A.", detail:"Fresha review · 22 May 2026", quote:[
    "Second time visiting Marci and I honestly couldn’t recommend her enough 🤍 She’s so warm and welcoming, and instantly makes you feel comfortable. Her studio is so aesthetically pleasing, cosy, and relaxing. She really listens to what you want and always brings your vision to life perfectly with both lashes and brows. Such a lovely, chatty person who makes you feel more like a friend than a client — obsessed every time! Thank you 🤍x"
  ]}) +
  reviewCard({stars:true, author:"Nicolle D.", detail:"Fresha review · 30 April 2026", quote:[
    "Marci was amazing! As a first time client travelling from far away and booking for my pre wedding treatments in the Derby area, she went above and beyond! My lashes and brows have never looked better and I feel so confident for my big day. She really listened to what I wanted and my lashes are perfect. So many little touches to make the experience special. Thank you! 🤍"
  ]}) + '</div></section>';

const trainingReview = '<div class="wrap training-review"><h3>What students say</h3>' +
  reviewCard({author:"Masterclass student", detail:"Korean lash lift training", quote:[
    "I just want to thank you for the masterclass yesterday as I now feel confident in offering Korean lash lifts as part of my services. You explained every step so well, answered every question and gave me all the tips and tricks which make such a difference.",
    "You made me feel so comfortable and welcomed me with tea and flowers which was so cute!",
    "I chose to come and do my masterclass with you as I have seen how much you have flourished since you started your business, your doing great and I wanted to know more about how you achieve your results ! 🤍 Xx"
  ]}) + '</div>';

const treatmentPage =
  '<section class="intro"><div class="wrap stack"><p class="kicker">Marci Rae Beauty</p><h1>Treatments & prices</h1>' +
  '<p>Explore popular treatments below. The booking menu has the complete list, with prices, timings and available appointments.</p>' + book("See full menu & book") + '</div></section>' +
  '<div class="wrap section services">' + menus + '</div>' + resultGallery + treatmentReviews +
  '<section class="section first-visit"><div class="wrap split"><div class="stack"><h2>Planning your first visit?</h2>' +
  '<p>Check whether your treatment needs a patch test before choosing your appointment. If you’re unsure which service to choose, start with a free consultation (includes patch test).</p>' +
  '<div class="actions">' + link("#patch-tests", "See patch-test options", "button secondary") +
  link("#booking-policies", "Read booking policies") + '</div></div>' +
  (availablePhotos.has("hands") ? '<figure>' + image("hands", "Marci working on a client’s brows at the salon") + '</figure>' : '') +
  '</div></section>' +
  '<section class="section feature" id="booking-policies"><div class="wrap policies stack"><h2>Booking policies</h2>' +
  '<details open><summary>Patch testing</summary><p>Book a patch test at least 24 hours before a Korean lash lift, brow lamination or any treatment that includes tint. If you’ve had the treatment elsewhere, you’ll still need a patch test with Marci. Patch testing for extensions is optional and can be requested by message. If you miss a required patch test, the cancellation policy applies to your treatment booking.</p></details>' +
  '<details><summary>Deposits, changes & cancellations</summary><p>Single treatments require a £10 deposit and packages require a 50% deposit. Patch tests and consultations with a patch test are free. The remaining treatment balance is due by cash or bank transfer on the day.</p>' +
  '<p>Give at least 48 hours’ notice to reschedule and keep your deposit. Deposits can be transferred to a new appointment within 30 days. Changes or cancellations with less than 48 hours’ notice forfeit the deposit. Cancellations with less than 24 hours’ notice and missed appointments are subject to Marci’s full treatment charge. Please contact Marci if you need to change or cancel.</p></details>' +
  '<details><summary>Infills & getting ready</summary><p>Marci infills her own lash work. If you have extensions from another technician, book a removal and a full set. If less than half your extensions remain, the appointment is treated as a full set. Please arrive with clean lashes and an eye area free of makeup, mascara and lash glue.</p></details>' +
  '<details><summary>Arrival, lateness & treatment concerns</summary><p>The salon is in Mackworth, Derby. Your private booking confirmation will include the address and parking instructions. Please message Marci when you arrive and leave neighbouring driveways clear. If you’re over 10 minutes late, Marci may need to cancel and the full treatment cost may be due. Please raise any treatment concerns with Marci within 48 hours so she can help.</p></details></div></section>';

const about =
  '<section class="section wrap split"><div class="stack"><p class="kicker">About Marci Rae Beauty</p><h1>Hi, I’m Marci.</h1>' +
  '<p>I specialise in natural lash and brow enhancements, with a focus on healthy results. I’ve worked in the beauty industry for over 4 years and now teach other artists how to refine their techniques and grow their businesses.</p>' +
  '<p>My home salon in Mackworth is a calm space to take a moment for yourself. I tailor each appointment around your features and the result you’re after.</p>' +
  book("Book a treatment") + '</div><figure class="portrait">' + image(availablePhotos.has("about") ? "about" : "marci", "Marci, owner of Marci Rae Beauty", true) + '</figure></section>' +
  '<section class="section feature" id="training"><div class="wrap split"><div class="training-photos"><figure>' + (availablePhotos.has("training") ? image("training", "Marci discussing a training workbook with a student") :
    image("treatment", "Hands-on lash treatment at Marci Rae Beauty")) +
  '</figure>' + (availablePhotos.has("materials") ? '<figure>' + image("materials", "Masterclass training materials, certificate, laptop and flowers") + '</figure>' : '') + '</div><div class="stack"><p class="kicker">For lash & brow artists</p><h2>1-to-1 training</h2>' +
  '<p>Want to advance your techniques or build confidence in your beauty business? Message me on Instagram to discuss training and availability.</p>' +
  link(instagram, "Enquire on Instagram", "button") + '</div></div>' + trainingReview + '</section>' +
  '<section class="section wrap split"><div class="stack"><h2>Contact & find me</h2>' +
  '<p>Mackworth, Derby · Free on-site parking. I’ll send the exact address and arrival instructions with your booking confirmation.</p>' +
  '<div class="actions">' + link("tel:+447470020525", "07470 020525") +
  link("mailto:marcicook01@gmail.com", "Email Marci") + '</div></div><div class="stack"><h3>Opening hours</h3><dl class="hours">' +
  hours.map(([day, time]) => '<div><dt>' + escape(day) + '</dt><dd>' + escape(time) + '</dd></div>').join("") +
  '</dl></div></section>';

const pages = [
  ["index.html", "Marci Rae Beauty | Lash & Brow Specialist in Derby", "Natural lash and brow treatments by Marci in Mackworth, Derby. Explore Korean lash lifts, brow lamination and treatment packages.", home],
  ["treatments.html", "Treatments & Prices | Marci Rae Beauty", "Explore lash lifts, brow lamination, tints, lash infills, treatment packages and free patch tests in Mackworth, Derby.", treatmentPage],
  ["about.html", "About, Training & Contact | Marci Rae Beauty", "Meet Marci, a lash and brow specialist in Mackworth, Derby, and enquire about one-to-one beauty training.", about],
];

await mkdir("dist", { recursive: true });
await Promise.all(pages.map(([file, title, description, body]) =>
  writeFile("dist/" + file, layout(file, title, description, body))));
await copyFile("site.css", "dist/site.css");
if (availablePhotos.size) {
  await mkdir("dist/assets", { recursive: true });
  await Promise.all([...availablePhotos.values()].map(file =>
    copyFile("assets/" + file, "dist/assets/" + file)));
}

await copyFile("responsive-check.html", "dist/responsive-check.html");
