/* =============================================================
   RIN NAIRITH — Portfolio Script
   Clean ES6, modular, no dead code
   ============================================================= */

'use strict';

/* ── Config ── */
const CONFIG = {
  api: {
    endpoint: '/api/send-email',
  },
  contactEmail: 'nairithrin143@gmail.com',
  github: {
    username: 'RITH-1437',
    apiUrl: 'https://api.github.com/users/RITH-1437/repos',
    perPage: 100,
  },
  typingRoles: [
    'Software Developer',
    'Built my own PHP framework',
    'Backend that just works',
    'Vue.js frontend enjoyer',
    'Shipping to AWS, no cap',
    'API builder',
    'Open source era',
    'Debugging at 2am',
    'Java Spring Boot dev',
    'System design nerd',
  ],
};

/* ── EmailJS init removed — forms now POST to the /api/send-email serverless function ── */

/* ── Utility helpers ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeHttpUrl = url => {
  try {
    const u = new URL(String(url), location.origin);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
  } catch { return ''; }
};

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function throttle(fn, ms) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* =============================================================
   NAVBAR
   ============================================================= */
function initNavbar() {
  const navbar   = $('.navbar');
  const menu     = $('.nav-menu');
  const burger   = $('#hamburger');
  const navLinks = $$('.nav-link');

  /* Width of the collapsed glass pill: links + gap + actions + padding + border */
  const actions = $('.nav-actions');
  const sizePill = () => {
    if (!menu || !actions) return;
    const w = menu.scrollWidth + 24 + actions.offsetWidth + 32 + 12 + 2;
    navbar.style.setProperty('--nav-pill-w', `${Math.ceil(w)}px`);
  };
  sizePill();
  window.addEventListener('resize', throttle(sizePill, 150));
  document.fonts?.ready.then(sizePill);
  document.addEventListener('langchange', () => requestAnimationFrame(sizePill));

  /* Scroll: add .scrolled class + active section highlight */
  const onScroll = throttle(() => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateScrollProgress();
    highlightNavLink();
  }, 80);
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile hamburger */
  burger?.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  /* Close mobile menu on link click */
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      burger?.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
    });
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
      menu.classList.remove('open');
      burger?.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
    }
  });

  /* Smooth scroll for anchor links */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.offsetTop - 65, behavior: 'smooth' });
    });
  });
}

function highlightNavLink() {
  const sections  = $$('section[id]');
  const navLinks  = $$('.nav-link');
  const scrollMid = window.scrollY + window.innerHeight / 2;

  let current = '';
  sections.forEach(sec => {
    if (sec.offsetTop <= scrollMid) current = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

/* =============================================================
   SCROLL PROGRESS BAR
   ============================================================= */
function updateScrollProgress() {
  const bar = $('#scroll-progress');
  if (!bar) return;
  const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
  bar.style.width = `${Math.min(pct, 100)}%`;
}

/* =============================================================
   THEME TOGGLE
   ============================================================= */
function initTheme() {
  const btn  = $('#theme-toggle');
  const body = document.body;
  let saved = 'dark';
  try { saved = localStorage.getItem('theme') || 'dark'; } catch { /* storage blocked */ }

  const apply = theme => {
    body.dataset.theme = theme === 'light' ? 'light' : '';
    if (!body.dataset.theme) body.removeAttribute('data-theme');
    if (btn) btn.innerHTML = theme === 'light'
      ? '<i class="fas fa-sun" aria-hidden="true"></i>'
      : '<i class="fas fa-moon" aria-hidden="true"></i>';
  };

  apply(saved);

  btn?.addEventListener('click', () => {
    const next = body.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
    if (!document.startViewTransition || prefersReducedMotion) { apply(next); return; }

    /* The new theme spreads out in a circle from the button */
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => apply(next)).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => { /* skipped (e.g. double click): the theme is applied anyway */ });
  });
}


/* =============================================================
   TYPING ANIMATION
   ============================================================= */
function initTyping() {
  const el = $('.typing-text');
  const roles = () => window.I18N?.typingRoles() || CONFIG.typingRoles;
  const seg = window.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const chars = s => (seg ? [...seg.segment(s)].map(x => x.segment) : [...s]);

  if (!el || prefersReducedMotion) {
    if (el) {
      el.textContent = roles()[0];
      document.addEventListener('langchange', () => { el.textContent = roles()[0]; });
    }
    return;
  }

  let ri = 0, ci = 0, deleting = false;
  document.addEventListener('langchange', () => { ci = 0; deleting = false; });

  const tick = () => {
    const list = roles();
    ri %= list.length;
    const role = chars(list[ri]);
    if (deleting) {
      ci--;
      el.textContent = role.slice(0, ci).join('');
      if (ci <= 0) {
        ci = 0;
        deleting = false;
        ri = (ri + 1) % list.length;
        setTimeout(tick, 420);
        return;
      }
      setTimeout(tick, 40);
    } else {
      ci++;
      el.textContent = role.slice(0, ci).join('');
      if (ci >= role.length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 90);
    }
  };
  setTimeout(tick, 500);
}

/* =============================================================
   SCROLL-REVEAL ANIMATIONS (staggered)
   ============================================================= */
function initScrollAnimations() {
  if (prefersReducedMotion) {
    $$('[data-animate]').forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      /* stagger siblings inside same parent */
      const delay = entry.target.dataset.stagger || 0;
      setTimeout(() => {
        entry.target.classList.add('is-visible');
      }, delay);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  /* Add stagger delays to card groups */
  const staggerGroups = [
    '.skills-grid .skill-group',
    '.about-highlights .highlight-item',
    '.timeline-item',
    '.certificate-card',
    '.services-grid .service-card',
  ];
  staggerGroups.forEach(sel => {
    $$(sel).forEach((el, i) => {
      el.dataset.animate = el.dataset.animate || 'fade-up';
      el.dataset.stagger = i * 80;
    });
  });

  $$('[data-animate]').forEach(el => observer.observe(el));
}

/* =============================================================
   GITHUB INTEGRATION
   -------------------------------------------------------------
   projects.js   window.PROJECT_CATALOG — hand-written card details
   repos-data.js window.REPO_SNAPSHOT   — repo list from `npm run sync`
   Cards render from the snapshot at once; the GitHub API then adds
   anything pushed since.
   ============================================================= */
const CATALOG  = window.PROJECT_CATALOG || { types: [], featured: [], hidden: [], repos: {} };
const SNAPSHOT = window.REPO_SNAPSHOT || { syncedAt: '', memberSince: '', dead: [], repos: [] };

const repoKey      = repo => repo.name.toLowerCase();
const repoDetails  = repo => CATALOG.repos[repoKey(repo)] || {};
const repoTitle    = repo => repoDetails(repo).title || repo.name.replace(/[-_]+/g, ' ');
const isShownRepo  = repo => !CATALOG.hidden.includes(repoKey(repo));
const byLatestPush = (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at);

/* Live URL of a repo, or '' if it has none or the last sync found it down */
function repoLiveUrl(repo) {
  const url = (repoDetails(repo).live ?? repo.homepage ?? '').trim();
  return url && !SNAPSHOT.dead.includes(url) ? safeHttpUrl(url) : '';
}

/* The API list is cached for an hour: GitHub allows only 60 unauthenticated
   requests per hour per visitor, and reloads add up. */
const GH_CACHE_KEY = 'gh-repos-v2';
const GH_CACHE_MS = 60 * 60 * 1000;

/* Newest list we already have: this visitor's cache or the synced snapshot */
function storedRepos() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(GH_CACHE_KEY)); } catch { /* storage blocked */ }
  const snapshotAt = Date.parse(SNAPSHOT.syncedAt) || 0;
  return Array.isArray(cached?.repos) && cached.at > snapshotAt
    ? cached
    : { at: snapshotAt, repos: SNAPSHOT.repos };
}

