/* مصر — سكربت الموقع */
(function () {
  "use strict";

  /* شريط التقدم + تثبيت الهيدر */
  var bar = document.querySelector(".progress i");
  var header = document.querySelector(".site-header");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
    if (header) header.classList.toggle("solid", (h.scrollTop || 0) > 60);
    var heroImg = document.querySelector(".hero-media img");
    if (heroImg && (h.scrollTop || 0) < window.innerHeight * 1.2) {
      heroImg.style.transform = "scale(1.06) translateY(" + (h.scrollTop * 0.14).toFixed(1) + "px)";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* قائمة الموبايل */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", nav.classList.contains("open") ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") nav.classList.remove("open");
    });
  }

  /* ظهور العناصر */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  document.querySelectorAll(".reveal").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });

  /* عدّادات */
  function animate(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = (el.getAttribute("data-dec") || "0") | 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    var dur = 1400, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var v = target * (1 - Math.pow(1 - k, 3));
      el.textContent = prefix + v.toLocaleString("ar-EG", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var co = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { animate(en.target); co.unobserve(en.target); }
    });
  }, { threshold: 0.4 }) : null;
  document.querySelectorAll("[data-count]").forEach(function (el) {
    if (co) co.observe(el); else el.textContent = el.getAttribute("data-count");
  });

  /* لايت بوكس */
  var lb = document.querySelector(".lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lb-cap");
    var items = [];
    var idx = 0;
    function collect() {
      items = Array.prototype.slice.call(document.querySelectorAll("[data-lb]"));
    }
    function show(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      var el = items[idx];
      var full = el.getAttribute("data-full") || el.querySelector("img").src;
      lbImg.src = full;
      lbImg.alt = el.getAttribute("data-cap") || "";
      lbCap.innerHTML = (el.getAttribute("data-cap") || "") +
        "<small>" + (el.getAttribute("data-credit") || "") + "</small>";
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function hide() { lb.classList.remove("open"); document.body.style.overflow = ""; }
    collect();
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-lb]");
      if (el) { e.preventDefault(); collect(); show(items.indexOf(el)); }
    });
    lb.querySelector(".lb-close").addEventListener("click", hide);
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) hide(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") hide();
      if (e.key === "ArrowLeft") show(idx + 1);
      if (e.key === "ArrowRight") show(idx - 1);
    });
  }

  /* التايم لاين */
  var eras = document.querySelectorAll(".tl-era");
  if (eras.length) {
    var panels = document.querySelectorAll(".tl-item");
    function pick(id) {
      eras.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-era") === id); });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-era") !== id; });
      var on = document.querySelector('.tl-era.on');
      if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
    eras.forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-era")); }); });
    pick(eras[0].getAttribute("data-era"));
  }

  /* فلترة */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var targetSel = group.getAttribute("data-filter-group");
    var cards = document.querySelectorAll(targetSel + " [data-tags]");
    group.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("on"); });
      chip.classList.add("on");
      var f = chip.getAttribute("data-f");
      cards.forEach(function (c) {
        var tags = (c.getAttribute("data-tags") || "").split(" ");
        c.style.display = (f === "all" || tags.indexOf(f) > -1) ? "" : "none";
      });
    });
  });

  /* بحث داخل قوائم */
  document.querySelectorAll("[data-search]").forEach(function (input) {
    var target = document.querySelector(input.getAttribute("data-search"));
    if (!target) return;
    input.addEventListener("input", function () {
      var q = input.value.trim();
      target.querySelectorAll("[data-name]").forEach(function (el) {
        var hit = !q || (el.getAttribute("data-name") + " " + el.textContent).indexOf(q) > -1;
        el.style.display = hit ? "" : "none";
      });
    });
  });
})();
