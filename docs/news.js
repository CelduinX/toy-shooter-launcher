// Zeigt die Beiträge aus news.json, neueste zuerst, und fragt alle fünf Minuten nach neuen.
"use strict";

const box = document.getElementById("news");
const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "UTC" });
let shown = "";

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function article(entry) {
  const node = element("article");
  const time = element("time", dateFormat.format(new Date(entry.datum)));
  time.dateTime = entry.datum;
  node.append(time, element("h2", entry.titel));
  if (entry.bild) {
    const image = element("img");
    image.src = entry.bild;
    image.alt = entry.bildtext || "";
    node.append(image);
  }
  for (const absatz of entry.text) node.append(element("p", absatz));
  if (entry.link && entry.link.startsWith("https://")) {
    const link = element("a", entry.linktext || "Mehr dazu");
    link.href = entry.link;
    link.target = "_blank";
    link.rel = "noopener";
    node.append(link);
  }
  return node;
}

async function load() {
  try {
    const response = await fetch("news.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    const raw = await response.text();
    if (raw === shown) return;
    const entries = JSON.parse(raw).sort((a, b) => b.datum.localeCompare(a.datum));
    box.replaceChildren(...entries.map(article));
    shown = raw;
  } catch {
    // Bereits gezeigte Beiträge bleiben stehen, wenn das Netz kurz weg ist.
    if (!shown) box.replaceChildren(element("p", "Die News sind gerade nicht erreichbar. Gleich wird es noch mal versucht."));
  }
}

load();
setInterval(load, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