async function fetchGitHubRepos() {
  try {
    const response = await fetch(`${CONFIG.github.apiUrl}?per_page=${CONFIG.github.perPage}&sort=pushed`);
    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
    const list = (await response.json())
      .filter(repo => !repo.private && !repo.fork)
      .map(({ name, html_url, description, homepage, language, stargazers_count, topics, pushed_at }) =>
        ({ name, html_url, description, homepage, language, stargazers_count, topics, pushed_at }));
    try { localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ at: Date.now(), repos: list })); } catch { /* full or blocked */ }
    return list;
  } catch (error) {
    console.warn('GitHub refresh skipped:', error.message);
    return null;
  }
}

/* GitHub stats strip: repo/star/language counts + language bar */
const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', PHP: '#7a86c8', Vue: '#41b883',
  Java: '#d08b3a', Python: '#4b8bbe', CSS: '#8a5cc2', HTML: '#e34c26',
  'C#': '#3aa53a', Dart: '#00B4AB', Shell: '#89e051', Blade: '#f7523f', MQL5: '#4a76b8',
};

function renderGitHubStats(repos) {
  const box = $('#gh-stats');
  if (!box || !repos.length) return;

  const counts = {};
  repos.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
  const langs = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const since = Date.parse(SNAPSHOT.memberSince);
  const values = {
    repos: repos.length,
    stars: repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0),
    languages: langs.length,
    years: since ? Math.max(1, Math.floor((Date.now() - since) / (365.25 * 864e5))) : 1,
  };

  /* Language bar: top 6, the rest grouped as "Other" */
  const total = langs.reduce((s, [, n]) => s + n, 0);
  const top = langs.slice(0, 6);
  const other = total - top.reduce((s, [, n]) => s + n, 0);
  if (other > 0) top.push(['Other', other]);
  const bar = $('.gh-langs-bar', box);
  const legend = $('.gh-langs-legend', box);
  bar.innerHTML = '';
  legend.innerHTML = '';
  top.forEach(([name, n], i) => {
    const pct = (n / total) * 100;
    const color = LANG_COLORS[name] || 'var(--clr-text-3)';
    const seg = document.createElement('span');
    seg.style.cssText = `--w:${pct.toFixed(2)}%;--c:${color};--d:${i * 80}ms`;
    bar.appendChild(seg);
    const li = document.createElement('li');
    li.innerHTML = `<i style="background:${color}"></i><span>${escapeHtml(name)}</span> <em>${Math.round(pct)}%</em>`;
    legend.appendChild(li);
  });

  renderLatestPush(repos);
  box.hidden = false;

  const paint = progress => $$('[data-gh]', box).forEach(el => {
    const suffix = el.dataset.gh === 'years' ? '+' : '';
    el.textContent = Math.round((values[el.dataset.gh] || 0) * progress) + suffix;
  });

  /* Already counted up (this is a refresh), or no motion wanted: just show the numbers */
  if (box.classList.contains('is-in') || prefersReducedMotion) {
    box.classList.add('is-in');
    paint(1);
    return;
  }

  /* Count up + grow the bar once the strip scrolls into view */
  renderGitHubStats.observer?.disconnect();
  const obs = renderGitHubStats.observer = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    obs.disconnect();
    box.classList.add('is-in');
    const t0 = performance.now();
    const tick = now => {
      const t = Math.min(1, Math.max(0, now - t0) / 1100);
      paint(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.3 });
  obs.observe(box);
}

