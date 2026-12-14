/*
 * OneDreamEach — live Dream Card preview on the home claim flow.
 * Replaces the old text-box preview with the real cosmic card, drawn by
 * ode-card.js, and redraws it as the visitor types. The original preview
 * elements stay in the page (hidden), so the existing form code keeps working.
 */
(function () {
  "use strict";

  function start() {
    var card = document.querySelector(".claim-compact-card");
    if (!card || !window.ODECard || card.classList.contains("ode-on")) return;

    var style = document.createElement("style");
    style.textContent =
      "body[data-ode-page] .claim-compact-card.ode-on," +
      ".claim-compact-card.ode-on{padding:0!important;border:0!important;background:none!important;" +
      "box-shadow:0 26px 70px rgba(0,0,0,.45),0 0 44px rgba(34,228,238,.10),0 0 36px rgba(246,198,75,.08)!important;" +
      "border-radius:22px!important;overflow:hidden}" +
      ".claim-compact-card.ode-on:before,.claim-compact-card.ode-on:after{display:none!important}" +
      ".claim-compact-card.ode-on>*:not(canvas){display:none!important}" +
      ".ode-claim-card-canvas{display:block;width:100%;height:auto;aspect-ratio:2/3;background:#020507}";
    document.head.appendChild(style);

    var canvas = document.createElement("canvas");
    canvas.className = "ode-claim-card-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Official Dream Card preview");
    card.appendChild(canvas);
    card.classList.add("ode-on");

    function text(id) {
      var el = document.getElementById(id);
      return el ? String(el.textContent || "").trim() : "";
    }

    function read() {
      var dream = text("claim-preview-dream");
      return {
        dream_number: parseInt(text("claim-preview-number"), 10) || 1,
        dream_text: dream,
        nickname: text("claim-preview-nickname") || "Your name",
        country: text("claim-preview-country") || "World"
      };
    }

    var busy = false, again = false, lastKey = "", timer = null;

    function render() {
      var data = read();
      var key = JSON.stringify(data);
      if (key === lastKey) return;
      if (busy) { again = true; return; }
      busy = true;
      lastKey = key;
      window.ODECard.draw(canvas, data, { format: "card" })
        .catch(function (error) { console.warn("Claim card preview:", error); })
        .then(function () {
          busy = false;
          if (again) { again = false; render(); }
        });
    }

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(render, 220);
    }

    var observer = new MutationObserver(schedule);
    ["claim-preview-number", "claim-preview-country", "claim-preview-dream", "claim-preview-nickname"]
      .forEach(function (id) {
        var el = document.getElementById(id);
        if (el) observer.observe(el, { childList: true, characterData: true, subtree: true });
      });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
