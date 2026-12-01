/* MECHANISM. Slats that turn to follow a pointer or finger, scoped to one element.
   Usage: <section data-slat-hero></section>  (auto-starts), or new SlatFlip(el, content).
   Needs src/slat-flip.css and window.SLAT_HERO_CONTENT (src/content.js). No dependencies. */
(function (root) {
  function SlatFlip(el, C) {
    var stage = document.createElement('div'); stage.className = 'slat-hero__stage';
    el.classList.add('slat-hero'); el.appendChild(stage);
    el.setAttribute('role', 'img'); el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', C.label + '. Move a pointer or drag a finger across it to turn the slats; arrow keys also work.');
    el.style.setProperty('--slat-hero-bg', C.faces[0].bg);

    var slats = [], vw = 0, vh = 0, band = 300, px = 0, target = 0;
    var interacted = false, hintStart = null, last = 0, visible = false, running = false, dead = false, built = false;
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

    function box(face) {
      var fitW = vw < 600 ? 0.92 : 0.8;
      var aw = Math.min(vw * fitW, vh * 0.8 * face.aspect, C.maxWidth), ah = aw / face.aspect;
      return { aw: aw, ah: ah, ax: (vw - aw) / 2, ay: (vh - ah) / 2 };
    }

    function build() {
      var f0 = vw ? px / vw : null, t0 = vw ? target / vw : null;
      vw = Math.round(el.clientWidth); vh = Math.round(el.clientHeight);
      if (!vw || !vh) return;
      var N = clamp(Math.round(vw / 72), 10, 28), w = vw / N;
      band = clamp(vw * 0.27, 150, 520);
      var boxes = C.faces.map(box);
      stage.textContent = ''; slats = [];
      for (var i = 0; i < N; i++) {
        var s = document.createElement('div'); s.className = 'slat-hero__slat';
        s.style.left = (i * w) + 'px'; s.style.width = w + 'px';
        var faces = C.faces.map(function (face, k) {
          var b = boxes[k], f = document.createElement('div'); f.className = 'slat-hero__face';
          f.style.width = (w + 1) + 'px'; f.style.backgroundColor = face.bg;
          f.style.backgroundImage = 'url("' + face.src + '")';
          f.style.backgroundSize = b.aw + 'px ' + b.ah + 'px';
          f.style.backgroundPosition = (b.ax - i * w) + 'px ' + b.ay + 'px';
          var sh = document.createElement('div'); sh.className = 'slat-hero__sh'; f.appendChild(sh);
          s.appendChild(f); return { f: f, sh: sh };
        });
        stage.appendChild(s);
        slats.push({ cx: i * w + w / 2, a: faces[0], b: faces[1] });
      }
      if (f0 === null) { px = target = -band; } else { px = f0 * vw; target = t0 * vw; }
      built = true; draw();
    }

    function theta(cx, x) { var u = clamp((x - cx) / band + 0.5, 0, 1); return 180 * u * u * (3 - 2 * u); }

    function draw() {
      var P = Math.max(900, vw * 0.9);
      for (var i = 0; i < slats.length; i++) {
        var s = slats[i], a = theta(s.cx, px), dx = vw / 2 - s.cx;
        var pre = 'translateX(' + dx + 'px) perspective(' + P + 'px) translateX(' + (-dx) + 'px) ';
        var front = a < 90;
        s.a.f.style.transform = pre + 'rotateY(' + a.toFixed(2) + 'deg)';
        s.b.f.style.transform = pre + 'rotateY(' + (a - 180).toFixed(2) + 'deg)';
        s.a.f.style.opacity = front ? 1 : 0;
        s.b.f.style.opacity = front ? 0 : 1;
        var sh = (0.05 + 0.6 * Math.sin(a * Math.PI / 180)).toFixed(3);
        s.a.sh.style.opacity = sh; s.b.sh.style.opacity = sh;
      }
    }

    function ease(u) { return -(Math.cos(Math.PI * u) - 1) / 2; }

    function frame(now) {
      if (dead || !visible) { running = false; return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (built && !interacted && !reduce) { // one demo sweep so people see what it does
        if (hintStart === null) hintStart = now + 800;
        var t = (now - hintStart) / 1000;
        if (t > 0) {
          if (t < 3.4) target = -band + (vw * 0.5 + band) * ease(t / 3.4);
          else if (t < 6.2) target = vw * 0.5 - (vw * 0.5 + band) * ease((t - 3.4) / 2.8);
          else target = -band;
        }
      }
      var k = reduce ? 1 : 1 - Math.exp(-dt * 14);
      if (built && Math.abs(target - px) > 0.05) { px += (target - px) * k; draw(); }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !dead) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

    function setTarget(e) { interacted = true; target = e.clientX - el.getBoundingClientRect().left; start(); }
    var onMove = function (e) { setTarget(e); };
    var onDown = function (e) { setTarget(e); try { el.setPointerCapture(e.pointerId); } catch (_) {} };
    var onKey = function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        interacted = true; e.preventDefault();
        target = clamp(target + (e.key === 'ArrowRight' ? 1 : -1) * vw * 0.12, -band, vw + band); start();
      }
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('keydown', onKey);

    var ro = new ResizeObserver(function () { build(); });
    ro.observe(el);
    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); });
    io.observe(el);

    Promise.all(C.faces.map(function (f) {
      var i = new Image(); i.src = f.src; return i.decode ? i.decode().catch(function () {}) : Promise.resolve();
    })).then(function () { build(); start(); });

    return { el: el, destroy: function () {
      dead = true; ro.disconnect(); io.disconnect();
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerdown', onDown); el.removeEventListener('keydown', onKey);
      stage.remove();
    } };
  }
  SlatFlip.autoInit = function () {
    if (!root.SLAT_HERO_CONTENT) return;
    document.querySelectorAll('[data-slat-hero]').forEach(function (el) {
      if (!el.__slatFlip) el.__slatFlip = new SlatFlip(el, root.SLAT_HERO_CONTENT);
    });
  };
  root.SlatFlip = SlatFlip;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', SlatFlip.autoInit);
  else SlatFlip.autoInit();
})(window);
