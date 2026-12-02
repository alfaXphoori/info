// CV page motion: scroll reveal, staggered items, metric count-up, scroll progress.
// Content is fully visible without this script (the "js" class gates the hidden state).
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Stagger index for header contact rows
  document.querySelectorAll(".contact li").forEach(function (el, i) {
    el.style.setProperty("--i", i);
  });

  // Mark sections for reveal and give their inner items a stagger index
  var sections = document.querySelectorAll("main section");
  sections.forEach(function (sec) {
    sec.classList.add("reveal");
    var items = sec.querySelectorAll(
      ".body > p, .body > h3, .edu, .metric, ul.items > li, ol.pubs > li, dl.skills > div, .year"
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

  // Count-up for citation metrics
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-target") || el.textContent, 10);
    if (isNaN(target) || reduce) { el.textContent = target; return; }
    var start = null, dur = 1100;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var metrics = document.querySelectorAll(".metric .n");
  metrics.forEach(function (el) { el.setAttribute("data-target", el.textContent.trim()); });

  function show(sec) {
    sec.classList.add("in");
    if (sec.id === "publications") metrics.forEach(countUp);
  }

  if (!("IntersectionObserver" in window) || reduce) {
    sections.forEach(show);
  } else {
    metrics.forEach(function (el) { el.textContent = "0"; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    sections.forEach(function (sec) { io.observe(sec); });
  }

  // Before printing, show everything immediately
  window.addEventListener("beforeprint", function () {
    sections.forEach(function (sec) { sec.classList.add("in"); });
    metrics.forEach(function (el) { el.textContent = el.getAttribute("data-target"); });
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