/* "Latest push: Bloom Brigade, yesterday" */
function renderLatestPush(repos) {
  const line = $('#gh-latest');
  const repo = repos.filter(isShownRepo).sort(byLatestPush)[0];
  if (!line || !repo) return;
  const days = Math.min(0, Math.round((Date.parse(repo.pushed_at) - Date.now()) / 864e5));
  const link = $('a', line);
  const time = $('time', line);
  const paintTime = () => {
    const rtf = new Intl.RelativeTimeFormat(window.I18N?.lang || 'en', { numeric: 'auto' });
    time.textContent = days > -45 ? rtf.format(days, 'day') : rtf.format(Math.round(days / 30), 'month');
  };
  link.textContent = repoTitle(repo).split(' – ')[0];
  link.href = safeHttpUrl(repo.html_url);
  time.dateTime = repo.pushed_at;
  paintTime();
  line.hidden = false;
  if (!line.dataset.bound) document.addEventListener('langchange', () => renderLatestPush(storedRepos().repos));
  line.dataset.bound = '1';
}

/* Strip under the hero: the most recently pushed projects, scrolling past */
function renderShipStrip(repos) {
  const strip = $('#ship-strip');
  if (!strip) return;
  const items = repos.filter(isShownRepo).sort(byLatestPush).slice(0, 14).map(repo => {
    const url = repoLiveUrl(repo) || safeHttpUrl(repo.html_url);
    return `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repoTitle(repo).split(' – ')[0])}</a></li>`;
  }).join('');
  /* The second copy only fills the gap while the first scrolls out */
  strip.innerHTML = `
    <div class="ship-track">
      <ul data-no-i18n>${items}</ul>
      <ul data-no-i18n aria-hidden="true" inert>${items}</ul>
    </div>`;
  strip.hidden = !items;
}

/* Cover drawn in CSS for repos without a screenshot */
function projectCover(repo) {
  const { icon = 'fa-code-branch' } = repoDetails(repo);
  const color = LANG_COLORS[repo.language] || 'var(--clr-accent)';
  return `
    <div class="project-cover" style="--c:${color}" aria-hidden="true">
      <i class="fas ${escapeHtml(icon)}"></i>
      <span class="project-cover-path" data-no-i18n>${CONFIG.github.username}/<b>${escapeHtml(repo.name)}</b></span>
      ${repo.language ? `<span class="project-cover-lang" data-no-i18n>${escapeHtml(repo.language)}</span>` : ''}
    </div>`;
}

const LIVE_BADGE = '<span class="project-live"><i aria-hidden="true"></i><span>Live</span></span>';

function createProjectCard(repo) {
  const details  = repoDetails(repo);
  const title    = repoTitle(repo);
  const live     = repoLiveUrl(repo);
  const repoUrl  = safeHttpUrl(repo.html_url) || '#';
  const stars    = Number(repo.stargazers_count) || 0;
  const tech     = details.tech || (repo.topics?.length ? repo.topics.slice(0, 5) : [repo.language || 'Code']);
  const pushed   = new Date(repo.pushed_at).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit' });
  const safe     = escapeHtml(title);

  const card = document.createElement('article');
  card.className = 'project-card github-project';
  card.dataset.repo = repoKey(repo);
  card.innerHTML = `
    <div class="project-img">
      ${details.image
        ? `<img src="${escapeHtml(details.image)}" alt="${safe} – screenshot" loading="lazy" decoding="async" width="960" height="576" />`
        : projectCover(repo)}
      ${live ? LIVE_BADGE : ''}
      <a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="project-gh-btn" aria-label="View ${safe} on GitHub">
        <i class="fab fa-github" aria-hidden="true"></i>
      </a>
    </div>
    <div class="project-body">
      <div class="project-top">
        <div>
          <span class="project-date"><span>Updated</span> ${escapeHtml(pushed)}</span>
          <h3>${safe}</h3>
        </div>
        ${stars ? `<span class="project-status project-status--live" aria-label="${stars} GitHub stars">★ ${stars}</span>` : ''}
      </div>
      <p>${escapeHtml(details.description || repo.description || 'No description available.')}</p>
      <div class="project-tech">${tech.map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
    </div>
    <div class="project-footer">
      ${live ? `
      <a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer" class="project-link project-link--live">
        <i class="fas fa-external-link-alt" aria-hidden="true"></i> Live Site
      </a>` : ''}
      ${details.caseStudy ? `
      <a href="${escapeHtml(details.caseStudy)}" class="project-link project-link--case">
        <i class="fas fa-book-open" aria-hidden="true"></i> Case Study
      </a>` : ''}
      ${!live || !details.caseStudy ? `
      <a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="project-link project-link--src">
        <i class="fab fa-github" aria-hidden="true"></i> Source Code
      </a>` : ''}
    </div>`;
  return card;
}

