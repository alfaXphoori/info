// CV page interactions: theme toggle, copy email, scroll reveal, section-nav highlight, scroll progress, back-to-top.
// Content is fully visible without this script (the "js" class gates the hidden state).
(function () {
  var root = document.documentElement;
  var isThai = (root.lang || "").toLowerCase().indexOf("th") === 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  // Theme toggle (dark / light)
  var themeBtn = document.querySelector(".theme-btn");
  function syncThemeBtn() {
    if (!themeBtn) return;
    var isDark = root.dataset.theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute(
      "title",
      isThai
        ? (isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด")
        : (isDark ? "Switch to light mode" : "Switch to dark mode")
    );
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("cv-theme", next); } catch (e) {}
      syncThemeBtn();
    });
  }

  // One-click copy email buttons
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }
  document.querySelectorAll(".copy-btn[data-copy]").forEach(function (btn) {
    var timer;
    var defaultTitle = btn.getAttribute("title") || "";
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      copyText(value).then(function () {
        btn.classList.add("is-copied");
        btn.setAttribute("title", isThai ? "คัดลอกแล้ว" : "Copied");
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.setAttribute("title", defaultTitle);
        }, 1600);
      }).catch(function () {});
    });
  });

  // Stagger index for header contact rows
  document.querySelectorAll(".contact li").forEach(function (el, i) {
    el.style.setProperty("--i", i);
  });

  // Mark sections for reveal and give their inner items a stagger index
  var sections = document.querySelectorAll("main section");
  sections.forEach(function (sec) {
    sec.classList.add("reveal");
    var items = sec.querySelectorAll(
      ".body > p, .body > h3, .edu, ul.items > li, ol.pubs > li, dl.skills > div, .year"
    );
    var i = 0;
    items.forEach(function (el) {
      // nested items (e.g. li inside .year) reuse their parent's timing
      if (el.parentElement.closest(".stagger")) return;
      el.classList.add("stagger");
      el.style.setProperty("--i", Math.min(i++, 12));
    });
    // bullets inside a staggered parent still get an index for their pop
    sec.querySelectorAll("ul.items > li").forEach(function (li, k) {
      if (!li.style.getPropertyValue("--i")) li.style.setProperty("--i", Math.min(k, 12));
    });
  });

  function show(sec) { sec.classList.add("in"); }

  if (!hasIO || reduce) {
    sections.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    sections.forEach(function (sec) { io.observe(sec); });
  }

  // Section nav: highlight the section currently in the middle of the viewport
  var navLinks = {};
  document.querySelectorAll(".secnav a").forEach(function (a) {
    navLinks[a.hash.slice(1)] = a;
  });
  function setActive(id) {
    for (var k in navLinks) navLinks[k].classList.toggle("active", k === id);
    var a = navLinks[id];
    if (a && a.scrollIntoView && a.parentElement.scrollWidth > a.parentElement.clientWidth) {
      // keep the active tab visible in the horizontally scrolling mobile nav
      var nav = a.parentElement;
      nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
    }
  }
  if (hasIO) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (sec) { nio.observe(sec); });
  }

  // Before printing, show everything immediately
  window.addEventListener("beforeprint", function () {
    sections.forEach(show);
  });

  // Scroll progress bar & back-to-top button
  var bar = null;
  if (!reduce) {
    bar = document.createElement("div");
    bar.className = "progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
  }

  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "to-top";
  topBtn.setAttribute("aria-label", isThai ? "กลับขึ้นด้านบน" : "Back to top");
  topBtn.setAttribute("title", isThai ? "กลับขึ้นด้านบน" : "Back to top");
  topBtn.innerHTML = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  document.body.appendChild(topBtn);

  var ticking = false;
  function updateScroll() {
    var y = root.scrollTop || document.body.scrollTop || 0;
    if (bar) {
      var max = root.scrollHeight - root.clientHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    }
    topBtn.classList.toggle("show", y > 480);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  updateScroll();

  window.cvReady = true;
})();
