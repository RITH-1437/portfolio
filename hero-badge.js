/* =============================================================
   HERO BADGE
   A student card that hangs from a cable. Drag it, flick it, or brush
   past it and it swings back; the student's eyes and head follow the
   pointer, and the cap's tassel swings with the card.
   ============================================================= */
(function () {
  'use strict';

  const rig = document.querySelector('.badge-rig');
  if (!rig) return;

  const card   = rig.querySelector('.badge-card');
  const cable  = rig.querySelector('.badge-cable');
  const path   = cable.querySelector('path');
  const head   = rig.querySelector('.st-head');
  const face   = rig.querySelector('.st-face');
  const pupils = rig.querySelectorAll('.st-pupil');
  const tassel = rig.querySelector('.st-tassel');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GRAVITY     = 2400;  // px/s²
  const STIFFNESS   = 1400;  // pull of the cable once it is stretched
  const CLIP        = 16;    // the clip reaches this far above the card's top edge
  const MAX_STRETCH = 140;   // px the cable can be pulled past its length
  const MAX_FLING   = 2600;  // px/s
  const STEP        = 1 / 120;

  let W = 0, L = 0, restY = 0;         // rig width, cable length, card top at rest
  let ax = 0, ay = 0;                  // anchor, in rig coordinates
  let x = 0, y = 0, vx = 0, vy = 0;    // card top-centre and its velocity
  let ang = 0, angV = 0;               // card rotation (radians)
  let tAng = 0, tAngV = 0;             // tassel rotation relative to the card (radians)

  let dragging = false, grabDX = 0, grabDY = 0, dragX = 0, dragY = 0;
  let pointerX = null, pointerY = null, lastPX = 0, lastPY = 0, lastPT = 0;
  let lookX = 0, lookY = 0;            // smoothed gaze, -1…1

  let rafId = 0, lastT = 0, onScreen = false;

  function measure() {
    W = rig.clientWidth;
    restY = card.offsetTop;
    // Hang the cable from the top of the hero, like a lanyard from the ceiling.
    const hero = rig.closest('.hero') || rig;
    ay = hero.getBoundingClientRect().top - rig.getBoundingClientRect().top;
    ax = W / 2;
    L = restY - ay;
    cable.setAttribute('viewBox', `0 0 ${W} ${rig.clientHeight}`);
  }

  function toRig(e) {
    const r = rig.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  /* ---------- physics ---------- */
  function step(dt, t) {
    if (dragging) {
      let tx = dragX - grabDX;
      let ty = dragY - grabDY;
      const dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
      const maxD = L + MAX_STRETCH;
      if (d > maxD) { tx = ax + dx / d * maxD; ty = ay + dy / d * maxD; }
      vx = vx * 0.5 + ((tx - x) / dt) * 0.5;
      vy = vy * 0.5 + ((ty - y) / dt) * 0.5;
      x = tx;
      y = ty;
    } else {
      vy += GRAVITY * dt;
      vx += Math.sin(t * 0.0011) * 40 * dt;          // a faint idle sway

      const dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy) || 1;
      if (d > L) {
        const nx = dx / d, ny = dy / d;
        const stretch = d - L;
        vx -= nx * STIFFNESS * stretch * dt;
        vy -= ny * STIFFNESS * stretch * dt;
        // damp motion along the cable so it swings rather than bounces
        const vr = (vx * nx + vy * ny) * Math.min(1, 25 * dt);
        vx -= nx * vr;
        vy -= ny * vr;
      }
      const air = Math.exp(-1.0 * dt);
      vx *= air;
      vy *= air;
      x += vx * dt;
      y += vy * dt;
    }

    // The card lines up with the cable, and its bottom lags behind fast moves.
    // While held, the hand keeps it mostly upright.
    let target = -Math.atan2(x - ax, y - ay);
    if (dragging) target *= 0.35;
    target += vx * 0.00035;
    angV += ((target - ang) * 140 - angV * 14) * dt;
    ang += angV * dt;

    // The tassel keeps hanging straight down while the card turns under it.
    const tTarget = Math.max(-1, Math.min(1, -ang + vx * 0.0008));
    tAngV += ((tTarget - tAng) * 120 - tAngV * 6) * dt;
    tAng += tAngV * dt;
  }

  /* ---------- drawing ---------- */
  function drawCard() {
    card.style.transform =
      `translate(${(x - ax).toFixed(2)}px, ${(y - restY).toFixed(2)}px) rotate(${ang.toFixed(4)}rad)`;

    // The cable ends at the top of the clip, which turns with the card.
    const ex = x + CLIP * Math.sin(ang);
    const ey = y - CLIP * Math.cos(ang);
    const rope = L - CLIP;
    const d = Math.hypot(ex - ax, ey - ay);
    const sag = Math.sqrt(Math.max(0, rope * rope - d * d)) * 0.5;   // slack hangs down
    const cx = (ax + ex) / 2 + sag * 0.3;
    const cy = (ay + ey) / 2 + sag;
    path.setAttribute('d',
      `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);

    tassel.setAttribute('transform', `rotate(${(tAng * 180 / Math.PI).toFixed(2)} 172 85)`);
  }

  function drawGaze(headRect) {
    let gx = 0, gy = 0;
    if (pointerX !== null && headRect.width) {
      const hx = headRect.left + headRect.width / 2;
      const hy = headRect.top + headRect.height * 0.55;
      const dx = pointerX - hx, dy = pointerY - hy;
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 220);
      gx = dx / dist * reach;
      gy = dy / dist * reach;
    }
    const ease = reduceMotion ? 1 : 0.2;
    lookX += (gx - lookX) * ease;
    lookY += (gy - lookY) * ease;

    pupils.forEach(p => p.setAttribute('transform', `translate(${(lookX * 4).toFixed(2)} ${(lookY * 4).toFixed(2)})`));
    face.setAttribute('transform', `translate(${(lookX * 3).toFixed(2)} ${(lookY * 2.5).toFixed(2)})`);
    head.setAttribute('transform', `rotate(${(lookX * 5).toFixed(2)} 120 176)`);
  }

  /* ---------- loop ---------- */
  function frame(t) {
    const headRect = head.getBoundingClientRect();   // read layout before writing
    const dt = Math.min(1 / 30, (t - (lastT || t)) / 1000) || STEP;
    lastT = t;

    if (!reduceMotion) {
      const n = Math.max(1, Math.ceil(dt / STEP));
      for (let i = 0; i < n; i++) step(dt / n, t);
      drawCard();
    }
    drawGaze(headRect);

    rafId = onScreen && !reduceMotion ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    if (!rafId) { lastT = 0; rafId = requestAnimationFrame(frame); }
  }

  /* ---------- pointer ---------- */
  window.addEventListener('pointermove', e => {
    const now = performance.now();
    if (pointerX !== null && !dragging && !reduceMotion && e.target.closest?.('.badge-card')) {
      // brushing past the card pushes it along
      const dtp = Math.max(8, now - lastPT) / 1000;
      const pvx = Math.max(-3000, Math.min(3000, (e.clientX - lastPX) / dtp));
      vx += pvx * 0.06;
    }
    pointerX = lastPX = e.clientX;
    pointerY = lastPY = e.clientY;
    lastPT = now;
    if (reduceMotion) start();   // no loop runs here, so draw one frame for the gaze
  }, { passive: true });

  if (!reduceMotion) {
    card.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const p = toRig(e);
      dragging = true;
      grabDX = p.x - x;
      grabDY = p.y - y;
      dragX = p.x;
      dragY = p.y;
      card.setPointerCapture(e.pointerId);
      card.classList.add('is-dragging');
    });

    // No text selection while dragging. (preventDefault on pointerdown would also
    // stop the mouse events the custom cursor follows.)
    document.addEventListener('selectstart', e => { if (dragging) e.preventDefault(); });

    card.addEventListener('pointermove', e => {
      if (!dragging) return;
      const p = toRig(e);
      dragX = p.x;
      dragY = p.y;
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('is-dragging');
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_FLING) { vx *= MAX_FLING / speed; vy *= MAX_FLING / speed; }
    };
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
    card.addEventListener('lostpointercapture', release);
  }

  /* ---------- setup ---------- */
  measure();
  x = ax;
  y = restY;
  if (!reduceMotion) {
    x = ax + 50;   // start off to one side so the card swings in
    y = restY - 6;
  }
  drawCard();
  rig.classList.add('is-live');

  new ResizeObserver(() => {
    const oldAx = ax;
    measure();
    x += ax - oldAx;
    if (reduceMotion) { x = ax; y = restY; }
    drawCard();
  }).observe(rig);

  new IntersectionObserver(entries => {
    onScreen = entries[0].isIntersecting;
    if (onScreen && !reduceMotion) start();
  }).observe(rig);
})();
