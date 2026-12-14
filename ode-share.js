/*
 * OneDreamEach — complete share bar + Dream Chain counter (additive)
 *
 * - Dream page (/dream/N): share the dream on WhatsApp, Telegram, Facebook, X
 *   and send the 9:16 card to Stories / TikTok / Instagram.
 * - Success page: invite the next dreamer with the personal link /?ref=N.
 * - Shows the REAL number of people who joined through the dream
 *   (from /api/chain-stats). Nothing is invented: if it is 0, it says so.
 *
 * The existing buttons are left untouched; this only adds a row.
 */
(function () {
  "use strict";

  var ORIGIN = location.origin;

  function pad(n) { return String(n).padStart(6, "0"); }
  function enc(v) { return encodeURIComponent(v); }
  function open(url) { window.open(url, "_blank", "noopener,noreferrer"); }

  function addStyle() {
    if (document.getElementById("ode-share-style")) return;
    var s = document.createElement("style");
    s.id = "ode-share-style";
    s.textContent =
      ".ode-share{margin:16px auto 0;width:min(100%,640px);padding:16px;border-radius:20px;" +
      "border:1px solid rgba(34,228,238,.22);background:linear-gradient(145deg,rgba(6,16,26,.82),rgba(20,12,34,.78));" +
      "box-shadow:0 0 30px rgba(34,228,238,.06),0 0 26px rgba(246,198,75,.05);text-align:left}" +
      ".ode-share-title{display:block;color:#f6c64b;font:800 10px/1 'Space Grotesk',system-ui,sans-serif;letter-spacing:.18em;margin:0 0 10px}" +
      ".ode-share-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}" +
      ".ode-share-btn{appearance:none;min-height:52px;padding:0 12px;border-radius:14px;border:1px solid rgba(255,255,255,.12);" +
      "background:rgba(255,255,255,.05);color:#f5f9fb;font:800 12px/1 'Space Grotesk',system-ui,sans-serif;letter-spacing:.08em;" +
      "cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;" +
      "transition:transform .15s ease,border-color .15s ease,background .15s ease}" +
      ".ode-share-btn:active{transform:scale(.97)}" +
      ".ode-share-btn:hover{border-color:rgba(34,228,238,.5)}" +
      ".ode-share-btn i{width:8px;height:8px;border-radius:50%;background:var(--c,#22e4ee);box-shadow:0 0 10px var(--c,#22e4ee);flex:none}" +
      ".ode-share-btn.wide{grid-column:1/-1;min-height:58px;border-color:rgba(246,198,75,.45);" +
      "background:linear-gradient(90deg,rgba(246,198,75,.14),rgba(34,228,238,.12))}" +
      ".ode-share-note{margin:10px 2px 0;color:#9db2bd;font:600 11px/1.45 'Space Grotesk',system-ui,sans-serif}" +
      ".ode-share-stat{margin:12px 0 0;padding:11px 12px;border-radius:12px;background:rgba(34,228,238,.07);" +
      "border:1px solid rgba(34,228,238,.18);color:#d6eef2;font:700 12px/1.4 'Space Grotesk',system-ui,sans-serif}" +
      ".ode-share-stat b{color:#f6c64b;font-size:15px}" +
      ".ode-share-toast{min-height:16px;margin:8px 2px 0;color:#7ee0d0;font:700 11px/1.3 'Space Grotesk',system-ui,sans-serif}";
    document.head.appendChild(s);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        ta.remove();
        resolve();
      } catch (e) { reject(e); }
    });
  }

  function mount(host, o) {
    if (!host || host.getAttribute("data-ode-share") === "1") return;
    host.setAttribute("data-ode-share", "1");
    addStyle();

    var message = o.text + "\n" + o.url;

    var box = document.createElement("div");
    box.className = "ode-share";
    box.innerHTML =
      '<span class="ode-share-title">' + o.title + "</span>" +
      '<div class="ode-share-grid">' +
        '<button type="button" class="ode-share-btn wide" data-k="story" style="--c:#f6c64b"><i></i>STORIES · TIKTOK · INSTAGRAM</button>' +
        '<button type="button" class="ode-share-btn" data-k="wa" style="--c:#25d366"><i></i>WHATSAPP</button>' +
        '<button type="button" class="ode-share-btn" data-k="tg" style="--c:#2aabee"><i></i>TELEGRAM</button>' +
        '<button type="button" class="ode-share-btn" data-k="fb" style="--c:#4c8bf5"><i></i>FACEBOOK</button>' +
        '<button type="button" class="ode-share-btn" data-k="x" style="--c:#ffffff"><i></i>X</button>' +
        '<button type="button" class="ode-share-btn wide" data-k="copy" style="--c:#22e4ee"><i></i>COPY ' + o.copyLabel + "</button>" +
      "</div>" +
      '<p class="ode-share-note">' + o.note + "</p>" +
      '<div class="ode-share-stat" hidden></div>' +
      '<div class="ode-share-toast" role="status" aria-live="polite"></div>';

    host.insertAdjacentElement("afterend", box);

    var toast = box.querySelector(".ode-share-toast");
    function say(t) {
      toast.textContent = t;
      clearTimeout(say.t);
      say.t = setTimeout(function () { toast.textContent = ""; }, 2600);
    }

    box.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-k]");
      if (!btn) return;
      var k = btn.getAttribute("data-k");

      if (k === "wa") open("https://wa.me/?text=" + enc(message));
      else if (k === "tg") open("https://t.me/share/url?url=" + enc(o.url) + "&text=" + enc(o.text));
      else if (k === "fb") open("https://www.facebook.com/sharer/sharer.php?u=" + enc(o.url));
      else if (k === "x") open("https://twitter.com/intent/tweet?text=" + enc(o.text) + "&url=" + enc(o.url));
      else if (k === "copy") {
        copy(message).then(function () { say("COPIED ✦ SEND IT ANYWHERE"); },
                           function () { say("COULDN'T COPY · TRY WHATSAPP"); });
      } else if (k === "story") {
        var cardBtn = document.querySelector(o.cardSelector);
        if (cardBtn) {
          cardBtn.click();
          say("OPENING YOUR 9:16 CARD…");
        } else {
          say("CARD NOT READY YET · TRY AGAIN");
        }
      }
    });

    /* Real chain counter — no invented numbers. */
    fetch("/api/chain-stats?number=" + enc(o.number), { headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.direct !== "number") return;
        var stat = box.querySelector(".ode-share-stat");
        if (d.direct > 0) {
          stat.innerHTML = "✦ <b>" + d.direct + "</b> " + (d.direct === 1 ? "person has" : "people have") +
            " joined OneDreamEach through Dream #" + pad(o.number) +
            (d.chain > d.direct ? " · chain of <b>" + d.chain + "</b>" : "");
          stat.hidden = false;
        } else if (o.emptyStat) {
          stat.textContent = o.emptyStat;
          stat.hidden = false;
        }
      })
      .catch(function () {});
  }

  /* ---------- Dream page: /dream/N ---------- */
  function initDreamPage() {
    var m = location.pathname.match(/^\/dream\/(\d+)\/?$/);
    var host = document.querySelector("#share-actions .share-actions");
    if (!m || !host) return false;
    var n = Number(m[1]);
    mount(host, {
      number: n,
      url: ORIGIN + "/dream/" + n,
      text: "Dream #" + pad(n) + " on OneDreamEach 🌍 One million people. One dream each.",
      title: "SEND THIS DREAM TO SOMEONE",
      copyLabel: "DREAM LINK + MESSAGE",
      note: "Anyone who opens this page and leaves their own dream is counted in this dream's chain.",
      cardSelector: "#share-card"
    });
    return true;
  }

  /* ---------- Success page: personal invite ---------- */
  function initSuccessPage() {
    var section = document.getElementById("dream-chain");
    var host = document.querySelector("#dream-chain .dream-chain-actions");
    var num = document.getElementById("chain-current-number");
    if (!section || !host || !num) return false;

    function tryMount() {
      if (section.hidden) return;
      var n = parseInt(num.textContent, 10);
      if (!n || n < 1) return;
      mount(host, {
        number: n,
        url: ORIGIN + "/?ref=" + n,
        text: "I just claimed Dream #" + pad(n) + " on OneDreamEach 🌍 Leave one real dream — you're next.",
        title: "INVITE THE NEXT DREAMER · YOUR PERSONAL LINK",
        copyLabel: "MY INVITE LINK",
        note: "Your link is personal: every dream claimed through it is counted in your chain.",
        emptyStat: "When someone joins through your link, you'll see the count here.",
        cardSelector: "#share-story"
      });
    }

    new MutationObserver(tryMount).observe(section, { attributes: true, childList: true, subtree: true, characterData: true });
    tryMount();
    return true;
  }

  function start() {
    if (!initDreamPage()) initSuccessPage();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
