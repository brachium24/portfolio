// Interactive grid paper: the square under the cursor fills in, then fades out.
(function () {
  var CELL = 28;          // must match background-size in style.css
  var FADE_MS = 700;      // how long a square takes to fade
  var COLOR = [214, 216, 222]; // fill colour (RGB)
  var MAX_ALPHA = 0.9;

  // Make the grid hero end exactly on a grid line (a full row of squares),
  // with a little extra room below the headline.
  var EXTRA_BELOW = 84; // px added under the content before snapping (3 squares)
  function snapHero() {
    document.querySelectorAll(".hero.paper").forEach(function (hero) {
      hero.style.height = "auto";
      var h = hero.offsetHeight + EXTRA_BELOW;
      hero.style.height = (Math.ceil(h / CELL) * CELL + 1) + "px"; // +1 shows the closing line
    });
  }
  snapHero();
  window.addEventListener("resize", snapHero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { snapHero(); window.dispatchEvent(new Event("resize")); });

  // Top bar: transparent over the grid, white once you scroll past it
  var nav = document.querySelector(".nav");
  var firstPaper = document.querySelector(".hero.paper"); // only the home page has the grid hero
  function onScroll() {
    var limit = firstPaper ? firstPaper.offsetHeight - 64 : 0;
    nav.classList.toggle("scrolled", window.scrollY > limit);
  }
  if (nav) { onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); }

  if (window.matchMedia("(hover: none)").matches) return;                 // skip touch screens
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".paper").forEach(function (section) {
    var canvas = document.createElement("canvas");
    canvas.className = "paper-canvas";
    canvas.setAttribute("aria-hidden", "true");
    section.prepend(canvas);
    var ctx = canvas.getContext("2d");
    var cells = new Map(); // "col,row" -> time lit
    var running = false;

    function resize() {
      var r = section.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      canvas.style.width = r.width + "px";
      canvas.style.height = r.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cells.forEach(function (t, key) {
        var age = now - t;
        if (age > FADE_MS) { cells.delete(key); return; }
        var a = MAX_ALPHA * (1 - age / FADE_MS);
        var p = key.split(",");
        var x = +p[0] * CELL, y = +p[1] * CELL;
        ctx.fillStyle = "rgba(" + COLOR.join(",") + "," + a.toFixed(3) + ")";
        ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1);
      });
      if (cells.size) requestAnimationFrame(draw);
      else running = false;
    }

    function light(e) {
      var r = section.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      var col = Math.floor((e.clientX - r.left) / CELL);
      var row = Math.floor((e.clientY - r.top) / CELL);
      cells.set(col + "," + row, performance.now());
      if (!running) { running = true; requestAnimationFrame(draw); }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", light); // window, so it also works under the top bar
  });
})();

// Menu: on the home page, "Case Studies" looks selected while that section is in view
(function () {
  var sec = document.getElementById('case-study');
  var link = document.querySelector('.nav nav a[href$="#case-study"]');
  if (!sec || !link || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    link.classList.toggle('on', entries[0].isIntersecting);
  }, { rootMargin: '-45% 0px -45% 0px' }).observe(sec);
})();
