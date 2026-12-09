# RIN Nairith — Portfolio

Personal portfolio website for **RIN Nairith**, a Software Developer based in Phnom Penh, Cambodia.

- **Live (main site):** https://rin-nairith.vercel.app
- **Old mirror (GitHub Pages):** https://rith-1437.github.io/protfolio_professional_done/ (not the main address for Google)

## Features

- **Bilingual (English / Khmer):** Full UI translation toggle (`EN` / `ខ្មែរ`) powered by `i18n.js`, plus localized English and Khmer case-study pages under `projects/`.
- **Command Palette (`Ctrl K` / `Cmd K`):** Keyboard-driven quick navigation to sections, projects, and actions.
- **Dark & Light Themes:** Persisted theme switcher with accessible focus states and skip-to-content navigation.
- **Live GitHub Integration:** Fetches and caches public repositories from the GitHub API (`RITH-1437`) with pagination.
- **Project Case Studies:** Dedicated case-study pages for **GoKH**, **High School Math**, and **ZeroPing** (`projects/*.html` and `projects/*.km.html`).
- **Serverless Contact Form:** Contact form submits via `POST /api/send-email` (`api/send-email.js`), sending email server-side through Resend without exposing API keys in the browser.
- **SEO & Metadata:** Open Graph, Twitter Card tags, `hreflang` alternates (`en`, `km`, `x-default`), JSON-LD structured data, `robots.txt`, and `sitemap.xml`.

## Tech Stack

- **Frontend:** Vanilla HTML5, CSS3 (Grid, Flexbox, Custom Properties), ES6 JavaScript
- **Icons & Fonts:** Font Awesome 6, Inter, JetBrains Mono, Noto Sans Khmer, particles.js
- **Backend / Serverless:** Vercel serverless function (`api/send-email.js`) + Resend API
- **Build Tooling:** Zero-dependency Node.js minifier and asset copier (`build.js`)

## Project Structure

```text
├── index.html                  # Main portfolio page (sections, structured data, modal, cmdk)
├── styles.css                  # Design tokens, dark/light themes, responsive layout
├── script.js                   # Navbar, typing effect, GitHub repo loader, cmdk, contact form
├── i18n.js                     # English / Khmer translations and language switcher
├── build.js                    # Minifies CSS/JS and copies static assets to dist/
├── api/
│   └── send-email.js           # Vercel serverless handler for Resend email delivery
├── projects/
│   ├── case-study.css          # Case-study layout styles
│   ├── case-study.js           # Case-study theme, language, and scroll reveal behavior
│   ├── gokh.html / .km.html
│   ├── high-school-math.html / .km.html
│   └── zeroping.html / .km.html
├── assets/favicon/             # Favicons and web manifest
├── images/                     # Profile, certificate, and project screenshots
├── docs/
│   ├── README.md               # Extended project notes
│   └── DEPLOYMENT.md           # Vercel + Resend deployment guide
├── .env.example                # Environment variable template
├── robots.txt                  # Search engine crawl directives
└── sitemap.xml                 # Multilingual sitemap
```

## Local Development & Build

```bash
# Install dev dependencies (optional; only dotenv is listed in package.json)
npm install

# Serve locally on port 3000
npm run dev

# Build minified static output into dist/
npm run build
```

## Environment Variables

See `.env.example` and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for deployment setup on Vercel:

- `RESEND_API_KEY` — Required server-side API key for `/api/send-email`
- `CONTACT_TO_EMAIL` — Optional recipient override (defaults to `nairithrin143@gmail.com`)
- `CONTACT_FROM_EMAIL` — Optional sender override (defaults to `onboarding@resend.dev`)

## License

MIT — © 2026 RIN Nairith
