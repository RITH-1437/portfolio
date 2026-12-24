/* =============================================================
   NOW PLAYING: background song + floating mini player, every page
   Plays audio/song.m4a ("girls like me don't cry" by thuy) on a loop.

   - Keeps going across pages: the position and play state are saved
     in sessionStorage, so opening a case study (or coming back)
     continues the song where it was instead of starting over.
   - Browsers block sound until the visitor interacts, so if autoplay
     is refused it starts on the first click, tap or key press.
   - A visitor who presses pause stays paused on later visits
     (localStorage 'np-music' = 'off'; the old 'music' key from the
     previous background-music version is ignored and cleared).
   - The card in the bottom-left corner has play / pause, a seek bar
     and a minimise button; minimised, it becomes a round button.
     The navbar music button (home page) plays / pauses too.
   - If the song file is missing, nothing shows.
   ============================================================= */
(function () {
  'use strict';

  const SRC    = new URL('../audio/song.m4a', document.currentScript.src).href;
  const TITLE  = "girls like me don't cry";
  const ARTIST = 'thuy';
  const VOLUME = 0.5;
  const FADE_MS = 1200;
  const MUSIC   = 'np-music';   // own key: a pause saved by the old player must not mute this one

  const t = s => window.I18N?.t?.(s) ?? s;
  const store = (kind, key, val) => {
    try {
      const s = kind === 'local' ? localStorage : sessionStorage;
      if (val === undefined) return s.getItem(key);
      s.setItem(key, val);
    } catch { /* storage blocked */ }
    return null;
  };
  const fmt = sec => {
    if (!isFinite(sec)) return '0:00';
    const s = Math.floor(sec % 60);
    return `${Math.floor(sec / 60)}:${s < 10 ? '0' : ''}${s}`;
  };

  try { localStorage.removeItem('music'); } catch { /* storage blocked */ }

  /* ---------- audio ---------- */
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  audio.src = SRC;

  /* ---------- card + round button ---------- */
  const card = document.createElement('aside');
  card.className = 'np';
  card.id = 'now-playing';
  card.setAttribute('aria-label', t('Music player'));
  card.innerHTML = `
    <div class="np-head">
      <span class="np-label"><i class="fas fa-headphones" aria-hidden="true"></i><span>On repeat</span></span>
      <button type="button" class="np-min"><i class="fas fa-chevron-down" aria-hidden="true"></i></button>
    </div>
    <div class="np-body">
      <button type="button" class="np-play"><i class="fas fa-play" aria-hidden="true"></i></button>
      <div class="np-info">
        <span class="np-title">${TITLE}</span>
        <span class="np-artist">${ARTIST}</span>
        <div class="np-progress">
          <input class="np-seek" type="range" min="0" max="1000" value="0" step="1" />
          <span class="np-time" aria-hidden="true">0:00</span>
        </div>
      </div>
    </div>`;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'np-fab';
  fab.setAttribute('aria-controls', 'now-playing');
  fab.innerHTML = '<i class="fas fa-headphones" aria-hidden="true"></i><span class="music-bars" aria-hidden="true"><span></span><span></span><span></span></span>';

  const navBtn  = document.getElementById('music-toggle');
  const playBtn = card.querySelector('.np-play');
  const minBtn  = card.querySelector('.np-min');
  const seek    = card.querySelector('.np-seek');
  const timeEl  = card.querySelector('.np-time');

  /* ---------- volume fade ---------- */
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

  function play() {
    audio.volume = 0;
    return audio.play().then(() => fadeTo(VOLUME));
  }
  function pause() {
    fadeTo(0, () => audio.pause());
  }
  function toggle() {
    if (audio.paused) { store('local', MUSIC, 'on'); play().catch(() => {}); }
    else { store('local', MUSIC, 'off'); store('session', 'np-playing', '0'); pause(); }
  }

  /* ---------- paint ---------- */
  function paint() {
    const playing = !audio.paused;
    const label = t(playing ? 'Pause music' : 'Play music');
    playBtn.innerHTML = `<i class="fas fa-${playing ? 'pause' : 'play'}" aria-hidden="true"></i>`;
    playBtn.setAttribute('aria-label', label);
    fab.classList.toggle('is-playing', playing);
    card.classList.toggle('is-playing', playing);
    if (navBtn) {
      navBtn.classList.toggle('is-playing', playing);
      navBtn.setAttribute('aria-pressed', String(playing));
      navBtn.setAttribute('aria-label', label);
    }
    minBtn.setAttribute('aria-label', t('Minimize music player'));
    fab.setAttribute('aria-label', t('Show music player'));
    seek.setAttribute('aria-label', t('Song position'));
    card.setAttribute('aria-label', t('Music player'));
  }

  function paintTime() {
    const d = audio.duration, c = audio.currentTime;
    if (!seeking && isFinite(d) && d > 0) seek.value = Math.round((c / d) * 1000);
    timeEl.textContent = fmt(c);
    seek.setAttribute('aria-valuetext', `${fmt(c)} / ${fmt(d)}`);
  }

  /* ---------- open / minimise ---------- */
  let open = false;
  function setOpen(next, { save = true, focus = false } = {}) {
    open = next;
    card.classList.toggle('is-open', open);
    fab.classList.toggle('is-open', open);
    card.inert = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (save) store('local', 'np', open ? 'open' : 'closed');
    if (focus) (open ? minBtn : fab).focus({ preventScroll: true });
  }

  /* ---------- seeking ---------- */
  let seeking = false;
  seek.addEventListener('input', () => {
    seeking = true;
    if (isFinite(audio.duration)) timeEl.textContent = fmt((seek.value / 1000) * audio.duration);
  });
  seek.addEventListener('change', () => {
    seeking = false;
    if (audio.readyState === 0) audio.load();
    const apply = () => { audio.currentTime = (seek.value / 1000) * audio.duration; };
    if (isFinite(audio.duration)) apply();
    else audio.addEventListener('loadedmetadata', apply, { once: true });
  });

  /* ---------- keep the place across pages ---------- */
  let lastSave = 0;
  function savePlace(force) {
    const now = Date.now();
    if (!force && now - lastSave < 1000) return;
    lastSave = now;
    store('session', 'np-time', String(audio.currentTime || 0));
    store('session', 'np-playing', audio.paused ? '0' : '1');
  }
  audio.addEventListener('timeupdate', () => { paintTime(); savePlace(false); });
  audio.addEventListener('play', () => { paint(); savePlace(true); });
  audio.addEventListener('pause', () => { paint(); });
  audio.addEventListener('loadedmetadata', paintTime);
  window.addEventListener('pagehide', () => savePlace(true));

  /* Start on the first real tap, click or key press (unless it was one of our buttons).
     Phones only allow sound after a finished tap (touchend / click), not on touchstart
     or a touch that turns into a scroll, so keep listening until play() succeeds. */
  function startOnFirstInteraction() {
    const events = ['click', 'touchend', 'pointerup', 'keydown'];
    const stop = () => events.forEach(ev => window.removeEventListener(ev, go, true));
    const go = e => {
      if (card.contains(e.target) || fab.contains(e.target) || navBtn?.contains(e.target)) { stop(); return; }
      if (!audio.paused || store('local', MUSIC) === 'off') { stop(); return; }
      play().then(stop).catch(() => { /* not a real tap yet (e.g. a scroll): try the next one */ });
    };
    events.forEach(ev => window.addEventListener(ev, go, { capture: true, passive: true }));
  }

  /* ---------- wire up ---------- */
  playBtn.addEventListener('click', toggle);
  navBtn?.addEventListener('click', toggle);
  minBtn.addEventListener('click', () => setOpen(false, { focus: true }));
  fab.addEventListener('click', () => setOpen(true, { focus: true }));
  document.addEventListener('langchange', paint);

  // Only show anything once we know the song file is there.
  fetch(SRC, { method: 'HEAD' })
    .then(res => {
      if (!res.ok) return;
      document.body.append(card, fab);
      if (navBtn) navBtn.hidden = false;
      paint();
      window.dispatchEvent(new Event('resize'));          // let the navbar pill re-measure

      const savedOpen = store('local', 'np');
      setOpen(savedOpen ? savedOpen === 'open' : window.matchMedia('(min-width: 769px)').matches, { save: false });

      /* It covers page text, so unless the visitor chose to keep it open it
         tucks itself away once they scroll past the hero. */
      if (!savedOpen && open) {
        const tuck = () => {
          if (window.scrollY < window.innerHeight * 0.6 || card.matches(':hover, :focus-within')) return;
          window.removeEventListener('scroll', tuck);
          if (open && !store('local', 'np')) setOpen(false, { save: false });
        };
        window.addEventListener('scroll', tuck, { passive: true });
      }

      // Continue from where the previous page left off
      const at = parseFloat(store('session', 'np-time'));
      if (at > 0) {
        audio.preload = 'metadata';
        audio.addEventListener('loadedmetadata', () => {
          audio.currentTime = Math.min(at, audio.duration - 0.5);
          paintTime();
        }, { once: true });
        audio.load();
      }

      if (store('local', MUSIC) === 'off') return;
      if (store('session', 'np-playing') === '0' && at > 0) return;   // paused on the last page
      play().catch(startOnFirstInteraction);              // autoplay refused: wait for a gesture
    })
    .catch(() => { /* offline or file missing: stay silent */ });
})();