/* Put every project in the grid: the cards written in index.html plus one per
   other repo; featured first, then by latest push. */
function showRepos(repos) {
  const grid = $('.projects-grid');
  if (!grid) return;
  $$('.github-project', grid).forEach(el => el.remove());

  const shown = repos.filter(isShownRepo).sort(byLatestPush);
  const cards = new Map($$('.project-card', grid).map(card => [card.dataset.repo, card]));
  shown.forEach(repo => {
    const card = cards.get(repoKey(repo));
    if (!card) { cards.set(repoKey(repo), createProjectCard(repo)); return; }
    const live = repoLiveUrl(repo);
    if (live && !$('.project-live', card)) $('.project-img', card).insertAdjacentHTML('beforeend', LIVE_BADGE);
    if (!live) { $('.project-live', card)?.remove(); $('.project-link--live', card)?.remove(); }
  });

  const rank = key => {
    const f = CATALOG.featured.indexOf(key);
    if (f !== -1) return f;
    const i = shown.findIndex(repo => repoKey(repo) === key);
    return CATALOG.featured.length + (i === -1 ? shown.length : i);
  };
  [...cards.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).forEach(([key, card]) => {
    card.dataset.type = CATALOG.repos[key]?.type || 'web';
    grid.appendChild(card);
  });

  renderGitHubStats(repos);
  renderShipStrip(repos);
  initProjectsPagination();
}

async function loadGitHubProjects() {
  const stored = storedRepos();
  if (stored.repos.length) showRepos(stored.repos);
  else initProjectsPagination();                 // no snapshot: at least page the written cards
  if (Date.now() - stored.at < GH_CACHE_MS) return;

  const live = await fetchGitHubRepos();
  if (live && JSON.stringify(live) !== JSON.stringify(stored.repos)) showRepos(live);
}

/* =============================================================
   PROJECT FILTERS + PAGINATION
   ============================================================= */
/* State lives outside the function so it can be called again (after a GitHub
   refresh) without resetting the view or re-binding buttons. The page and
   filter are kept in the URL (?page=N&type=game) so they survive a reload. */
const PER_PAGE = 6;
const projectsPager = { filter: 'all', current: 1, wanted: 1, bound: false };

function readProjectsUrl() {
  const params = new URLSearchParams(location.search);
  const n = parseInt(params.get('page'), 10);
  const type = params.get('type');
  return {
    page: Number.isInteger(n) && n > 0 ? n : 1,
    type: type === 'live' || CATALOG.types.some(([id]) => id === type) ? type : 'all',
  };
}

function writeProjectsUrl({ current, filter }) {
  const url = new URL(location.href);
  if (current > 1) url.searchParams.set('page', String(current));
  else url.searchParams.delete('page');
  if (filter !== 'all') url.searchParams.set('type', filter);
  else url.searchParams.delete('type');
  history.replaceState(history.state, '', url);
}

const matchesFilter = (card, filter) =>
  filter === 'all' || (filter === 'live' ? !!$('.project-live', card) : card.dataset.type === filter);

