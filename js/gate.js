/* Entry window: language + music, asked on every visit.
   Nothing is stored. No localStorage, no cookie. A reload starts at this window again.
   The click on a language button is the gesture that starts the music, so the music
   begins on that click. Choosing the other language swaps the page inside the same
   document (no reload), so the playing music is not cut and no second tap is needed. */
(function () {
  "use strict";
  var d = document,
    root = d.documentElement,
    pageLang = root.lang === "ar" ? "ar" : "en",
    base = root.dataset.root || "";
  /* clean up anything an older version of the site stored */
  try {
    localStorage.removeItem("ma_lang");
    localStorage.removeItem("ma_music");
  } catch (e) {}

  var state = { done: false, lang: pageLang, music: true };
  var carried = window.__maGate;
  window.__maGate = null;

  function finish() {
    if (state.done) return;
    state.done = true;
    root.classList.remove("gate-on");
    var g = d.getElementById("gate");
    if (g) g.remove();
    d.dispatchEvent(new CustomEvent("ma-gate-done", { detail: state }));
  }

  /* Move to the other language page inside this same document, keeping the music. */
  function swap(lang) {
    var url = new URL(base + (lang === "ar" ? "ar/" : ""), location.href);
    url.hash = location.hash;
    return fetch(url.href, { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("page");
        return r.text();
      })
      .then(function (html) {
        window.__maGate = { lang: lang, music: state.music };
        history.replaceState(null, "", url.pathname + url.search + url.hash);
        d.open();
        d.write(html);
        d.close();
      })
      .catch(function () {
        location.href = url.href;
      });
  }

  window.MaGate = {
    state: state,
    isDone: function () {
      return state.done;
    },
    swap: swap,
  };

  /* Arrived through a language swap: the choice was already made, skip the window. */
  if (carried && carried.lang === pageLang) {
    state.music = carried.music;
    state.done = true;
    return;
  }

  root.classList.add("gate-on");

  var T = {
    en: { h: "Choose your language", m: "Music", on: "On", off: "Off" },
    ar: { h: "اختار اللغة", m: "الموسيقى", on: "شغّال", off: "مقفول" },
  };

  function build() {
    var g = d.createElement("div");
    g.id = "gate";
    g.className = "gate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-modal", "true");
    g.setAttribute("aria-labelledby", "gate-h");
    g.innerHTML =
      '<div class="gate-card">' +
      '<p class="gate-mark">Mostafa <b>Alaa</b></p>' +
      '<h1 id="gate-h" class="gate-h"><span lang="en">' + T.en.h +
      '</span><span lang="ar" dir="rtl">' + T.ar.h + "</span></h1>" +
      '<div class="gate-langs">' +
      '<button type="button" class="gate-lang" data-lang="en" lang="en">English</button>' +
      '<button type="button" class="gate-lang" data-lang="ar" lang="ar" dir="rtl">العربية</button>' +
      "</div>" +
      '<button type="button" class="gate-music" id="gateMusic" role="switch" aria-checked="true">' +
      '<span class="gate-track"><i></i></span>' +
      '<span class="gate-mlabel"><span lang="en">' + T.en.m + " · <em>" + T.en.on +
      '</em></span><span lang="ar" dir="rtl">' + T.ar.m + " · <em>" + T.ar.on + "</em></span></span>" +
      "</button>" +
      "</div>";
    d.body.appendChild(g);

    var sw = g.querySelector("#gateMusic");
    function paint() {
      sw.setAttribute("aria-checked", state.music ? "true" : "false");
      sw.classList.toggle("off", !state.music);
      var ems = sw.querySelectorAll("em");
      ems[0].textContent = state.music ? T.en.on : T.en.off;
      ems[1].textContent = state.music ? T.ar.on : T.ar.off;
    }
    sw.addEventListener("click", function () {
      state.music = !state.music;
      paint();
    });

    g.querySelectorAll(".gate-lang").forEach(function (b) {
      b.addEventListener("click", function () {
        var lang = b.dataset.lang;
        state.lang = lang;
        /* start the music right here, on the click */
        if (typeof Jazz !== "undefined") {
          if (state.music) Jazz.start(true, true);
          else Jazz.stop();
        }
        if (lang === pageLang) finish();
        else {
          b.disabled = true;
          swap(lang);
        }
      });
    });

    /* Closed without choosing (Escape or a click outside the card): stay in the
       language of this page, music off. Nothing is stored. */
    function dismiss() {
      state.music = false;
      if (typeof Jazz !== "undefined") Jazz.stop();
      finish();
    }
    g.addEventListener("click", function (e) {
      if (e.target === g) dismiss();
    });
    d.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape" && !state.done) {
        d.removeEventListener("keydown", esc);
        dismiss();
      }
    });
    var first = g.querySelector(".gate-lang");
    if (first) first.focus({ preventScroll: true });
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build);
  else build();
})();
