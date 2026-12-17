<div align="center">
  <img src="public/logo.svg" alt="Kuroto Bunny Logo" width="320" />

  <h1>Kuroto</h1>
  <p><b>Ad-free, open-source HD anime streaming, manga reader &amp; Discord-style social hub — styled in Liquid Crimson Glassmorphism with built-in zero-config APIs.</b></p>

  <p>
    <a href="https://kuroto.vercel.app"><b>Live App (Vercel)</b></a> •
    <a href="https://kuroto.mrcuriousmind3.workers.dev"><b>Alternate Mirror (Cloudflare Workers)</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/latest"><b>Mobile APK</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0"><b>Android TV APK</b></a> •
    <a href="#built-in-apis"><b>Built-In APIs</b></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Nuxt-4-dc2626?style=flat-square&logo=nuxt&logoColor=white" alt="Nuxt 4" />
    <img src="https://img.shields.io/badge/Vue-3-ef4444?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3" />
    <img src="https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/Android_&_TV-APKs-dc2626?style=flat-square&logo=android&logoColor=white" alt="Android & TV APKs" />
    <img src="https://img.shields.io/badge/Zero_Ads-Sub_%26_Dub-ef4444?style=flat-square" alt="Zero Ads Sub & Dub" />
    <img src="https://img.shields.io/badge/License-MIT-000000?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Live Links

- **Primary Website (Vercel)**: https://kuroto.vercel.app
- **Alternate Mirror (Cloudflare Workers)**: https://kuroto.mrcuriousmind3.workers.dev
- **Mobile Android APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/latest
- **Proprietary Android TV / Google TV APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0

## Key Features

- **Liquid Crimson Glassmorphism UI & PWA Support**: Frosted translucent glass depth (`manifest.webmanifest` installable on Desktop, Android & iOS) paired with signature Kuroto Bunny theming.
- **Zero-Config Built-In Anime & Manga APIs**:
  - **Self-Hosted Player + Multi-Server HD Sub & Dub**: Built-in `FlixCloud` WASM/AES-CBC extractor (`/api/watch/[id]/[ep]`), multi-mirror embeds, Soft-Sub & Hard-Sub tracks, auto-skip intro/outro, and auto-next episode.
  - **Random Anime Roulette (`GET /api/random`)**: Instant discovery for indecisive watchers.
  - **Built-In HLS & Image Proxy (`/api/proxy`)**: CORS-free streaming & manga panel proxy.
  - **Built-In Manga Reader (`/api/manga/atsu/*`)**: Fast catalog browse, search, chapters, and CDN reader.
- **Discord-Like Chat, Friends & Free Profile Customizer (`/chat`, `/profile`)**:
  - Add friends by username, browse the community directory, chat in public channels (`#general-lounge`, `#episode-spoilers`, `#recommendations`, `#manga-club`, `#watch-party`), send 1-on-1 DMs, react with emojis, and join per-episode live comment drawers.
  - Customize Discord-style avatar frames (Bunny Ears, Kitsune, Win98 Bevel, Cyber Visor, Crown), banners, retro Windows 98 theme, custom status, and free anime badges.
  - Portable **JSON Account & Watchlist Backup** (`?` Power Tools shortcut modal).
- **Ad-Blocked Mobile & 10-Foot Android TV APKs**:
  - `Kuroto-TV-v1.0.0.apk` features Leanback Launcher banner support, hardware-accelerated WebView, a **60fps Virtual Air-Mouse cursor** controlled by the D-pad remote, smooth physical mouse wheel scrolling, strict external ad-redirect blocking, and a 1-click Vercel ↔ Cloudflare mirror switcher.

## Built-In APIs

| Endpoint | Purpose |
| :--- | :--- |
| `GET /api/health` | Service health & built-in API capabilities |
| `GET /api/home` | Trending anime (day/week/month) & airing schedule |
| `GET /api/random` | Random top-rated anime roulette |
| `GET /api/search` | Anime search with genre, format, season, year & status filters |
| `GET /api/schedule` | Weekly airing schedule |
| `GET /api/anime/[id]` | Full anime details & episode list |
| `GET /api/watch/[id]/[ep]` | Resolved HLS streams, subtitles, AniSkip & embed mirrors |
| `GET /e/[data]` | Self-hosted Crimson Artplayer embed |
| `GET /api/proxy` | CORS-safe HLS manifest, segment & image proxy |
| `GET /api/manga/atsu/*` | Manga home, search, details & chapter page images |
| `GET/POST /api/social/*` | Friends graph, community channels, DMs & episode comments |
