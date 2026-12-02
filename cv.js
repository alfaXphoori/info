// CV page motion: scroll reveal, staggered items, section-nav highlight, scroll progress.
// Content is fully visible without this script (the "js" class gates the hidden state).
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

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

  // Scroll progress bar
  if (!reduce) {
    var bar = document.createElement("div");
    bar.className = "progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var max = root.scrollHeight - root.clientHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? root.scrollTop / max : 0) + ")";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  window.cvReady = true;
})();
