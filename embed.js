// Embed mode for portfolio previews: add ?embed to a demo's URL.
// Hides the demo's own control bar and hint line, and keeps "Play demo" demos playing on a loop.
(() => {
  if (!new URLSearchParams(location.search).has("embed")) return;
  document.documentElement.classList.add("embed");
  const css = document.createElement("style");
  css.textContent = "html.embed .ctrl,html.embed .controls,html.embed p.hint,html.embed .hintline,html.embed [data-embed-hide]{display:none!important}";
  document.head.appendChild(css);
  const start = () => {
    // most demos hide their chrome on H
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "h", bubbles: true }));
    const play = document.getElementById("play");
    if (play && /play/i.test(play.textContent)) {
      play.click();
      // demos ignore the click while they're running, so this just restarts each one when it ends
      setInterval(() => { if (!document.hidden) play.click(); }, 2500);
    }
  };
  if (document.readyState === "complete") setTimeout(start, 500); else addEventListener("load", () => setTimeout(start, 500));
})();
