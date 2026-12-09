/* =============================================================
   BACKGROUND MUSIC
   Plays audio/girl-like-me-dont-cry.mp3 on a loop for as long as the
   page is open. Browsers block sound until the visitor interacts, so
   if autoplay is refused it starts on the first click, tap or key.
   The navbar button plays / pauses it, and a visitor who pauses it
   stays paused on later visits. If the file is missing, nothing shows.
   ============================================================= */
(function () {
  'use strict';

  const audio  = document.getElementById('bg-music');
  const button = document.getElementById('music-toggle');
  if (!audio || !button) return;

  const VOLUME  = 0.5;
  const FADE_MS = 1500;
  const PREF    = 'music';            // localStorage: 'off' once the visitor pauses it

  const t = s => window.I18N?.t?.(s) ?? s;
  const pref = () => { try { return localStorage.getItem(PREF); } catch { return null; } };
  const savePref = v => { try { localStorage.setItem(PREF, v); } catch { /* storage blocked */ } };

  let fadeId = 0;
  function fadeTo(vol, done) {
    cancelAnimationFrame(fadeId);
    const from = audio.volume, start = performance.now();
    const step = now => {
      const k = Math.min(1, (now - start) / FADE_MS);
      audio.volume = from + (vol - from) * k;
      if (k < 1) fadeId = requestAnimationFrame(step);
      else done?.();
    };
    fadeId = requestAnimationFrame(step);
  }

  function paint() {
    const playing = !audio.paused;
    button.classList.toggle('is-playing', playing);
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', t(playing ? 'Pause background music' : 'Play background music'));
  }

  function play() {
    audio.volume = 0;
    return audio.play().then(() => { fadeTo(VOLUME); paint(); });
  }

  function pause() {
    fadeTo(0, () => { audio.pause(); paint(); });
  }

  /* Wait for the first interaction, then start (unless that interaction was the button) */
  function startOnFirstInteraction() {
    const events = ['pointerdown', 'keydown', 'touchstart'];
    const go = e => {
      events.forEach(ev => window.removeEventListener(ev, go, true));
      if (button.contains(e.target)) return;           // the button handles its own click
      if (audio.paused && pref() !== 'off') play().catch(() => {});
    };
    events.forEach(ev => window.addEventListener(ev, go, { capture: true, passive: true }));
  }

  button.addEventListener('click', () => {
    if (audio.paused) { savePref('on'); play().catch(() => {}); }
    else { savePref('off'); pause(); }
  });
  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  document.addEventListener('langchange', paint);

  // Only show the control once we know the song file is there.
  fetch(audio.currentSrc || audio.getAttribute('src'), { method: 'HEAD' })
    .then(res => {
      if (!res.ok) return;
      button.hidden = false;
      paint();
      window.dispatchEvent(new Event('resize'));       // let the navbar pill re-measure
      if (pref() === 'off') return;
      play().catch(startOnFirstInteraction);           // autoplay refused: wait for a gesture
    })
    .catch(() => { /* offline or file missing: stay silent */ });
})();
