// Im Launcher stehen Titelbild und Download schon daneben, dort zeigt die Seite nur die News.
// Läuft vor dem ersten Zeichnen, damit nichts springt.
"use strict";
if (window.chrome && window.chrome.webview) document.documentElement.classList.add("im-launcher");