function initProjectsPagination() {
  const grid = $('.projects-grid');
  const pagination = $('#projects-pagination');
  if (!grid || !pagination) return;

  const pagesWrap = $('#pagination-pages');
  const prevBtn   = $('#pagination-prev');
  const nextBtn   = $('#pagination-next');
  const filters   = $('#project-filters');
  const state     = projectsPager;

  if (!state.bound) {
    const fromUrl = readProjectsUrl();
    state.wanted = fromUrl.page;
    state.filter = fromUrl.type;
  }

  const allCards = () => $$('.project-card', grid);
  const view = () => allCards().filter(card => matchesFilter(card, state.filter));
  /* The unfiltered first page opens with one extra-wide spotlight card */
  const firstPageSize = () => PER_PAGE + (state.filter === 'all' ? 1 : 0);
  const pageCount = () => 1 + Math.max(0, Math.ceil((view().length - firstPageSize()) / PER_PAGE));

  function goTo(page) {
    state.current = state.wanted = page;
    writeProjectsUrl(state);
    render();
    animatePageIn();
    scrollGridIntoView();
  }

  function setFilter(filter) {
    state.filter = filter;
    state.current = state.wanted = 1;
    writeProjectsUrl(state);
    render();
    animatePageIn();
  }

  function animatePageIn() {
    if (prefersReducedMotion) return;
    allCards().filter(c => !c.classList.contains('hidden')).forEach((card, i) => {
      card.classList.remove('page-enter');
      void card.offsetWidth; // restart the animation
      card.style.animationDelay = `${i * 60}ms`;
      card.classList.add('page-enter');
      card.addEventListener('animationend', () => card.classList.remove('page-enter'), { once: true });
    });
  }

  function renderFilters() {
    if (!filters) return;
    const cards = allCards();
    const options = [['all', 'All'], ['live', 'Live now'], ...CATALOG.types]
      .map(([id, label]) => ({ id, label, count: cards.filter(c => matchesFilter(c, id)).length }))
      .filter(o => o.count);
    /* Same chips as before: update them in place so keyboard focus is kept */
    if ($$('button', filters).map(b => b.dataset.filter).join() !== options.map(o => o.id).join()) {
      filters.innerHTML = options.map(o =>
        `<button type="button" class="filter-chip" data-filter="${o.id}"><span>${escapeHtml(o.label)}</span> <em></em></button>`).join('');
    }
    options.forEach(o => {
      const btn = $(`[data-filter="${o.id}"]`, filters);
      btn.setAttribute('aria-pressed', String(o.id === state.filter));
      $('em', btn).textContent = o.count;
    });
  }

  function render() {
    const cards = view();
    const pages = pageCount();
    const first = firstPageSize();
    // Use the page asked for (URL or last click) once enough cards exist
    const current = state.current = Math.min(state.wanted, pages);
    const from = current === 1 ? 0 : first + (current - 2) * PER_PAGE;
    const visible = new Set(cards.slice(from, current === 1 ? first : from + PER_PAGE));

    allCards().forEach(card => {
      card.classList.toggle('hidden', !visible.has(card));
      card.classList.toggle('is-spotlight', state.filter === 'all' && card === cards[0]);
      if (visible.has(card)) card.classList.add('is-visible');
    });
    renderFilters();
    pagination.hidden = pages === 1;

    /* rebuild page number buttons (windowed: 1 … 3 4 5 … 7) */
    pagesWrap.innerHTML = '';

    const EDGE_PAGES = 1; // always show this many pages at each end
    const SIBLINGS = 1;   // pages shown either side of the current page

    const items = [];
    for (let p = 1; p <= pages; p++) {
      const isEdge = p <= EDGE_PAGES || p > pages - EDGE_PAGES;
      const isNear = Math.abs(p - current) <= SIBLINGS;
      if (isEdge || isNear) items.push(p);
      else if (items[items.length - 1] !== '…') items.push('…');
    }

    items.forEach(item => {
      if (item === '…') {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'pagination-ellipsis';
        ellipsis.textContent = '…';
        ellipsis.setAttribute('aria-hidden', 'true');
        pagesWrap.appendChild(ellipsis);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pagination-page' + (item === current ? ' active' : '');
      btn.textContent = String(item);
      btn.setAttribute('aria-label', `Page ${item}`);
      btn.setAttribute('aria-current', item === current ? 'page' : 'false');
      btn.addEventListener('click', () => goTo(item));
      pagesWrap.appendChild(btn);
    });

    prevBtn.disabled = current === 1;
    nextBtn.disabled = current === pages;
  }

  /* After changing page, bring the top of the project grid into view */
  function scrollGridIntoView() {
    const top = (filters || grid).getBoundingClientRect().top + window.scrollY - 90;
    if (Math.abs(window.scrollY - top) > 4) window.scrollTo({ top, behavior: 'smooth' });
  }

  // Bind once; the handlers read the shared state, so re-init is safe
  if (!state.bound) {
    prevBtn.addEventListener('click', () => { if (state.current > 1) goTo(state.current - 1); });
    nextBtn.addEventListener('click', () => { if (state.current < pageCount()) goTo(state.current + 1); });
    filters?.addEventListener('click', e => {
      const btn = e.target.closest('[data-filter]');
      if (btn && btn.dataset.filter !== state.filter) setFilter(btn.dataset.filter);
    });
    state.bound = true;
  }

  render();
}

/* =============================================================
   BACK TO TOP
   ============================================================= */
function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, 100), { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* =============================================================
   FOOTER ENTRANCE + CURSOR
   ============================================================= */
function initFooter() {
  const footer = $('#site-footer');
  if (!footer) return;

  if (prefersReducedMotion) {
    footer.classList.add('footer--visible');
    return;
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      footer.classList.add('footer--visible');
      obs.disconnect();
    }
  }, { threshold: 0.1 });
  obs.observe(footer);

  /* Blinking cursor on copyright line */
  const copy = footer.querySelector('.footer-copy');
  if (copy) {
    const cur = document.createElement('span');
    cur.setAttribute('aria-hidden', 'true');
    cur.style.cssText = 'display:inline-block;width:2px;height:0.8em;background:currentColor;margin-left:4px;vertical-align:middle;animation:_fc 1.1s step-start infinite';
    copy.appendChild(cur);
    if (!document.getElementById('_fcs')) {
      const s = document.createElement('style');
      s.id = '_fcs';
      s.textContent = '@keyframes _fc{0%,100%{opacity:1}50%{opacity:0}}';
      document.head.appendChild(s);
    }
  }
}

/* =============================================================
   PARTICLES
   ============================================================= */
function initParticles() {
  if (typeof particlesJS === 'undefined' || prefersReducedMotion) return;
  particlesJS('particles-js', {
    particles: {
      number: { value: 35, density: { enable: true, value_area: 900 } },
      color: { value: '#b7ff3c' },
      shape: { type: 'circle' },
      opacity: { value: 0.15, random: false },
      size: { value: 2.5, random: true },
      line_linked: { enable: true, distance: 140, color: '#b7ff3c', opacity: 0.1, width: 1 },
      move: { enable: true, speed: 1.2, direction: 'none', out_mode: 'out' },
    },
    interactivity: {
      detect_on: 'canvas',
      events: { onhover: { enable: true, mode: 'repulse' }, onclick: { enable: false }, resize: true },
      modes: { repulse: { distance: 120, duration: 0.4 } },
    },
    retina_detect: true,
  });
}


