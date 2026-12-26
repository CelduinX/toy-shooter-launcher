// Zeigt die Beiträge aus news.json, neueste zuerst, und fragt alle fünf Minuten nach neuen.
"use strict";

const box = document.getElementById("news");
const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "UTC" });
const key = (entry) => `${entry.datum} ${entry.titel}`;
let shown = "";

// Beiträge vom letzten Besuch. Ohne Speicher gilt einfach alles als neu.
let seen = new Set();
try { seen = new Set(JSON.parse(localStorage.getItem("gesehen")) || []); } catch { /* bleibt leer */ }

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function article(entry) {
  const node = element("article");
  if (entry.bild) {
    const image = element("img");
    image.src = entry.bild;
    image.alt = entry.bildtext || "";
    image.width = 1280;
    image.height = 720;
    node.append(image);
  }
  const text = element("div");
  text.className = "text";
  const time = element("time", dateFormat.format(new Date(entry.datum)));
  time.dateTime = entry.datum;
  if (!seen.has(key(entry))) {
    const badge = element("span", "Neu");
    badge.className = "neu";
    time.prepend(badge);
  }
  text.append(time, element("h3", entry.titel));
  for (const absatz of entry.text) text.append(element("p", absatz));
  if (entry.link && entry.link.startsWith("https://")) {
    const link = element("a", entry.linktext || "Mehr dazu");
    link.href = entry.link;
    link.target = "_blank";
    link.rel = "noopener";
    text.append(link);
  }
  node.append(text);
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
    try { localStorage.setItem("gesehen", JSON.stringify(entries.map(key))); } catch { /* nicht wichtig */ }
  } catch {
    // Bereits gezeigte Beiträge bleiben stehen, wenn das Netz kurz weg ist.
    if (!shown) box.replaceChildren(element("p", "Die News sind gerade nicht erreichbar. Gleich wird es noch mal versucht."));
  }
}

// Im Browser ist Platz genug, im Launcher bleibt die Liste zugeklappt.
document.getElementById("steuerung").open = !document.documentElement.classList.contains("im-launcher");

load();
setInterval(load, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
