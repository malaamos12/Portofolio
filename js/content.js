/* Content renderer.
   Reads window.SITE_CONTENT (js/content/en.js or js/content/ar.js) and fills
   the page: texts, images, links, list sections and section order. Loaded
   before js/main.js, which then wires up interactions on the rendered DOM.
   See docs/CONTENT.md. */
(function () {
  "use strict";
  const C = window.SITE_CONTENT;
  if (!C) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const get = (path) =>
    path.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  const ROOT = document.documentElement.dataset.root || "";

  /* ---------- meta ---------- */
  if (C.meta) {
    document.title = C.meta.title;
    const md = $('meta[name="description"]');
    if (md) md.setAttribute("content", C.meta.description);
  }

  /* ---------- simple text / html injection ---------- */
  $$("[data-k]").forEach((e) => {
    const v = get(e.dataset.k);
    if (v != null) e.textContent = v;
  });
  $$("[data-kh]").forEach((e) => {
    const v = get(e.dataset.kh);
    if (v != null) e.innerHTML = v;
  });
  $$("[data-attr-alt]").forEach((e) => {
    const v = get(e.getAttribute("data-attr-alt"));
    if (v != null) e.setAttribute("alt", v);
  });
  $$("[data-attr-data-title]").forEach((e) => {
    const v = get(e.getAttribute("data-attr-data-title"));
    if (v != null) e.dataset.title = v;
  });
  $$("[data-href]").forEach((e) => {
    const v = get(e.dataset.href);
    if (v != null) e.setAttribute("href", v);
  });

  /* ---------- icons ---------- */
  const ICONS = {
    target:
      '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="3.5"/><path d="M24 24 L41 7 M33 7 h8 v8"/>',
    content: '<rect height="30" rx="5" width="38" x="5" y="9"/><path d="M20 17 L33 24 L20 31 Z"/>',
    ads: '<path d="M7 19 v10 h9 l19 10 V9 L16 19 Z"/><path d="M16 29 l3 11"/><path d="M40 18 q3 6 0 12"/>',
    track: '<path d="M6 41 V7"/><path d="M6 41 H43"/><path d="M11 33 l10 -11 8 6 14 -17"/>',
    training:
      '<circle cx="16" cy="15" r="6"/><circle cx="34" cy="17" r="5"/><path d="M5 39 c0 -9 6 -13 11 -13 s11 4 11 13"/><path d="M30 28 c6 0 13 3 13 11"/>',
    identity:
      '<circle cx="24" cy="24" r="18"/><path d="M24 13 l3.2 6.6 7.3 1 -5.3 5.1 1.3 7.2 -6.2 -3.4 -6.2 3.4 1.3 -7.2 -5.3 -5.1 7.3 -1 Z"/>',
    design: '<path d="M30 8 L40 18 L18 40 L8 40 L8 30 Z"/><path d="M27 11 L37 21"/>',
    production:
      '<rect x="6" y="18" width="36" height="24" rx="4"/><path d="M6 26 h36"/><path d="M14 18 l6 8 M24 18 l6 8 M34 18 l6 8"/>',
    creator:
      '<rect x="7" y="9" width="34" height="24" rx="5"/><path d="M15 17 h18 M15 23 h12"/><path d="M20 33 l-4 7 8 -3"/>',
    photo:
      '<rect x="6" y="14" width="36" height="26" rx="5"/><circle cx="24" cy="27" r="8"/><path d="M16 14 l3 -5 h10 l3 5"/>',
    code: '<path d="M17 14 L7 24 L17 34"/><path d="M31 14 L41 24 L31 34"/><path d="M27 9 L21 39"/>',
  };
  const icon = (name) =>
    '<svg aria-hidden="true" class="ico" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 48 48">' +
    (ICONS[name] || ICONS.target) +
    "</svg>";

  /* ---------- how ---------- */
  const howSteps = $("#howSteps");
  if (howSteps)
    C.how.steps.forEach((s) => {
      const d = el("div", "pr");
      d.append(el("span", "no", esc(s.n)), el("h3", null, esc(s.t)), el("p", null, esc(s.d)));
      howSteps.append(d);
    });

  /* ---------- top results strip ---------- */
  const trGrid = $("#trGrid");
  if (trGrid && C.topresults)
    C.topresults.items.forEach((r) => {
      const a = el("a", "trcard");
      a.href = r.href;
      a.append(
        el("span", "trtag", esc(r.tag)),
        el("b", null, esc(r.big)),
        el("span", "trfor", esc(r.for)),
        el("span", "trout", esc(r.out)),
        el("span", "trdid", esc(r.did))
      );
      trGrid.append(a);
    });

  /* ---------- metrics ---------- */
  const mRow = $("#metricsRow");
  if (mRow)
    C.metrics.items.forEach((m) => {
      const d = el("div", "m");
      const b = el("b", null, esc(m.count + m.suf));
      if (String(m.count + m.suf).length > 6) b.classList.add("long");
      b.dataset.count = m.count;
      b.dataset.dec = m.dec;
      b.dataset.suf = m.suf;
      d.append(b, el("span", null, esc(m.label)));
      mRow.append(d);
    });

  /* ---------- services ---------- */
  const svcGrid = $("#svcGrid");
  if (svcGrid)
    C.services.items.forEach((s) => {
      const d = el("div", "svc");
      d.innerHTML = icon(s.icon);
      d.append(
        el("h3", null, s.t),
        el("p", null, esc(s.d)),
        el("span", "who " + (s.who === "team" ? "tm" : "me"), esc(s.whoLabel))
      );
      svcGrid.append(d);
    });

  /* ---------- team ---------- */
  const teamGrid = $("#teamGrid");
  if (teamGrid && C.team)
    C.team.members.forEach((m) => {
      const d = el("div", "member");
      const img = el("img");
      img.src = ROOT + m.img;
      img.alt = m.name;
      img.loading = "lazy";
      d.append(img, el("h3", null, esc(m.name)), el("p", "role", esc(m.role)));
      if (m.link) {
        const a = el("a", "mlink", esc(m.linkLabel));
        a.href = m.link;
        a.target = "_blank";
        a.rel = "noopener";
        d.append(a);
      }
      teamGrid.append(d);
    });

  /* ---------- projects ---------- */
  const projWrap = $("#projects");
  const adsImg = (id) => ROOT + (id.startsWith("assets/images/published-") ? id : "assets/images/ads-" + id.replace("i-mb", "") + ".jpg?v=20261122");
  const usedProof = {};
  if (projWrap)
    C.projects.forEach((p, pi) => {
      const art = el("article", "proj");
      art.id = p.id;
      const wrap = el("div", "wrap");
      const head = el("div", "head");
      const txt = el("div", "txt");
      txt.append(
        el("p", "eyebrow", C.shared.caseLabel + " " + (C.lang === "ar" ? String(pi + 1).padStart(2, "0").replace(/\d/g, (dd) => "٠١٢٣٤٥٦٧٨٩"[+dd]) : String(pi + 1).padStart(2, "0")) + " · " + p.eyebrow),
        el("h3", null, esc(p.title)),
        el("p", "plain", esc(p.plain))
      );
      if (p.site) {
        const sl = el("a", "sitelink", esc(p.site.label) + " ↗");
        sl.href = p.site.url;
        sl.target = "_blank";
        sl.rel = "noopener";
        txt.append(sl);
      }
      const cover = el("div", "cover");
      const img = el("img");
      img.alt = p.cover.alt;
      img.loading = "lazy";
      img.src = ROOT + p.cover.src;
      img.setAttribute("data-px", "");
      cover.append(img, el("span", "chip", esc(p.cover.chip)));
      head.append(txt, cover);
      const det = el("details", "data");
      det.setAttribute("data-set", "");
      det.open = true;
      const sum = el("summary");
      sum.append(el("span", null, esc(p.buildSummary || C.shared.runsSummary)));
      const inner = el("div", "inner");
      if (p.guide) inner.append(el("p", "guide", C.shared.guideHtml));
      if (p.note) inner.append(el("p", "note", esc(p.note)));
      const runs = el("div", "runs");
      (p.runs || []).forEach((r) => {
        const card = el("article", "run");
        if (r.star) card.classList.add("star");
        const top = el("div", "run-top");
        top.append(el("span", "tag", esc(r.tag)));
        if (r.badge) top.append(el("span", "roas", esc(r.badge)));
        card.append(top, el("h4", null, r.title));
        const hero = el("div", "hero-n");
        hero.append(el("b", null, esc(r.heroN)), el("span", null, esc(r.heroL)));
        card.append(hero);
        const each = el("p", "each");
        each.append(el("b", null, esc(r.eachV)), document.createTextNode(" "), el("span", null, esc(r.eachL)));
        card.append(each);
        const dl = el("dl", "mini");
        dl.dataset.cols = String(Math.min(r.mini.length, 3));
        r.mini.forEach(([k, v]) => {
          const cell = el("div", "cell");
          cell.append(el("dt", null, esc(k)), el("dd", null, esc(v)));
          dl.append(cell);
        });
        card.append(dl);
        if (r.proof) {
          usedProof[r.proof.src] = true;
          const b = el("button", "proof");
          b.type = "button";
          b.dataset.cap = r.proof.cap;
          b.setAttribute("data-lb", "");
          b.dataset.src = r.proof.src;
          const pi = el("img");
          pi.alt = r.proof.cap;
          pi.id = r.proof.src;
          pi.loading = "lazy";
          pi.src = adsImg(r.proof.src);
          b.append(pi, el("span", null, esc(C.shared.viewShot)));
          card.append(b);
        } else if (r.report) {
          const a = el("a", "proof");
          a.setAttribute("data-report", "");
          a.href = ROOT + "campaign_report.html?lang=" + C.lang;
          a.append(el("span", null, esc(C.shared.reportLink)));
          card.append(a);
        } else if (r.exp) {
          card.append(el("p", "exp", esc(r.exp)));
        }
        runs.append(card);
      });
      (p.build || []).forEach((b) => {
        const card = el("article", "run");
        const top = el("div", "run-top");
        top.append(el("span", "tag", esc(b.tag)));
        card.append(top, el("h4", null, esc(b.title)), el("p", "builddesc", esc(b.d)));
        if (b.mini) {
          const dl = el("dl", "mini");
          dl.dataset.cols = String(Math.min(b.mini.length, 3));
          b.mini.forEach(([k, v]) => {
            const cell = el("div", "cell");
            cell.append(el("dt", null, esc(k)), el("dd", null, esc(v)));
            dl.append(cell);
          });
          card.append(dl);
        }
        runs.append(card);
      });
      inner.append(runs);
      det.append(sum, inner);
      const story = el("div", "story");
      const storyItems = [
        [C.shared.storyGoal, p.goal],
        [C.shared.storyDid, p.did],
      ];
      if (p.web) storyItems.push([p.webTitle || C.shared.storyWeb, p.web]);
      storyItems.push([C.shared.storyResult, p.pres]);
      storyItems.forEach(([lb, v], i) => {
        const st = el("div", i === storyItems.length - 1 ? "st res" : "st");
        st.append(el("b", null, esc(lb)), el("p", null, esc(v)));
        story.append(st);
      });
      const band = el("div", "casestats");
      p.kpis.forEach(([v, l]) => {
        const k = el("div", "cstat");
        k.append(el("b", null, esc(v)), el("span", null, esc(l)));
        band.append(k);
      });
      wrap.append(head, story, band, det);
      art.append(wrap);
      art.hidden = true;
      const item = el("div", "caseitem");
      const rowBtn = el("button", "caserow");
      rowBtn.type = "button";
      rowBtn.setAttribute("aria-expanded", "false");
      rowBtn.setAttribute("aria-controls", p.id);
      const num = C.lang === "ar" ? String(pi + 1).padStart(2, "0").replace(/\d/g, (dd) => "٠١٢٣٤٥٦٧٨٩"[+dd]) : String(pi + 1).padStart(2, "0");
      const rt = el("span", "rtxt");
      rt.append(el("span", "rnum", esc(num)), el("b", null, esc(p.title)), el("span", "rtease", esc(p.teaser || p.plain)));
      rowBtn.append(rt, el("span", "rarr", "↓"));
      rowBtn.addEventListener("click", () => {
        const open = art.hidden;
        art.hidden = !open;
        rowBtn.setAttribute("aria-expanded", String(open));
        item.classList.toggle("open", open);
      });
      if (pi === 0) {
        art.hidden = false;
        rowBtn.setAttribute("aria-expanded", "true");
        item.classList.add("open");
      }
      item.append(rowBtn, art);
      projWrap.append(item);
    });
  if (projWrap) {
    projWrap.hidden = false;
    const wkH = document.querySelector("#work h2");
    if (wkH) {
      const tb = el("button", "worktoggle");
      tb.type = "button";
      tb.setAttribute("aria-expanded", "true");
      tb.setAttribute("aria-controls", "projects");
      tb.append(el("span", null, wkH.innerHTML), el("span", "rarr", "↓"));
      wkH.textContent = "";
      wkH.append(tb);
      wkH.closest("section").classList.add("open");
      tb.addEventListener("click", () => {
        const open = projWrap.hidden;
        projWrap.hidden = !open;
        tb.setAttribute("aria-expanded", String(open));
        wkH.closest("section").classList.toggle("open", open);
      });
    }
  }

  const pTog = document.getElementById("peopleToggle"), pBody = document.getElementById("peopleBody");
  if (pTog && pBody) {
    pTog.addEventListener("click", () => {
      const open = pBody.hidden;
      pBody.hidden = !open;
      pTog.setAttribute("aria-expanded", String(open));
      pTog.closest("section").classList.toggle("open", open);
    });
  }

  /* ---------- phone menu: slide-in side panel ---------- */
  (function () {
    const N = C.nav || {};
    const hdr = document.querySelector("header.nav .wrap");
    if (!hdr || !N.menu) return;
    const items = [["how", "#how"], ["work", "#work"], ["team", "#services"], ["reviews", "#testimonials"], ["calc", "#calc"], ["posts", "#posts"], ["mentor", "#mentor"], ["skills", "#skills"], ["about", "#about"], ["contact", "#contact"]];
    const rep = document.querySelector("header.nav a[data-report]");
    const toAr = (n) => (C.lang === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]) : String(n));
    const btn = el("button", "menubtn");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "sidemenu");
    btn.innerHTML = '<span class="mbicon" aria-hidden="true"><i></i><i></i></span><span class="mblabel">' + esc(N.menu) + "</span>";
    const lt = document.getElementById("langToggle");
    hdr.insertBefore(btn, lt);
    const back = el("div", "menuback");
    const panel = el("aside", "sidemenu");
    panel.id = "sidemenu";
    panel.setAttribute("aria-label", N.menu);
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.inert = true;
    const top = el("div", "smtop");
    const lead = el("span", "smlead", esc(N.menuLead || ""));
    const x = el("button", "smclose");
    x.type = "button";
    x.setAttribute("aria-label", N.menuClose || "Close");
    x.innerHTML = "<span></span><span></span>";
    top.append(lead, x);
    const ul = el("ul", "smlist");
    const links = [];
    items.forEach(([k2, href], i) => {
      if (!N[k2] || !document.querySelector(href)) return;
      const li = el("li");
      li.style.setProperty("--i", i);
      const a = el("a", null, '<span class="smn">' + toAr(String(i + 1).padStart(2, "0")) + '</span><span class="smt">' + esc(N[k2]) + '</span><span class="sma">→</span>');
      a.href = href;
      a.dataset.t = href;
      li.append(a);
      ul.append(li);
      links.push(a);
    });
    if (rep) {
      const li = el("li", "smrep");
      li.style.setProperty("--i", items.length);
      const a = el("a", null, '<span class="smn">↗</span><span class="smt">' + esc(N.report) + '</span><span class="sma">→</span>');
      a.href = rep.getAttribute("href");
      li.append(a);
      ul.append(li);
    }
    const call = document.querySelector(".hero .btn.pri");
    const foot = el("div", "smfoot");
    if (call) {
      const c = el("a", "btn pri", call.innerHTML);
      c.href = call.href; c.target = "_blank"; c.rel = "noopener";
      foot.append(c);
    }
    panel.append(top, ul, foot);
    document.body.append(back, panel);
    let lastFocus = null;
    const setActive = () => {
      let cur = null;
      links.forEach((a) => { const t = document.querySelector(a.dataset.t); if (t && t.getBoundingClientRect().top <= innerHeight * 0.4) cur = a; });
      links.forEach((a) => a.classList.toggle("on", a === cur));
    };
    const open = () => {
      lastFocus = document.activeElement;
      setActive();
      panel.inert = false;
      document.documentElement.classList.add("menu-open");
      btn.setAttribute("aria-expanded", "true");
      setTimeout(() => x.focus(), 120);
    };
    const close = (restore) => {
      document.documentElement.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
      panel.inert = true;
      if (restore !== false && lastFocus) lastFocus.focus();
    };
    btn.addEventListener("click", open);
    x.addEventListener("click", () => close());
    back.addEventListener("click", () => close());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.documentElement.classList.contains("menu-open")) close(); });
    links.forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const t = document.querySelector(a.dataset.t);
      close(false);
      setTimeout(() => { if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 280);
    }));
    matchMedia("(min-width:1101px)").addEventListener("change", (m) => { if (m.matches) close(false); });
  })();

  /* ---------- compare ---------- */
  const chart = $("#compareChart");
  if (chart && C.compare) {
    C.compare.rows.forEach((r) => {
      const b = el("button", "row");
      b.type = "button";
      b.dataset.cap = r.cap;
      b.setAttribute("data-lb", "");
      b.dataset.src = r.src;
      const lab = el("span", "lab");
      lab.append(el("span", "nm", esc(r.name)), el("small", null, esc(r.small)));
      const track = el("span", "track");
      const fill = el("span", "fill");
      fill.style.setProperty("--w", r.w + "%");
      track.append(fill);
      b.append(lab, track, el("span", "v", esc(r.v)));
      chart.append(b);
    });
    const store = $("#compareStore");
    if (store)
      C.compare.rows.forEach((r) => {
        if (usedProof[r.src]) return;
        usedProof[r.src] = true;
        const im = el("img");
        im.alt = r.cap;
        im.id = r.src;
        im.loading = "lazy";
        im.src = adsImg(r.src);
        store.append(im);
      });
  }

  /* ---------- posts wheel ---------- */
  const wheel = $("#postsWheel");
  if (wheel && C.posts) {
    wheel.closest(".wheelsec").style.setProperty("--n", C.posts.items.length);
    C.posts.items.forEach((p) => {
      const b = el("button", "wi");
      b.type = "button";
      b.dataset.cap = p.cap;
      b.setAttribute("data-lb", "");
      b.dataset.src = p.id;
      const im = el("img");
      im.alt = p.alt;
      im.id = p.id;
      im.loading = "lazy";
      im.src = ROOT + p.src;
      b.append(im);
      if (p.res) b.append(el("span", "wi-res", p.res));
      wheel.append(b);
    });
  }

  /* ---------- calculator ---------- */
  const calcBox = $("#calcBox");
  if (calcBox && C.calc) buildCalc(calcBox, C.calc);

  function buildCalc(box, K) {
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cl = el("div", "cl");
    cl.append(
      el("p", "eyebrow", esc(K.eyebrow)),
      el("h2", null, esc(K.title)),
      el("p", "sub-lead", esc(K.sub)),
      el("p", "note note-gold", esc(K.note))
    );
    const cr = el("div", "cr");
    const inputs = el("div", "inputs");
    const sel = (id, label, opts) => {
      const f = el("div", "f");
      const l = el("label", null, esc(label));
      l.htmlFor = id;
      const s = el("select");
      s.id = id;
      opts.forEach((o) => {
        const op = el("option", null, esc(o.label));
        op.value = o.id;
        s.append(op);
      });
      f.append(l, s);
      return f;
    };
    const inp = (id, label, val) => {
      const f = el("div", "f");
      const l = el("label", null, esc(label));
      l.htmlFor = id;
      const i = el("input");
      i.id = id;
      i.inputMode = "numeric";
      i.type = "text";
      i.value = val;
      f.append(l, i);
      return f;
    };
    /* Defaults: the field he actually works in most (fitness), so the first
       numbers a visitor sees are close to his own 7x case, not the extreme
       end of the benchmark ranges. Nothing here changes the model. */
    const defInd = K.industries.find((i) => i.id === K.defaultIndustry) || K.industries[0];
    const digits = (v) =>
      C.lang === "ar" ? String(v).replace(/\d/g, (d) => "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]) : String(v);
    inputs.append(
      sel("c-ind", K.fields.industry, K.industries),
      sel("c-cty", K.fields.country, K.countries),
      sel("c-obj", K.fields.objective, K.objectives),
      inp("c-b", K.fields.budget, digits("10000")),
      inp("c-v", K.fields.price, digits(String((defInd && defInd.price) || 2000)))
    );
    inputs.querySelector("select#c-ind").value = defInd.id;
    const ass = el("div", "assumps");
    const out = el("div", "out");
    out.setAttribute("aria-live", "polite");
    /* The one line that has to be read before the numbers: these are market
       averages, not his results. It sits directly above the output grid. */
    const avg = el("p", "calcavg");
    avg.append(
      el("b", null, esc(K.avgLabel || "")),
      el("span", null, esc(K.avgSub || ""))
    );
    out.append(avg);
    const cells = {};
    [
      ["results", K.out.results],
      ["cust", K.out.cust],
      ["rev", K.out.rev],
      ["cpa", K.out.cpa],
      ["roas", K.out.roas],
      ["roi", K.out.roi],
    ].forEach(([k, label]) => {
      const d = el("div");
      const b = el("b", null, "0");
      const sp = el("span", null, esc(label));
      d.append(b, sp);
      out.append(d);
      cells[k] = { b, sp, label, d };
    });
    cr.append(inputs, ass, out);
    box.append(cl, cr);

    const ascii = (v) =>
      String(v)
        .replace(/[\u0660-\u0669]/g, (d) => "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d))
        .replace(/[\u06F0-\u06F9]/g, (d) => "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(d));
    const num = (elm) => {
      const n = parseFloat(ascii(elm.value).replace(/[^\d.]/g, ""));
      return isFinite(n) ? n : 0;
    };
    const fmt = (n, d = 0) =>
      n.toLocaleString(C.lang === "ar" ? "ar-EG" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    /* Numbers are written straight to their final value: a visitor who looks
       for a second must never read a half-counted figure. */
    function put(k, to, d, suffix) {
      cells[k].b.textContent = fmt(to, d) + (suffix || "");
    }
    function run() {
      const ind = K.industries.find((i) => i.id === $("#c-ind").value) || K.industries[0];
      const cty = K.countries.find((c) => c.id === $("#c-cty").value) || K.countries[0];
      const obj = $("#c-obj").value;
      const budget = num($("#c-b"));
      const price = num($("#c-v"));
      const mult = cty.cpm / K.countries[0].cpm; // vs Egypt for chats
      let costLo, costHi, convLo, convHi, costLabel, convLabel, resLabel;
      if (obj === "lead") {
        const um = cty.cpm / K.usCpm; // vs US for form leads
        costLo = ind.usCpl * K.egpPerUsd * um * 0.7;
        costHi = ind.usCpl * K.egpPerUsd * um * 1.4;
        convLo = ind.conv[0] * 2;
        convHi = Math.min(25, ind.conv[1] * 2);
        costLabel = K.costPerLead;
        convLabel = K.leadConvLabel;
        resLabel = K.out.resultsLead;
      } else if (obj === "sales") {
        // direct purchase campaigns: cost per sale from Egypt market ranges, scaled by CPM
        costLo = ind.cpp[0] * mult;
        costHi = ind.cpp[1] * mult;
        convLo = 100;
        convHi = 100;
        costLabel = K.costPerSale;
        convLabel = null;
        resLabel = K.out.resultsSales;
      } else {
        costLo = ind.chat[0] * mult;
        costHi = ind.chat[1] * mult;
        convLo = ind.conv[0];
        convHi = ind.conv[1];
        costLabel = K.costPerChat;
        convLabel = K.convLabel;
        resLabel = K.out.results;
      }
      const cost = (costLo + costHi) / 2;
      const conv = (convLo + convHi) / 2;
      const results = cost > 0 ? budget / cost : 0;
      const cust = (results * conv) / 100;
      const rev = cust * price;
      const cpa = cust > 0 ? budget / cust : 0;
      const roas = budget > 0 ? rev / budget : 0;
      const roi = budget > 0 ? (rev - budget) / budget : 0;
      cells.results.sp.textContent = resLabel;
      cells.cust.d.style.display = obj === "sales" ? "none" : "";
      ass.innerHTML = "";
      const mk = (t) => ass.append(el("span", "chip2", esc(t)));
      const r2 = (v) => (v >= 100 ? fmt(v, 0) : fmt(v, 1));
      mk(K.assumed);
      mk(costLabel + ": " + r2(cost) + (C.lang === "ar" ? "\u00a0جنيه (" : "\u00a0EGP (") + K.range + " " + r2(costLo) + "–" + r2(costHi) + ")");
      if (convLabel) mk(convLabel + ": " + fmt(conv, conv < 10 ? 2 : 0) + (C.lang === "ar" ? "٪" : "%") + " (" + K.range + " " + fmt(convLo, convLo < 10 ? 1 : 0) + "–" + fmt(convHi, convHi < 10 ? 1 : 0) + (C.lang === "ar" ? "٪)" : "%)"));
      put("results", results, 0);
      put("cust", cust, cust < 10 ? 1 : 0);
      put("rev", rev, 0);
      put("cpa", cpa, 0);
      put("roas", roas, 1, "×");
      put("roi", roi * 100, 0, C.lang === "ar" ? "٪" : "%");
    }
    $("#c-ind").addEventListener("input", () => {
      const ind = K.industries.find((i) => i.id === $("#c-ind").value);
      if (ind && ind.price) $("#c-v").value = digits(ind.price);
      run();
    });
    ["c-cty", "c-obj", "c-b", "c-v"].forEach((id) =>
      $("#" + id).addEventListener("input", run)
    );
    run();
  }

  /* ---------- mentor ---------- */
  const mStats = $("#mentorStats");
  if (mStats)
    C.mentor.stats.forEach((m) => {
      const d = el("div", "m");
      const b = el("b", null, esc(m.count + m.suf));
      b.dataset.count = m.count;
      b.dataset.dec = 0;
      b.dataset.suf = m.suf;
      d.append(b, el("span", null, esc(m.label)));
      mStats.append(d);
    });
  const decks = $("#mentorDecks");
  if (decks)
    C.mentor.decks.forEach((dk) => {
      const d = el("div", "deck");
      d.append(el("span", "tag", esc(dk.tag)), el("h3", null, esc(dk.title)));
      const ul = el("ul");
      dk.items.forEach((i) => ul.append(el("li", null, esc(i))));
      d.append(ul);
      decks.append(d);
    });

  /* ---------- music ---------- */
  const muWrap = $("#musicItems");
  if (muWrap)
    C.music.items.forEach((m) => {
      const d = el("div", "mu");
      d.append(el("h3", null, esc(m.t)), el("p", null, esc(m.d)));
      muWrap.append(d);
    });

  /* ---------- skills ---------- */
  const skWrap = $("#skillsGrid");
  if (skWrap)
    C.skills.groups.forEach((g) => {
      const d = el("div", "sk");
      d.append(el("h3", null, esc(g.t)));
      const ul = el("ul", "chips");
      g.chips.forEach((c) => ul.append(el("li", null, esc(c))));
      d.append(ul);
      skWrap.append(d);
    });

  /* ---------- experience ---------- */
  const tl = $("#expTimeline");
  if (tl)
    C.experience.items.forEach((x) => {
      const d = el("div");
      const t = el("time", null, esc(x.time));
      const sp = el("span", null, esc(x.role));
      sp.append(el("small", null, esc(x.org)));
      d.append(t, sp);
      tl.append(d);
    });

  /* ---------- testimonials ---------- */
  const quoteGrid = $("#quoteGrid");
  const quoteGridTop = $("#quoteGridTop");
  if (quoteGrid) quoteGrid.dataset.set = "";
  if (quoteGrid && C.testimonials)
    C.testimonials.quotes.forEach((q, qi) => {
      const target = quoteGridTop && qi < 3 ? quoteGridTop : quoteGrid;
      const d = el("div", "svc");
      if (q.img) {
        /* screenshot opens in the shared viewer; the words are also real text below */
        const b = el("button", "tq-shot");
        b.type = "button";
        b.dataset.cap = q.img.alt || q.name;
        b.setAttribute("data-lb", "");
        b.dataset.src = "tq-img-" + qi;
        const im = el("img", "tq-img");
        im.id = "tq-img-" + qi;
        im.src = ROOT + q.img.src;
        im.alt = q.img.alt || "";
        im.loading = "lazy";
        b.append(im, el("span", "tq-view", esc(C.shared.viewShot)));
        d.append(b);
      }
      const en = q.ql === "en";
      const bq = el("blockquote", "tq-bq");
      String(q.q)
        .split(/\n\n/)
        .forEach((para, pi, all) => {
          const p = el("p", "q", (pi === 0 ? "\u201C" : "") + esc(para) + (pi === all.length - 1 ? "\u201D" : ""));
          bq.append(p);
        });
      const who = el("span", "who " + (q.cls || "tm"), esc(q.tag));
      const nm = el("h3", null, esc(q.name));
      if (en) {
        [bq, nm, who].forEach((x) => {
          x.lang = "en";
          x.dir = "ltr";
        });
      }
      d.append(bq, nm, who);
      target.append(d);
    });

  /* ---------- certificates ---------- */
  const certGrid = $("#certGrid");
  if (certGrid && C.certsec) {
    C.certsec.images.forEach((c) => {
      const d = el("div", "svc");
      const im = el("img", "tq-img");
      im.src = ROOT + c.src;
      im.alt = c.alt || "";
      im.loading = "lazy";
      d.append(im, el("h3", null, c.name), el("span", "who tm", c.tag));
      certGrid.append(d);
    });
    const certChips = $("#certChips");
    if (certChips && C.certsec.chips)
      C.certsec.chips.forEach((c) => {
        certChips.append(el("span", "cert", c.t + " \u00B7 " + c.org + (c.y ? ", " + c.y : "")));
      });
  }

  /* ---------- section order ---------- */
  if (C.order) {
    const main = $("main");
    const sections = {};
    $$("[data-section]", main).forEach((s) => (sections[s.dataset.section] = s));
    let prev = null;
    C.order.forEach((id) => {
      const s = sections[id];
      if (!s) return;
      if (prev) {
        if (prev.nextSibling !== s) main.insertBefore(s, prev.nextSibling);
      } else if (main.firstElementChild !== s) main.insertBefore(s, main.firstElementChild);
      prev = s;
    });
  }
})();

// scrollspy + section reveal
(function () {
  if (!('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(document.querySelectorAll('header.nav nav a.l[href^="#"]'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var secs = Array.prototype.slice.call(document.querySelectorAll('main section[id], body > section.contact[id]'));
  /* Highlight = the last section whose top has passed the header line.
     A scroll-position read is deterministic; the old intersection band picked
     whichever section happened to be in DOM order, and the studio block
     reorders sections, so the wrong link lit up. */
  function spy() {
    var line = (document.querySelector('header.nav') || {}).offsetHeight || 64;
    line += 96; /* a little below the sticky header */
    var current = secs[0];
    secs.forEach(function (s) {
      if (s.getBoundingClientRect().top <= line) current = s;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2 && secs.length) {
      current = secs[secs.length - 1]; /* page bottom: Contact wins */
    }
    if (!current) return;
    links.forEach(function (a) { a.classList.remove('on'); });
    var a = map[current.id];
    if (!a) return;
    a.classList.add('on');
    var nv = a.closest('nav');
    if (nv && nv.scrollWidth > nv.clientWidth) {
      var r = a.getBoundingClientRect(), nr = nv.getBoundingClientRect();
      nv.scrollLeft += (r.left + r.width / 2) - (nr.left + nr.width / 2);
    }
  }
  var spyTick = false;
  window.addEventListener('scroll', function () {
    if (spyTick) return;
    spyTick = true;
    requestAnimationFrame(function () { spy(); spyTick = false; });
  }, { passive: true });
  window.addEventListener('resize', spy);
  spy();
  var rv = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  Array.prototype.slice.call(document.querySelectorAll('main section')).forEach(function (s) {
    s.classList.add('rvl');
    rv.observe(s);
  });
})();