/* =============================================================
   NOTIFICATIONS
   ============================================================= */
function showNotification(message, type = 'info') {
  $$('.notification').forEach(n => n.remove());

  const n = document.createElement('div');
  n.className = 'notification';
  n.setAttribute('role', 'alert');
  n.setAttribute('aria-live', 'polite');

  const iconMap = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
  const safeType = Object.prototype.hasOwnProperty.call(iconMap, type) ? type : 'info';
  n.innerHTML = `
    <i class="fas ${iconMap[safeType]} notification-icon ${safeType}" aria-hidden="true"></i>
    <span class="notification-text"></span>
    <button class="notification-close" aria-label="Close notification">
      <i class="fas fa-times" aria-hidden="true"></i>
    </button>`;
  n.querySelector('.notification-text').textContent = String(message ?? '');

  document.body.appendChild(n);
  requestAnimationFrame(() => n.classList.add('show'));

  const dismiss = () => {
    n.classList.remove('show');
    n.addEventListener('transitionend', () => n.remove(), { once: true });
  };

  n.querySelector('.notification-close').addEventListener('click', dismiss);
  const timer = setTimeout(dismiss, 5000);
  n.querySelector('.notification-close').addEventListener('click', () => clearTimeout(timer), { once: true });
}

/* =============================================================
   CONTACT FORM
   ============================================================= */
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;

    btn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> <span>Sending…</span>';
    btn.disabled = true;

    const payload = {
      name:   $('#name', form).value,
      email:  $('#email', form).value,
      subject: $('#subject', form).value,
      message: $('#message', form).value,
    };

    try {
      const response = await fetch(CONFIG.api.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || 'send_failed');
      }

      showNotification('Message sent! I\'ll get back to you soon.', 'success');
      form.reset();
    } catch (err) {
      const txt = String(err?.message || '').toLowerCase();
      const msg = txt.includes('not_configured') || txt.includes('not configured') || txt.includes('api key is not configured')
        ? `Email not configured yet. Contact me at ${CONFIG.contactEmail}`
        : `Couldn't send right now. Email me at ${CONFIG.contactEmail}`;
      showNotification(msg, 'error');
    } finally {
      btn.innerHTML = orig;
      btn.disabled = false;
    }
  });
}

/* =============================================================
   LOCATION MODAL
   ============================================================= */
function openLocationModal() {
  const modal = $('#locationModal');
  if (!modal) return;
  modal.style.display = 'flex';
  requestAnimationFrame(() => modal.classList.add('show'));
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close')?.focus();
}

function closeLocationModal() {
  const modal = $('#locationModal');
  if (!modal) return;
  modal.classList.remove('show');
  modal.addEventListener('transitionend', () => { modal.style.display = 'none'; }, { once: true });
  document.body.style.overflow = '';
}

/* close on backdrop click */
document.addEventListener('DOMContentLoaded', () => {
  $('#locationModal')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) closeLocationModal();
  });
});

/* close on Escape */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const modal = $('#locationModal');
    if (modal?.classList.contains('show')) closeLocationModal();
  }
});

/* Expose to inline onclick */
window.openLocationModal  = openLocationModal;
window.closeLocationModal = closeLocationModal;

/* =============================================================
   PAGE VISIBILITY — pause particles when hidden
   ============================================================= */
document.addEventListener('visibilitychange', () => {
  const canvas = $('#particles-js canvas');
  if (canvas) canvas.style.visibility = document.hidden ? 'hidden' : 'visible';
});

/* =============================================================
   WINDOW RESIZE — debounced particle refresh
   ============================================================= */
window.addEventListener('resize', debounce(() => {
  if (typeof pJSDom !== 'undefined' && pJSDom.length) {
    pJSDom[0].pJS.fn.particlesRefresh();
  }
}, 300));

/* =============================================================
   CUSTOM CURSOR
   ============================================================= */
function initCursor() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer || prefersReducedMotion) return;

  const dot  = $('.cursor-dot');
  const ring = $('.cursor-ring');
  const glow = $('.cursor-glow');
  const point = $('.cursor-point');
  if (!dot || !ring || !glow || !point) return;

  document.body.classList.add('custom-cursor');

  let mouseX = -100, mouseY = -100;
  let ringX = -100,  ringY = -100;
  let glowX = -100,  glowY = -100;
  let visible = false;
  let rafId = null;
  let hovering = false;

  function setDot(x, y) {
    dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }
  function setRing(x, y) {
    ring.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }
  function setGlow(x, y) {
    glow.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }
  function setPoint(x, y) {
    /* tip (top-left corner of the caret) sits exactly on the cursor */
    point.style.transform = `translate(${x - 24}px, ${y}px)`;
  }

  function loop() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    setRing(ringX, ringY);
    setGlow(glowX, glowY);
    rafId = requestAnimationFrame(loop);
  }

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    setDot(mouseX, mouseY);
    setPoint(mouseX, mouseY);

    if (!visible) {
      visible = true;
      document.body.classList.add('visible');
      ringX = mouseX;
      ringY = mouseY;
      glowX = mouseX;
      glowY = mouseY;
      setRing(ringX, ringY);
      setGlow(glowX, glowY);
      loop();
    }

    const target = e.target.closest('a, button, .btn, .project-link, .project-gh-btn, .chip, .highlight-item, .service-card, .skill-group, .badge-card, input, textarea, [role="button"]');
    const nowHovering = !!target;
    if (nowHovering !== hovering) {
      hovering = nowHovering;
      document.body.classList.toggle('cursor-hovering', hovering);
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    visible = false;
    document.body.classList.remove('visible');
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  });
}

