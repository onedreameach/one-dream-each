/*
 * OneDreamEach — Wall: opens every Dream as the official cosmic Dream Card.
 * The original modal elements stay in the page (hidden), so the Wall's own
 * code (like button, share, "open page", find flow) keeps working untouched.
 */
(function () {
  "use strict";

  function start() {
    var number = document.getElementById("wall-v1-modal-number");
    var modal = document.getElementById("wall-v1-modal");
    if (!number || !modal || !window.ODECard) return;

    var spot = modal.querySelector(".wall-v1-spotlight");
    var top = modal.querySelector(".wall-v1-spot-top");
    if (!spot || !top) return;

    var style = document.createElement("style");
    style.textContent =
      ".ode-wall-card{display:block;width:min(100%,340px);height:auto;aspect-ratio:2/3;margin:6px auto 12px;" +
      "border-radius:18px;background:#020507;box-shadow:0 18px 46px rgba(0,0,0,.5),0 0 30px rgba(34,228,238,.10),0 0 24px rgba(246,198,75,.08)}" +
      ".wall-v1-spotlight.ode-card-on .wall-v1-spot-top,.wall-v1-spotlight.ode-card-on #wall-v1-modal-text," +
      ".wall-v1-spotlight.ode-card-on .wall-v1-person{display:none!important}";
    document.head.appendChild(style);

    var canvas = document.createElement("canvas");
    canvas.className = "ode-wall-card";
    canvas.setAttribute("role", "img");
    top.parentNode.insertBefore(canvas, top);
    spot.classList.add("ode-card-on");

    var lastKey = "", busy = false, again = false;

    function render() {
      var d = window.__odeWallActiveDream;
      if (!d || !d.dream_number) return;
      var data = {
        dream_number: d.dream_number,
        dream_text: d.dream_text || "",
        nickname: d.nickname || "Anonymous",
        country: d.country || "World",
        instagram: d.instagram,
        tiktok: d.tiktok
      };
      var key = JSON.stringify(data);
      if (key === lastKey) return;
      if (busy) { again = true; return; }
      busy = true;
      lastKey = key;
      canvas.setAttribute("aria-label", "Dream #" + data.dream_number + ": " + data.dream_text);
      window.ODECard.draw(canvas, data, { format: "card" })
        .catch(function (e) { console.warn("Wall card:", e); })
        .then(function () { busy = false; if (again) { again = false; render(); } });
    }

    new MutationObserver(render).observe(number, { childList: true, characterData: true, subtree: true });
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
