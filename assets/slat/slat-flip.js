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
    var curBg = C.faces[0].bg;
    var STIFF = 0.07, DAMP = 0.8, WAVE = 0.55, SWING = 30, SWING_FULL = 45, PERSP = 1500; /* left (Ode to India): -15deg; right (logo): -90deg plus a per-strip aim at the viewer (PERSP matches the css perspective) so the logo lies flat with no slivers of the other face */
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
      /* strips are drawn taller than the stage and clipped by it, so perspective never leaves jagged gaps at the top or bottom edge */
      var EXT = Math.ceil(vh * 0.12);
      var N = vw < 600 ? 10 : 16, w = vw / N, boxes = C.faces.map(box), prev = strips;
      stage.textContent = ''; strips = [];
      for (var i = 0; i < N; i++) {
        var s = document.createElement('div'); s.className = 'slat-hero__strip';
        s.style.left = (i * w) + 'px'; s.style.width = w + 'px'; s.style.top = (-EXT) + 'px'; s.style.height = (vh + 2 * EXT) + 'px';
        s.style.transformOrigin = (w / 2) + 'px 50% ' + (-w / 2) + 'px';
        var defs = [
          [0, 'translateZ(0px)', 0], [1, 'translateX(' + w + 'px) rotateY(90deg)', 90],
          [-1, 'translate3d(' + w + 'px,0,' + (-w) + 'px) rotateY(180deg)', 180], [-2, 'translateZ(' + (-w) + 'px) rotateY(-90deg)', -90]
        ];
        var faces = defs.map(function (d) {
          var f = document.createElement('div'); f.className = 'slat-hero__face';
          f.style.width = (w + 0.8) + 'px'; f.style.transformOrigin = '0 50%'; f.style.transform = d[1];
          var meta = null;
          if (d[0] >= 0) {
            var face = C.faces[d[0]], b = boxes[d[0]];
            f.style.backgroundColor = face.bg; f.style.backgroundImage = 'url("' + face.src + '")';
            f.style.backgroundSize = b.aw + 'px ' + b.ah + 'px';
            f.style.backgroundPosition = (b.ax - i * w) + 'px ' + (b.ay + EXT) + 'px';
            meta = { k: d[0], bx: b.ax - i * w, by: b.ay + EXT };
          } else f.style.backgroundColor = d[0] === -1 ? '#4E1424' : '#3a0f1c';
          var sh = document.createElement('div'); sh.className = 'slat-hero__sh'; f.appendChild(sh);
          s.appendChild(f); return { sh: sh, ang: d[2], f: f, m: meta };
        });
        stage.appendChild(s);
        strips.push({ el: s, faces: faces, w: w, cx: (i + 0.5) * w, ang: prev[i] ? prev[i].ang : -45, vel: 0 });
      }
      built = true; step();
    }

    function step() {
      var moved = false;
      var kk = mx === null ? 0 : clamp(((mx / vw) * 2 - 1) * 1.5, -1, 1);
      for (var i = 0; i < strips.length; i++) {
        var st = strips[i], tgt = -45;
        if (mx !== null) { tgt = -45 - kk * (kk > 0 ? SWING_FULL : SWING); if (kk > 0) tgt -= kk * Math.atan((st.cx - vw / 2) / PERSP) * 180 / Math.PI; }
        var d = mx === null ? 0.5 : Math.abs(st.cx - mx) / vw;
        st.vel = st.vel * (gyro ? 0.47 : DAMP) + (tgt - st.ang) * (gyro ? 0.07 : STIFF) * (1 - WAVE * d); /* tilt: damped so it settles smoothly, no bounce */
        if (reduce) { st.ang = tgt; st.vel = 0; } else st.ang += st.vel;
        if (Math.abs(st.vel) > 0.005 || Math.abs(tgt - st.ang) > 0.05) moved = true;
        st.el.style.transform = 'rotateY(' + st.ang.toFixed(2) + 'deg)';
        var va = Math.atan((st.cx - vw / 2) / PERSP) * 180 / Math.PI * Math.max(0, kk); /* the logo-side strips are aimed at the viewer, so light them relative to the line of sight: a face aimed at the viewer is lit evenly all across */
        for (var j = 0; j < 4; j++) {
          var f = st.faces[j];
          if (f.m) { /* the strip pivots behind its front face, which slides each image sideways; shift the image the other way so it stays centred */
            var rad = st.ang * Math.PI / 180, sh = (st.w / 2) * (f.m.k === 0 ? Math.sin(rad) : Math.cos(rad));
            f.f.style.backgroundPosition = (f.m.bx - sh).toFixed(1) + 'px ' + f.m.by + 'px';
          }
          var wd = (((f.ang + st.ang + va) % 360) + 540) % 360 - 180;
          var lit = Math.max(0, Math.cos(wd * Math.PI / 180 - 0.2));
          f.sh.style.opacity = Math.min(0.6, Math.max(0, (1 - lit) * 0.7 - 0.0139)).toFixed(3); /* minus the face-on baseline, so a flat face matches the background exactly */
        }
      }
      /* the colour behind the slats follows whichever face is turned toward you, so no light gaps show at the edges of the logo side */
      if (strips.length) {
        var bgNow = strips[strips.length >> 1].ang < -67.5 ? C.faces[1].bg : C.faces[0].bg;
        if (bgNow !== curBg) { curBg = bgNow; el.style.setProperty('--slat-hero-bg', bgNow); }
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
    /* Tilt: the angle you first hold the phone at becomes the centre (both faces half turned). Tilt left to turn the logo
       toward you, right for An Ode to India. TILT_RANGE is how far (degrees) from the centre gives the full turn. */
    var TILT_RANGE = 14, g0 = null, gs = null;
    var onTilt = function (e) {
      if (e.gamma === null || e.gamma === undefined) return;
      var o = (root.screen && root.screen.orientation && root.screen.orientation.angle);
      if (o === undefined || o === null) o = root.orientation || 0;
      var g = o === 90 ? -e.beta : (o === -90 || o === 270) ? e.beta : e.gamma;
      if (g === null || g === undefined) return;
      if (gs === null) { gs = g; g0 = g; } else gs += (g - gs) * 0.18; /* low-pass filter: removes sensor jitter */
      g0 += (gs - g0) * 0.0008; /* the centre follows a new resting pose very slowly (about 20 s) */
      var u = clamp(-(gs - g0) / TILT_RANGE, -1, 1); /* tilt left: positive = logo */
      var e2 = u * (2 - Math.abs(u)); /* ease-out: responsive near the centre, soft at the ends */
      gyro = true; setX(vw * (0.5 + e2 / 3)); /* mx maps to the swing in step() */
    };
    var onRotate = function () { g0 = null; gs = null; }; /* new screen orientation: set a new centre */
    var tiltOn = false, tiltAsked = false;
    root.addEventListener('orientationchange', onRotate);
    var coarse = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
    function startTilt() { if (tiltOn) return; tiltOn = true; g0 = null; gs = null; root.addEventListener('deviceorientation', onTilt); }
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
      tiltBtn = document.createElement('button'); tiltBtn.type = 'button'; tiltBtn.className = 'slat-hero__tilt'; tiltBtn.innerHTML = '<svg class="slat-hero__tilt-ic" viewBox="0 0 961.07 900.6" aria-hidden="true" focusable="false" fill="currentColor"><path d="M670.2,107.25l-379.04-.23.26,342.87c-4.49,9.34-15.95,20.67-23.88,21.9-11.73,1.83-25.25-14.09-25.24-27.74l.44-378.58C242.77,31.37,270.26-.01,306.95,0l347.48.1c36.26,0,64.3,31.29,64.32,65.34l.25,378.75c0,9.9-11.15,26.51-19.41,27.54-9.9,1.23-25.99-9.96-29.7-21.63L670.2,107.25ZM513.09,78.62c5.17.02,16.97-10.9,14.42-15.06-1.91-3.12-10.91-10.48-14.57-10.49l-64.92-.09c-4.98,0-17.43,11.49-14.39,15.4,2.29,2.94,11.28,10.06,15.02,10.07L513.09,78.62Z"/><path d="M718.97,630.55l-.24,204.82c-.04,33-28.36,65.25-64.22,65.23l-347.57-.18c-36.06-.02-64.21-32.12-64.27-65.02l-.33-204.81c-.01-9.63,16.14-25.59,25.13-24.96,8.98.64,23.88,16.63,23.88,25.66v143.91s378.67-.09,378.67-.09l.03-143.35c0-9.71,14.9-25.33,23.88-25.97C703.13,605.12,718.99,620.56,718.97,630.55ZM530.3,834.78c4.08-.02,14.6-15.35,11.38-17.08s-14.1-7.06-17.86-7.05l-91.52.12c-3.93,0-15.12,10.2-13.09,13.46,2.04,3.27,11.6,10.89,15.73,10.87L530.3,834.78Z"/><path d="M407.82,553.76l134.02-92.78c4.2,19.56,5.01,30.28,5.93,57.61,103.54-4.19,249.39-13.63,340.76-76.38,8.64-5.93,9.46-18.48,1.5-25.31-62.73-53.84-160.02-38.25-146.62-89.88,5.33-20.53,27.09-27.02,48.4-20.59,68.25,20.6,163.78,51.29,168.99,113.65,10.39,124.51-277.42,156.27-411.77,162.11l-4.73,63.76L407.82,553.76Z"/><path d="M75.34,414.04c-9.98,8.21-9.58,23.71.95,31.2,109.6,77.95,298.6,49.1,310.47,96.56,3.23,12.88-10.7,38.32-26.67,37.13C237.99,569.89-2.54,535.14.02,426.64c1.62-68.9,100.61-99.87,175-121.56,18.07-5.27,39.88,5.6,43.07,21.14C229.12,379.79,137.72,362.68,75.34,414.04Z"/></svg><span>Tap to enable tilt</span>';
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
      root.removeEventListener('deviceorientation', onTilt); root.removeEventListener('orientationchange', onRotate); cleanup(); hideBtn(); el.removeEventListener('pointerleave', onLeave); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerdown', onDown); el.removeEventListener('keydown', onKey);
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