/* =============================================================
   MOTION — word reveals, count-up, tilt, spotlight, magnetic buttons
   ============================================================= */
/* Split a section title's text into word spans so they can rise in one by one.
   Safe to call again after the title's text changes (e.g. language switch). */
function splitTitleWords(title) {
  title.dataset.split = '1';
  let i = title.querySelectorAll('.word-inner').length;
  [...title.childNodes].forEach(node => {
    if (node.nodeType !== Node.TEXT_NODE) return;
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
      const word = document.createElement('span');
      word.className = 'word';
      const inner = document.createElement('span');
      inner.className = 'word-inner';
      inner.style.setProperty('--i', i++);
      inner.textContent = part;
      word.appendChild(inner);
      frag.appendChild(word);
    });
    node.replaceWith(frag);
  });
}

function initMotion() {
  $$('.section-title').forEach(title => {
    if (!title.dataset.split) splitTitleWords(title);
  });

  /* Index skill chips for the staggered pop-in */
  $$('.skills-grid .chip').forEach((chip, i) => chip.style.setProperty('--i', i));

  if (prefersReducedMotion) return;

  /* Count up numeric stats (e.g. "15+") when they scroll into view */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      countObs.unobserve(entry.target);
      const el = entry.target;
      const m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return;
      const target = parseInt(m[1], 10);
      const suffix = m[2];
      const start = performance.now();
      const dur = 1200;
      const tick = now => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('.stat-num').forEach(el => { if (/^\d/.test(el.textContent.trim())) countObs.observe(el); });

  /* Pointer effects only on devices with a real hover pointer */
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const CARD_SEL = '.project-card, .service-card, .certificate-card, .timeline-card, .about-card';
  const TILT_SEL = '.project-card:not(.is-spotlight), .service-card';
  const MAX_TILT = 6; // degrees

  /* Spotlight + 3D tilt (delegated, so GitHub cards added later work too) */
  document.addEventListener('pointermove', e => {
    const card = e.target.closest?.(CARD_SEL);
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    if (card.matches(TILT_SEL)) {
      const rx = ((y / r.height) - 0.5) * -MAX_TILT;
      const ry = ((x / r.width) - 0.5) * MAX_TILT;
      card.classList.add('is-tilting');
      card.style.transform =
        `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    }
  }, { passive: true });

  document.addEventListener('pointerout', e => {
    const card = e.target.closest?.(TILT_SEL);
    if (!card || card.contains(e.relatedTarget)) return;
    card.classList.remove('is-tilting');
    card.style.transform = '';
  }, { passive: true });

  /* Magnetic buttons: drift slightly toward the cursor */
  $$('.btn, .theme-toggle').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
      btn.classList.add('is-magnet');
      btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.classList.remove('is-magnet');
      btn.style.translate = '';
    });
  });
}

/* =============================================================
   COMMAND PALETTE — Ctrl/Cmd + K
   ============================================================= */
function initCommandPalette() {
  const root    = $('#cmdk');
  const input   = $('#cmdk-input');
  const list    = $('#cmdk-list');
  const trigger = $('#cmdk-trigger');
  if (!root || !input || !list) return;

  let items = [];
  let shown = [];
  let active = 0;
  let lastFocus = null;

  const openUrl = url => window.open(url, '_blank', 'noopener');
  const goSection = id => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  };

  function buildItems() {
    const sections = $$('.nav-menu .nav-link').map(a => ({
      group: 'Sections',
      icon: 'fa-hashtag',
      label: a.textContent.trim(),
      run: () => goSection(a.getAttribute('href').slice(1)),
    }));

    const projects = $$('.projects-grid .project-card').map(card => {
      const title = $('h3', card)?.textContent.trim() || 'Project';
      const caseLink = $('.project-link--case', card);
      const live = $('.project-link--live', card);
      const gh = $('.project-gh-btn', card);
      const href = caseLink?.getAttribute('href') || live?.href || gh?.href;
      const internal = !!caseLink;
      return href && {
        group: 'Projects',
        icon: internal ? 'fa-book-open' : 'fa-folder-open',
        label: title,
        hint: internal ? 'Case study' : (live ? 'Live site' : 'GitHub'),
        run: () => internal ? (location.href = href) : openUrl(href),
      };
    }).filter(Boolean);

    const actions = [
      { icon: 'fa-language', label: window.I18N?.lang === 'km' ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ (Switch to Khmer)', run: () => $('#lang-toggle')?.click() },
      { icon: 'fa-circle-half-stroke', label: 'Toggle light / dark theme', run: () => $('#theme-toggle')?.click() },
      { icon: 'fa-copy', label: 'Copy email address', hint: CONFIG.contactEmail, run: copyEmail },
      { icon: 'fa-file-arrow-down', label: 'Download CV (PDF)', run: () => openUrl('rin_nairith_cv.pdf') },
      { icon: 'fa-envelope', label: 'Send me a message', run: () => goSection('contact') },
    ].map(a => ({ group: 'Actions', ...a }));

    const links = [
      { icon: 'fab fa-github', label: 'GitHub', hint: '@RITH-1437', url: 'https://github.com/RITH-1437' },
      { icon: 'fab fa-linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/nairith-rin-4889933b3/' },
      { icon: 'fab fa-telegram', label: 'Telegram', url: 'https://t.me/rith1506' },
      { icon: 'fas fa-briefcase', label: 'Services website', url: 'https://2brothers-services.vercel.app/' },
    ].map(l => ({ group: 'Links', ...l, run: () => openUrl(l.url) }));

    return [...sections, ...projects, ...actions, ...links];
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONFIG.contactEmail);
      flash('Email copied to clipboard');
    } catch {
      location.href = `mailto:${CONFIG.contactEmail}`;
    }
  }

  function flash(text) {
    const toast = document.createElement('div');
    toast.className = 'cmdk-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = text;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('out'), 1600);
    setTimeout(() => toast.remove(), 2000);
  }

  /* Rank: label prefix > word start > substring > hint/group substring >
     loose in-order letters (label only, 3+ characters) */
  function score(it, q) {
    if (!q) return 1;
    const label = it.label.toLowerCase();
    if (label.startsWith(q)) return 5;
    if (label.split(/[\s–—\-/]+/).some(w => w.startsWith(q))) return 4;
    if (label.includes(q)) return 3;
    if (`${it.hint || ''} ${it.group}`.toLowerCase().includes(q)) return 2;
    if (q.length >= 3) {
      let i = 0;
      for (const ch of label) if (ch === q[i]) i++;
      if (i === q.length) return 1;
    }
    return 0;
  }

  function render() {
    const q = input.value.trim().toLowerCase();
    shown = items
      .map(it => ({ it, s: score(it, q) }))
      .filter(x => x.s > 0)
      .sort((a, b) => (q ? b.s - a.s : 0))
      .map(x => x.it);
    if (q) { // keep groups together after ranking
      const order = [...new Set(shown.map(i => i.group))];
      shown.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    }
    active = Math.min(active, Math.max(0, shown.length - 1));

    list.innerHTML = '';
    if (!shown.length) {
      list.innerHTML = '<li class="cmdk-empty">No results</li>';
      input.removeAttribute('aria-activedescendant');
      return;
    }
    let group = '';
    shown.forEach((it, i) => {
      if (it.group !== group) {
        group = it.group;
        const h = document.createElement('li');
        h.className = 'cmdk-group';
        h.setAttribute('role', 'presentation');
        h.textContent = group;
        list.appendChild(h);
      }
      const li = document.createElement('li');
      li.className = 'cmdk-item' + (i === active ? ' is-active' : '');
      li.id = `cmdk-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === active));
      const iconCls = it.icon.includes(' ') ? it.icon : `fas ${it.icon}`;
      li.innerHTML = `<i class="${iconCls}" aria-hidden="true"></i><span></span>${it.hint ? '<small></small>' : ''}`;
      li.querySelector('span').textContent = it.label;
      if (it.hint) li.querySelector('small').textContent = it.hint;
      li.addEventListener('mousemove', () => { if (active !== i) { active = i; paintActive(); } });
      li.addEventListener('click', () => choose(i));
      list.appendChild(li);
    });
    paintActive();
  }

  function paintActive() {
    $$('.cmdk-item', list).forEach((li, i) => {
      li.classList.toggle('is-active', i === active);
      li.setAttribute('aria-selected', String(i === active));
    });
    const el = $(`#cmdk-opt-${active}`, list);
    if (el) {
      input.setAttribute('aria-activedescendant', el.id);
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  function choose(i) {
    const it = shown[i];
    if (!it) return;
    close();
    it.run();
  }

  function open() {
    if (!root.hidden) return;
    lastFocus = document.activeElement;
    items = buildItems();
    input.value = '';
    active = 0;
    root.hidden = false;
    document.body.classList.add('cmdk-open');
    render();
    requestAnimationFrame(() => { root.classList.add('is-open'); input.focus(); });
  }

  function close() {
    if (root.hidden) return;
    root.classList.remove('is-open');
    document.body.classList.remove('cmdk-open');
    setTimeout(() => { root.hidden = true; }, prefersReducedMotion ? 0 : 160);
    lastFocus?.focus?.();
  }

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      root.hidden ? open() : close();
      return;
    }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if (e.key === '/' && root.hidden && !typing) { e.preventDefault(); open(); }
  });

  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); paintActive(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); paintActive(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); } // keep focus inside the dialog
  });
  $$('[data-cmdk-close]', root).forEach(el => el.addEventListener('click', close));
  trigger?.addEventListener('click', open);

  /* Show ⌘K instead of Ctrl K on Apple devices */
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    const kbd = $('kbd', trigger);
    if (kbd) kbd.textContent = '⌘K';
    trigger?.setAttribute('aria-label', 'Open command palette (⌘K)');
  }
}

/* =============================================================
   BOOT — initialise everything after DOM ready
   ============================================================= */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  window.I18N?.init();
  initNavbar();
  initTyping();
  initMotion();
  initScrollAnimations();
  loadGitHubProjects();
  initBackToTop();
  initFooter();
  initCursor();
  initParticles();
  initContactForm();
  initCommandPalette();
});
