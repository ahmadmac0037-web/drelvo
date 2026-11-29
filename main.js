/* ============================================================
   DRELVO — shared site behaviour
   Starfield, scroll reveals, parallax orb, FAQ, counters.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- starfield ---------- */
  var stars = document.querySelector(".stars");
  if (stars) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 90; i++) {
      var s = document.createElement("i");
      var size = (Math.random() * 2 + 1).toFixed(1);
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
      frag.appendChild(s);
    }
    stars.appendChild(frag);
  }

  /* ---------- header state + scroll progress + mobile nav ---------- */
  var header = document.querySelector("header");
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.appendChild(progress);
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav nav");
  if (burger && nav) {
    burger.addEventListener("click", function () { nav.classList.toggle("open"); });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") nav.classList.remove("open");
    });
  }

  /* ---------- scroll reveal (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- hero orb parallax (mouse) ---------- */
  var stage = document.querySelector(".orb-stage");
  var orb = document.querySelector(".orb");
  if (stage && orb && window.matchMedia("(pointer:fine)").matches) {
    var raf = null;
    stage.addEventListener("mousemove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        orb.style.translate = (dx * 22) + "px " + (dy * 18) + "px";
        stage.querySelectorAll(".chip-float").forEach(function (chip, idx) {
          var depth = (idx + 1) * 5;
          chip.style.translate = (dx * depth) + "px " + (dy * depth) + "px";
        });
        raf = null;
      });
    });
    stage.addEventListener("mouseleave", function () { orb.style.translate = ""; });
  }

  /* ---------- gentle scroll parallax on [data-parallax] ---------- */
  var pxEls = document.querySelectorAll("[data-parallax]");
  if (pxEls.length) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        pxEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0.08;
          var offset = (r.top - window.innerHeight / 2) * speed;
          el.style.transform = "translateY(" + offset.toFixed(1) + "px)";
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- card spotlight follows cursor ---------- */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  });

  /* ---------- count-up stats ---------- */
  var nums = document.querySelectorAll("[data-count]");
  if (nums.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, target = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        var start = null;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1500, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
          else el.classList.add("done");
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- hover tilt physics on cards ---------- */
  if (window.matchMedia("(pointer:fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".card, .look-card, .plan, .post").forEach(function (el) {
      var raf = null;
      el.addEventListener("mousemove", function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - r.left) / r.width - 0.5;
          var dy = (e.clientY - r.top) / r.height - 0.5;
          el.classList.add("tilting");
          el.style.transform = "translateY(-6px) perspective(900px)" +
            " rotateX(" + (-dy * 4.5).toFixed(2) + "deg)" +
            " rotateY(" + (dx * 4.5).toFixed(2) + "deg)";
          raf = null;
        });
      });
      el.addEventListener("mouseleave", function () {
        el.classList.remove("tilting");
        el.style.transform = "";
      });
    });
  }

  /* ---------- "A day with Drelvo" timeline line ---------- */
  var day = document.querySelector(".day");
  if (day) {
    if ("IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var dio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("live");
            dio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      dio.observe(day);
    } else {
      day.classList.add("live");
    }
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var open = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!open) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Sign in with Google (accounts) ---------- */
  var authCfg = window.DRELVO_AUTH || { url: "", anonKey: "" };
  function showAuthNote() {
    var overlay = document.createElement("div");
    overlay.className = "auth-modal-overlay";
    overlay.innerHTML =
      '<div class="auth-modal" role="dialog" aria-modal="true" aria-label="Accounts">' +
      "<h3>Accounts open at launch</h3>" +
      "<p>Accounts open at launch — your Lifetime and Cloud plans will live " +
      "on your Google account. Buy once, sign in on any of your Macs, and " +
      "everything you own is simply there.</p>" +
      '<button type="button" class="btn primary small auth-modal-close">Got it</button>' +
      "</div>";
    document.body.appendChild(overlay);
    function close() { overlay.remove(); }
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    overlay.querySelector(".auth-modal-close").addEventListener("click", close);
  }
  document.querySelectorAll(".drelvo-signin").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (authCfg.url && authCfg.anonKey) {
        // The backend exists: start the Google OAuth flow directly
        // (no external SDK — just the authorize redirect).
        var redirect = window.location.origin + window.location.pathname;
        window.location = authCfg.url +
          "/auth/v1/authorize?provider=google&redirect_to=" +
          encodeURIComponent(redirect);
      } else {
        showAuthNote();
      }
    });
  });

  /* ---------- footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
