/* Alseka Studio — the jelly wordmark and the policy page's table of contents.
   No network requests, no storage, no cookies. */
(function () {
  "use strict";

  // ───────── Jelly wordmark ─────────

  // 4×5 glyphs, one row per string.
  var GLYPHS = {
    A: [".##.", "#..#", "####", "#..#", "#..#"],
    L: ["#...", "#...", "#...", "#...", "####"],
    S: [".###", "#...", ".##.", "...#", "###."],
    E: ["####", "#...", "###.", "#...", "####"],
    K: ["#..#", "#.#.", "##..", "#.#.", "#..#"]
  };
  var WORD = "ALSEKA";
  var FLAVOURS = ["rasp", "lemon", "lime", "sky", "lemon", "rasp"];
  var LETTER_GAP = 0.7; // in cells
  var LINE_GAP = 1.1;
  var EYES = { letter: 1, row: 4, col: 0 }; // the corner of the L

  var STIFF = 170, DAMP = 10.5; // position spring
  var SQ_STIFF = 240, SQ_DAMP = 11; // squash spring

  function Wordmark(host) {
    this.host = host;
    this.cells = [];
    this.kicks = [];
    this.unit = 0;
    this.lines = 0;
    this.pointer = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, on: false };
    this.running = false;
    this.visible = true;
    this.last = 0;
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.build();
    this.layout(true);
    this.listen();
    this.enter();
  }

  Wordmark.prototype.build = function () {
    for (var li = 0; li < WORD.length; li++) {
      var glyph = GLYPHS[WORD[li]];
      for (var r = 0; r < glyph.length; r++) {
        for (var c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] !== "#") continue;
          var el = document.createElement("span");
          el.className = "jelly c-" + FLAVOURS[li];
          if (li === EYES.letter && r === EYES.row && c === EYES.col) {
            var eyes = document.createElement("span");
            eyes.className = "eyes";
            eyes.appendChild(document.createElement("i"));
            eyes.appendChild(document.createElement("i"));
            el.appendChild(eyes);
          }
          this.host.appendChild(el);
          this.cells.push({
            el: el, letter: li, row: r, col: c,
            bx: 0, by: 0, cx: 0, cy: 0,
            x: 0, y: 0, vx: 0, vy: 0, s: 0, vs: 0
          });
        }
      }
    }
  };

  // One line on wide screens, two lines of three letters on narrow ones.
  Wordmark.prototype.layout = function (force) {
    var w = this.host.clientWidth;
    if (!w) return;
    var lines = w < 620 ? 2 : 1;
    var perLine = WORD.length / lines;
    var units = perLine * 4 + (perLine - 1) * LETTER_GAP;
    var u = w / units;
    if (!force && Math.abs(u - this.unit) < 0.01 && lines === this.lines) return;
    this.unit = u;
    this.lines = lines;
    var size = u * 0.9, inset = u * 0.05;
    for (var i = 0; i < this.cells.length; i++) {
      var p = this.cells[i];
      var line = Math.floor(p.letter / perLine);
      var slot = p.letter % perLine;
      p.gcol = slot * (4 + LETTER_GAP) + p.col;
      p.bx = p.gcol * u + inset;
      p.by = (line * (5 + LINE_GAP) + p.row) * u + inset;
      p.cx = p.bx + size / 2;
      p.cy = p.by + size / 2;
      p.el.style.width = size + "px";
      p.el.style.height = size + "px";
      p.el.style.fontSize = size + "px";
      var eyes = p.el.firstChild;
      if (eyes) eyes.hidden = size < 17;
    }
    this.host.style.height = (lines * 5 + (lines - 1) * LINE_GAP) * u + "px";
    this.paint();
  };

  Wordmark.prototype.paint = function () {
    for (var i = 0; i < this.cells.length; i++) {
      var p = this.cells[i];
      var stretch = Math.max(-0.16, Math.min(0.16, p.vy * 0.00035));
      var sx = 1 + p.s - stretch * 0.6;
      var sy = 1 - p.s + stretch;
      var rot = Math.max(-9, Math.min(9, p.vx * 0.012));
      p.el.style.transform =
        "translate3d(" + (p.bx + p.x).toFixed(2) + "px," + (p.by + p.y).toFixed(2) + "px,0) " +
        "rotate(" + rot.toFixed(2) + "deg) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")";
    }
  };

  Wordmark.prototype.kick = function (cell, delay, fn) {
    this.kicks.push({ at: performance.now() + delay, cell: cell, fn: fn });
    this.wake();
  };

  // Letters drop in one after another and land with a plop.
  Wordmark.prototype.enter = function () {
    var self = this, u = this.unit;
    this.cells.forEach(function (p) {
      if (self.still) { p.el.classList.add("in"); return; }
      var delay = 140 + p.letter * 95 + (4 - p.row) * 34 + p.col * 14;
      self.kick(p, delay, function (q) {
        q.el.classList.add("in");
        q.y = -u * 0.9;
        q.vy = u * 3;
        q.vs = -3.4;
      });
    });
    if (!this.still) this.idle(4200);
  };

  // Every few seconds a slow ripple crosses the word.
  Wordmark.prototype.idle = function (wait) {
    var self = this;
    setTimeout(function tick() {
      if (self.visible && !self.pointer.on && !document.hidden) self.ripple();
      setTimeout(tick, 5200 + Math.random() * 2600);
    }, wait);
  };

  Wordmark.prototype.ripple = function () {
    var u = this.unit, self = this;
    this.cells.forEach(function (p) {
      self.kick(p, p.gcol * 46 + (4 - p.row) * 16, function (q) {
        q.vy -= u * 2.1;
        q.vs += 2.3;
      });
    });
  };

  Wordmark.prototype.burst = function (x, y) {
    var u = this.unit, self = this;
    this.cells.forEach(function (p) {
      var dx = p.cx - x, dy = p.cy - y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var reach = Math.max(0, 1 - d / (u * 9));
      if (!reach) return;
      self.kick(p, d / u * 26, function (q) {
        q.vx += dx / d * u * 9 * reach;
        q.vy += dy / d * u * 9 * reach;
        q.vs += 5 * reach;
      });
    });
  };

  Wordmark.prototype.listen = function () {
    var self = this, ptr = this.pointer;

    function local(e) {
      var r = self.host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, r: r };
    }
    if (!this.still) {
      window.addEventListener("pointermove", function (e) {
        var p = local(e), now = performance.now();
        var pad = self.unit * 3;
        var near = p.x > -pad && p.x < p.r.width + pad && p.y > -pad && p.y < p.r.height + pad;
        if (near) {
          var dt = Math.max(8, now - ptr.t) / 1000;
          if (ptr.on) {
            ptr.vx = ptr.vx * 0.5 + (p.x - ptr.x) / dt * 0.5;
            ptr.vy = ptr.vy * 0.5 + (p.y - ptr.y) / dt * 0.5;
          }
          ptr.x = p.x; ptr.y = p.y; ptr.t = now; ptr.on = true;
          self.wake();
        } else {
          ptr.on = false;
        }
      }, { passive: true });
      window.addEventListener("pointerleave", function () { ptr.on = false; });
      this.host.addEventListener("pointerdown", function (e) {
        var p = local(e);
        self.burst(p.x, p.y);
      });
      this.host.addEventListener("pointerup", function (e) {
        if (e.pointerType !== "mouse") ptr.on = false;
      });
      this.host.addEventListener("pointercancel", function () { ptr.on = false; });
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { self.layout(false); }).observe(this.host);
    } else {
      window.addEventListener("resize", function () { self.layout(false); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        if (self.visible) self.wake();
      }).observe(this.host);
    }
  };

  Wordmark.prototype.wake = function () {
    if (this.running || this.still) {
      if (this.still) this.flush(performance.now());
      return;
    }
    this.running = true;
    this.last = performance.now();
    var self = this;
    requestAnimationFrame(function frame(now) { self.step(now, frame); });
  };

  Wordmark.prototype.flush = function (now) {
    var keep = [];
    for (var i = 0; i < this.kicks.length; i++) {
      var k = this.kicks[i];
      if (k.at <= now) k.fn(k.cell); else keep.push(k);
    }
    this.kicks = keep;
  };

  Wordmark.prototype.step = function (now, frame) {
    var dt = Math.min(0.032, (now - this.last) / 1000);
    this.last = now;
    this.flush(now);

    var ptr = this.pointer, u = this.unit;
    var reach = u * 2.7;
    if (ptr.on && now - ptr.t > 140) { ptr.vx *= 0.8; ptr.vy *= 0.8; }
    var energy = 0;

    // Two sub-steps keep the springs stable on slow frames.
    var h = dt / 2;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < this.cells.length; i++) {
        var p = this.cells[i];
        var ax = -STIFF * p.x - DAMP * p.vx;
        var ay = -STIFF * p.y - DAMP * p.vy;
        if (ptr.on) {
          var dx = p.cx + p.x - ptr.x, dy = p.cy + p.y - ptr.y;
          var d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < reach) {
            var f = 1 - d / reach;
            f *= f;
            ax += dx / d * u * 62 * f + ptr.vx * 3.2 * f;
            ay += dy / d * u * 62 * f + ptr.vy * 3.2 * f;
            p.vs += f * 9 * h;
          }
        }
        p.vx += ax * h; p.vy += ay * h;
        p.x += p.vx * h; p.y += p.vy * h;
        p.vs += (-SQ_STIFF * p.s - SQ_DAMP * p.vs) * h;
        p.s += p.vs * h;
        if (p.s > 0.34) p.s = 0.34; else if (p.s < -0.34) p.s = -0.34;
        if (pass) energy += Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) * 0.05 + Math.abs(p.vy) * 0.05 + Math.abs(p.s) * 20 + Math.abs(p.vs);
      }
    }
    this.paint();

    if (this.visible && (energy > 0.6 || this.kicks.length || ptr.on)) {
      requestAnimationFrame(frame);
    } else {
      this.running = false;
    }
  };

  var host = document.querySelector("[data-wordmark]");
  if (host) new Wordmark(host);

  // ───────── Policy page: mark the section being read ─────────

  var links = document.querySelectorAll(".toc a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    var sections = [];
    links.forEach(function (a) {
      var id = decodeURIComponent(a.getAttribute("href").slice(1));
      var target = document.getElementById(id);
      if (target) { byId[id] = a; sections.push(target); }
    });
    var current = null;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (current) current.classList.remove("on");
        current = byId[entry.target.id];
        current.classList.add("on");
      });
    }, { rootMargin: "-18% 0px -72% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
