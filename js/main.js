/* Portfolio interactions — vanilla JS, no dependencies. */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var root = document.body.getAttribute("data-root") || "";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- configurable links ---------- */
  document.querySelectorAll('[data-link="github"]').forEach(function (el) {
    if (cfg.github) {
      var a = el.tagName === "A" ? el : el.querySelector("a");
      if (a) a.href = cfg.github;
      el.classList.remove("is-unset");
    } else {
      el.classList.add("is-unset");
    }
  });
  document.querySelectorAll('[data-link="cv"]').forEach(function (el) {
    if (cfg.cv) {
      var a = el.tagName === "A" ? el : el.querySelector("a");
      if (a) a.href = root + "assets/" + cfg.cv;
      el.classList.remove("is-unset");
    } else {
      el.classList.add("is-unset");
    }
  });
  document.querySelectorAll("[data-repo]").forEach(function (el) {
    var url = cfg.repos && cfg.repos[el.getAttribute("data-repo")];
    if (url) { el.href = url; el.hidden = false; } else { el.hidden = true; }
  });

  /* ---------- images from config (placeholders stay otherwise) ---------- */
  document.querySelectorAll("[data-img]").forEach(function (el) {
    var file = cfg.images && cfg.images[el.getAttribute("data-img")];
    if (!file) return;
    var img = new Image();
    img.alt = el.getAttribute("data-alt") || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onload = function () { el.classList.add("has-image"); };
    img.src = root + "assets/images/" + file;
    el.appendChild(img);
  });

  /* ---------- header + mobile navigation ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");

  function setMenu(open) {
    if (!toggle || !links) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("is-open", open);
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });
  }

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (window.scrollY < 200) document.querySelectorAll('.nav-links a[aria-current="true"]').forEach(function (a) { a.removeAttribute("aria-current"); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- active section highlighting ---------- */
  function spy(linkSelector, activeAttr) {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(linkSelector));
    var targets = navLinks.map(function (a) {
      var id = (a.getAttribute("href") || "").split("#")[1];
      return id ? document.getElementById(id) : null;
    });
    if (!("IntersectionObserver" in window) || !targets.some(Boolean)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var i = targets.indexOf(entry.target);
        navLinks.forEach(function (a, j) {
          if (activeAttr) { if (j === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }
          else a.classList.toggle("is-active", j === i);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(function (t) { if (t) io.observe(t); });
  }
  spy('.nav-links a[href^="#"]', true);
  spy(".cs-toc a", false);

  /* ---------- gentle reveal on scroll ---------- */
  var revealSel = ".section-head, .about-copy, .area, .skill-group, .role-feature, .tl-item, .flagship, .project-card, " +
    ".minor-projects, .edu-item, .lead-item, .two-col > div, .contact-panel, .cs-section, .proj-entry";
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSel));
  if (!reduceMotion && "IntersectionObserver" in window) {
    revealEls.forEach(function (el) {
      // small stagger between siblings of the same kind
      var i = 0, s = el.previousElementSibling;
      while (s && i < 4) { if (s.className === el.className) i++; s = s.previousElementSibling; }
      el.style.setProperty("--reveal-delay", (i * 0.07) + "s");
      el.classList.add("reveal");
    });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add("is-in");
        rio.unobserve(el);
        // After the entrance finishes, drop the reveal classes so they no longer
        // override the element's own hover transform and transition.
        var delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
        setTimeout(function () {
          el.classList.remove("reveal", "is-in");
          el.style.removeProperty("--reveal-delay");
        }, 900 + delay * 1000);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

})();
