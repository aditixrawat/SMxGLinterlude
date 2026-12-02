/* MECHANISM. Slats that turn to follow a pointer or finger, scoped to one element.
   Usage: <section data-slat-hero></section>  (auto-starts), or new SlatFlip(el, content).
   Needs src/slat-flip.css and window.SLAT_HERO_CONTENT (src/content.js). No dependencies. */
(function (root) {
  function SlatFlip(el, C) {
    var stage = document.createElement('div'); stage.className = 'slat-hero__stage';
    el.classList.add('slat-hero'); el.appendChild(stage);
    el.setAttribute('role', 'img'); el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', C.label + '. Move a pointer, tilt your phone, or use the arrow keys to turn the slats.');
    el.style.setProperty('--slat-hero-bg', C.faces[0].bg);

    var strips = [], vw = 0, vh = 0, mx = null, hint = null, last = 0, visible = false, running = false, dead = false, built = false, interacted = false, gyro = false;
    var STIFF = 0.07, DAMP = 0.8, WAVE = 0.55, SWING = 30;
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

    function box(face) {
      var fitW = vw < 600 ? 0.92 : 0.8;
      var aw = Math.min(vw * fitW, vh * 0.8 * face.aspect, C.maxWidth), ah = aw / face.aspect;
      return { aw: aw, ah: ah, ax: (vw - aw) / 2, ay: (vh - ah) / 2 };
    }

    function build() {
      vw = Math.round(el.clientWidth); vh = Math.round(el.clientHeight);
      if (!vw || !vh) return;
      var N = vw < 600 ? 10 : 16, w = vw / N, boxes = C.faces.map(box), prev = strips;
      stage.textContent = ''; strips = [];
      for (var i = 0; i < N; i++) {
        var s = document.createElement('div'); s.className = 'slat-hero__strip';
        s.style.left = (i * w) + 'px'; s.style.width = w + 'px';
        s.style.transformOrigin = (w / 2) + 'px 50% ' + (-w / 2) + 'px';
        var defs = [
          [0, 'translateZ(0px)', 0], [1, 'translateX(' + w + 'px) rotateY(90deg)', 90],
          [-1, 'translate3d(' + w + 'px,0,' + (-w) + 'px) rotateY(180deg)', 180], [-2, 'translateZ(' + (-w) + 'px) rotateY(-90deg)', -90]
        ];
        var faces = defs.map(function (d) {
          var f = document.createElement('div'); f.className = 'slat-hero__face';
          f.style.width = (w + 0.8) + 'px'; f.style.transformOrigin = '0 50%'; f.style.transform = d[1];
          if (d[0] >= 0) {
            var face = C.faces[d[0]], b = boxes[d[0]];
            f.style.backgroundColor = face.bg; f.style.backgroundImage = 'url("' + face.src + '")';
            f.style.backgroundSize = b.aw + 'px ' + b.ah + 'px';
            f.style.backgroundPosition = (b.ax - i * w) + 'px ' + b.ay + 'px';
          } else f.style.backgroundColor = d[0] === -1 ? '#4E1424' : '#3a0f1c';
          var sh = document.createElement('div'); sh.className = 'slat-hero__sh'; f.appendChild(sh);
          s.appendChild(f); return { sh: sh, ang: d[2] };
        });
        stage.appendChild(s);
        strips.push({ el: s, faces: faces, cx: (i + 0.5) * w, ang: prev[i] ? prev[i].ang : -45, vel: 0 });
      }
      built = true; step();
    }

    function step() {
      var moved = false;
      for (var i = 0; i < strips.length; i++) {
        var st = strips[i], tgt = -45;
        if (mx !== null) tgt = -45 - clamp(((mx / vw) * 2 - 1) * 1.5, -1, 1) * SWING;
        var d = mx === null ? 0.5 : Math.abs(st.cx - mx) / vw;
        st.vel = st.vel * DAMP + (tgt - st.ang) * STIFF * (1 - WAVE * d);
        if (reduce) { st.ang = tgt; st.vel = 0; } else st.ang += st.vel;
        if (Math.abs(st.vel) > 0.005 || Math.abs(tgt - st.ang) > 0.05) moved = true;
        st.el.style.transform = 'rotateY(' + st.ang.toFixed(2) + 'deg)';
        for (var j = 0; j < 4; j++) {
          var f = st.faces[j], wd = (((f.ang + st.ang) % 360) + 540) % 360 - 180;
          var lit = Math.max(0, Math.cos(wd * Math.PI / 180 - 0.2));
          f.sh.style.opacity = Math.min(0.6, (1 - lit) * 0.7).toFixed(3);
        }
      }
      return moved;
    }

    function frame(now) {
      if (dead || !visible) { running = false; return; }
      if (built && !interacted && !reduce) {
        if (hint === null) hint = now + 800;
        var t = (now - hint) / 1000;
        if (t > 0) mx = t < 3.2 ? vw * (0.5 - 0.5 * Math.cos(Math.PI * 2 * t / 3.2)) : null;
        if (t > 4.5) hint = now + 2500;
      }
      step(); requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !dead) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

    function setX(x) { interacted = true; mx = x; start(); }
    var onMove = function (e) { if (!gyro) setX(e.clientX - el.getBoundingClientRect().left); };
    var onLeave = function (e) { if (e.pointerType === 'mouse' && !gyro) mx = null; };
    var onKey = function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault(); var cur = mx === null ? vw / 2 : mx;
        setX(clamp(cur + (e.key === 'ArrowRight' ? 1 : -1) * vw * 0.12, 0, vw));
      }
    };
    /* Gyroscope: left/right tilt (gamma) steers the slats on touch devices. */
    var TILT_RANGE = 25, lx = null;
    var onTilt = function (e) {
      if (e.gamma === null || e.gamma === undefined) return;
      var o = (root.screen && root.screen.orientation && root.screen.orientation.angle);
      if (o === undefined || o === null) o = root.orientation || 0;
      var g = o === 90 ? -e.beta : (o === -90 || o === 270) ? e.beta : e.gamma;
      if (g === null || g === undefined) return;
      var x = vw * (0.5 + clamp(g / TILT_RANGE, -1, 1) * 0.5);
      lx = lx === null ? x : lx + (x - lx) * 0.25; /* low-pass filter: removes sensor jitter */
      gyro = true; setX(lx);
    };
    var tiltOn = false, tiltAsked = false;
    var coarse = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
    function startTilt() { if (tiltOn) return; tiltOn = true; root.addEventListener('deviceorientation', onTilt); }
    /* the permission prompt + button are iOS-only; Android never shows them */
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (!/Android/.test(navigator.userAgent) && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var needsPerm = isIOS && !!(root.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function');
    var tiltBtn = null;
    function hideBtn() { if (tiltBtn) { tiltBtn.remove(); tiltBtn = null; } }
    function enableTilt() {
      if (tiltOn || tiltAsked || !root.DeviceOrientationEvent || !coarse) return;
      if (needsPerm) {
        /* iOS 13+: must be called from a real tap. Keep the button if it fails so the user can retry. */
        tiltAsked = true;
        DeviceOrientationEvent.requestPermission().then(function (r) {
          tiltAsked = false;
          if (r === 'granted') { startTilt(); hideBtn(); cleanup(); } else { hideBtn(); cleanup(); } /* denied: stop asking, touch-drag still works */
        }).catch(function () { tiltAsked = false; /* not a valid gesture: wait for the next tap */ });
      } else startTilt(); /* Android and others: no prompt needed (HTTPS required) */
    }
    /* iOS: any real tap on the page, or the on-screen button, asks for motion access */
    var onGesture = function () { enableTilt(); };
    function cleanup() { document.removeEventListener('click', onGesture, true); document.removeEventListener('touchend', onGesture, true); }
    if (coarse && needsPerm) {
      document.addEventListener('click', onGesture, true); document.addEventListener('touchend', onGesture, true);
      tiltBtn = document.createElement('button'); tiltBtn.type = 'button'; tiltBtn.className = 'slat-hero__tilt'; tiltBtn.textContent = 'Tap to enable tilt';
      tiltBtn.addEventListener('click', function (e) { e.stopPropagation(); enableTilt(); });
      el.appendChild(tiltBtn);
    }
    var onDown = function (e) { if (!gyro) setX(e.clientX - el.getBoundingClientRect().left); };
    /* start straight away where no permission is needed; on iOS wait for the first tap */
    if (!needsPerm) enableTilt();
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('keydown', onKey);

    var ro = new ResizeObserver(function () { build(); });
    ro.observe(el);
    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); });
    io.observe(el);

    build(); start();
    C.faces.forEach(function (f) { var im = new Image(); im.onload = function () { if (!dead) build(); }; im.src = f.src; });

    return { el: el, destroy: function () {
      dead = true; ro.disconnect(); io.disconnect();
      root.removeEventListener('deviceorientation', onTilt); cleanup(); hideBtn(); el.removeEventListener('pointerleave', onLeave); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerdown', onDown); el.removeEventListener('keydown', onKey);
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
