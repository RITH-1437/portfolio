/* =============================================================
   BLOG
   Photos sit around a large circle that loops endlessly: after the
   last photo comes the first again. Scrolling through the section
   turns it, you can drag it either way (mouse or a sideways swipe),
   click a side photo or use the arrow keys to bring one to the top,
   and when left alone it advances by itself. It always settles with a
   photo at the top, and photos lean with the spin.
   Clicking the top photo opens it full size.
   The circle runs on every screen. With reduced motion it only turns
   when the visitor scrolls, drags or clicks: no autoplay, no lean.
   Without this script the photos are a grid.
   ============================================================= */
(function () {
  'use strict';

  const section = document.querySelector('#blog');
  if (!section) return;

  const track   = section.querySelector('.blog-track');
  const stage   = section.querySelector('.blog-stage');
  const wheel   = section.querySelector('.blog-wheel');
  const items   = [...section.querySelectorAll('.blog-photo')];
  const buttons = items.map(li => li.querySelector('.blog-photo-btn'));
  const counter = section.querySelector('.blog-counter-now');
  const ring    = section.querySelector('.blog-ring-fill');
  const head    = section.querySelector('.blog-head');
  const countEl = section.querySelector('.blog-counter');
  const dialog  = document.querySelector('.blog-lightbox');
  const count   = items.length;
  const step    = 360 / count;
  const RING    = ring ? 2 * Math.PI * ring.r.baseVal.value : 0;

  const SCROLL_PX_PER_PHOTO = 120;   // page scroll that turns the wheel by one photo
  const AUTOPLAY_EVERY      = 2800;  // ms between automatic steps
  const AUTOPLAY_AFTER_IDLE = 3000;  // ms of no interaction before autoplay resumes

  let wheelOn = false;
  let target = 0, rot = 0, rafId = 0, active = -1;
  let settleTimer = 0, lastInput = 0, lastAuto = 0, lastP = 0;
  let dragging = false, dragMoved = false, startX = 0, startY = 0, lastX = 0;
  let hovering = false, onScreen = false;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const wrap180 = a => (((a % 360) + 540) % 360) - 180;
  const now = () => performance.now();

  /* how far the sticky stage has travelled through the section, 0…1 */
  function progress() {
    const r = track.getBoundingClientRect();
    const span = track.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  /* angle of photo i from the top of the wheel, -180…180 */
  const angleOf = i => wrap180(i * step + rot);

  initViewer();

  if (!count) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  wheelOn = true;
  section.classList.add('blog--wheel');
  if (ring) ring.style.strokeDasharray = RING.toFixed(2);

  /* Centre the top photo in the space between the heading and the counter,
     and cap the photo size so it always fits there (any screen shape). */
  function layout() {
    if (!head || !countEl) return;
    const top = head.offsetTop + head.offsetHeight;      // layout boxes, unaffected by reveal transforms
    const bottom = countEl.offsetTop;
    const room = Math.max(0, bottom - top - 24);
    wheel.style.setProperty('--wheel-y', `${Math.round((top + bottom) / 2)}px`);
    wheel.style.setProperty('--card-fit', `${Math.max(90, Math.floor(room / 1.3 / 1.1))}px`);
  }
  layout();
  window.addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  document.addEventListener('langchange', () => requestAnimationFrame(layout));

  /* ---------- drawing ---------- */
  function render() {
    wheel.style.setProperty('--rot', `${rot.toFixed(3)}deg`);

    // Photos lean into the spin, more when it is fast.
    const lean = calm ? 0 : clamp((target - rot) * 0.5, -12, 12);
    wheel.style.setProperty('--lean', `${lean.toFixed(2)}deg`);

    let best = 0, bestA = Infinity;
    items.forEach((li, i) => {
      const abs = Math.abs(angleOf(i));
      const d = Math.min(1, abs / 45);
      li.style.setProperty('--s', (1.08 - d * 0.28).toFixed(3));
      li.style.setProperty('--o', (1 - d * 0.6).toFixed(3));
      li.style.visibility = abs > 80 ? 'hidden' : '';             // off-screen part of the wheel
      li.style.zIndex = String(100 - Math.round(abs));             // nearest the top sits in front
      if (abs < bestA) { bestA = abs; best = i; }
    });

    if (best !== active) {
      items[active]?.classList.remove('is-active');
      items[best].classList.add('is-active');
      active = best;
      if (counter) counter.textContent = String(best + 1).padStart(2, '0');
    }

    // The ring fills over one lap, then starts again.
    if (ring) {
      const lap = ((-rot / 360) % 1 + 1) % 1;
      ring.style.strokeDashoffset = (RING * (1 - lap)).toFixed(2);
    }
  }

  function tick() {
    rot += (target - rot) * 0.14;
    if (Math.abs(target - rot) < 0.01) rot = target;
    render();
    rafId = rot !== target ? requestAnimationFrame(tick) : 0;
  }

  function spinTo(t) {
    target = t;
    if (!rafId) rafId = requestAnimationFrame(tick);
  }
  const spinBy = d => spinTo(target + d);

  /* round to the nearest photo so one always sits at the top */
  function settle() {
    if (dragging) return;
    spinTo(Math.round(target / step) * step);
  }
  function settleSoon(ms = 180) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, ms);
  }

  /* bring photo i to the top the short way round */
  function bringToTop(i) {
    const settled = Math.round(target / step) * step;
    spinTo(settled - wrap180(i * step + settled));
  }

  const touched = () => { lastInput = now(); };

  /* ---------- scroll turns the wheel ---------- */
  window.addEventListener('scroll', () => {
    const p = progress();
    const span = track.offsetHeight - window.innerHeight;
    const dp = p - lastP;
    lastP = p;
    if (dp !== 0 && span > 0) {
      spinBy(-dp * span / SCROLL_PX_PER_PHOTO * step);
      touched();
      settleSoon();
    }
  }, { passive: true });

  /* ---------- drag either way to spin ---------- */
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    startX = lastX = e.clientX;
    startY = e.clientY;
  });

  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    if (!dragMoved) {
      const mx = Math.abs(e.clientX - startX), my = Math.abs(e.clientY - startY);
      if (mx > 6 && mx > my) {
        dragMoved = true;
        section.classList.add('is-dragging');
      } else if (my > 10) {
        dragging = false;                      // a vertical swipe: let the page scroll
        return;
      }
    }
    if (dragMoved) {
      // dragging one card width turns the wheel by one photo
      const cardPx = items[0].offsetWidth || 180;
      spinBy(dx / cardPx * step);
      touched();
    }
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    section.classList.remove('is-dragging');
    if (dragMoved) settle();
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // A drag ends with a click on whatever is under the pointer: swallow it.
  section.addEventListener('click', e => {
    if (dragMoved) { e.preventDefault(); e.stopPropagation(); dragMoved = false; }
  }, true);

  /* ---------- keyboard ---------- */
  wheel.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    touched();
    const i = (active + dir + count) % count;
    bringToTop(i);
    buttons[i].focus({ preventScroll: true });
  });

  // Tabbing to a side photo turns it to the top.
  wheel.addEventListener('focusin', e => {
    const i = buttons.indexOf(e.target);
    if (i >= 0 && i !== active && !dragging) { touched(); bringToTop(i); }
  });

  /* ---------- autoplay: keep going round when left alone ---------- */
  // Pause while the mouse rests on a photo (the stage itself fills the screen).
  wheel.addEventListener('pointerover', e => {
    if (e.pointerType === 'mouse' && e.target.closest('.blog-photo')) hovering = true;
  });
  wheel.addEventListener('pointerout', e => {
    if (!e.relatedTarget?.closest?.('.blog-photo')) hovering = false;
  });
  new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting; }).observe(stage);

  setInterval(() => {
    const t = now();
    const paused = calm || !onScreen || hovering || dragging || document.hidden ||
                   dialog?.open || wheel.querySelector(':focus-visible');
    if (paused || t - lastInput < AUTOPLAY_AFTER_IDLE || t - lastAuto < AUTOPLAY_EVERY) return;
    lastAuto = t;
    spinTo(Math.round(target / step) * step - step);
  }, 200);

  lastP = progress();
  render();

  /* ---------- full-size viewer ---------- */
  function initViewer() {
    if (!dialog || !buttons.length || typeof dialog.showModal !== 'function') return;

    const img = dialog.querySelector('img');
    let idx = 0;

    const show = i => {
      idx = (i + buttons.length) % buttons.length;
      const btn = buttons[idx];
      img.src = btn.dataset.full;
      img.alt = btn.querySelector('img').alt;
    };

    buttons.forEach((btn, i) => btn.addEventListener('click', () => {
      // On the wheel, a side photo first turns to the top; the top photo opens.
      if (wheelOn && i !== active) { touched(); bringToTop(i); return; }
      show(i);
      dialog.showModal();
    }));
    dialog.querySelector('.blog-lb-prev').addEventListener('click', () => show(idx - 1));
    dialog.querySelector('.blog-lb-next').addEventListener('click', () => show(idx + 1));
    dialog.querySelector('.blog-lb-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });   // backdrop
    dialog.addEventListener('keydown', e => {
      // The viewer loops too.
      if (e.key === 'ArrowLeft')  { e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });
    // Leave the wheel on the last photo viewed.
    dialog.addEventListener('close', () => {
      if (wheelOn) { touched(); if (idx !== active) bringToTop(idx); }
    });
  }
})();
