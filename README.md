<div align="center">
  <img src="public/logo.svg" alt="Kuroto Bunny Logo" width="320" />

  <h1>Kuroto</h1>
  <p><b>Ad-free, open-source HD anime streaming, manga reader &amp; Discord-style social hub — powered natively by Cloudflare Workers with backup mirrors &amp; built-in zero-config APIs.</b></p>

  <p>
    <a href="https://kuroto.mrcuriousmind3.workers.dev"><b>Primary (Cloudflare Workers)</b></a> •
    <a href="https://kuroto-alt.mrcuriousmind3.workers.dev"><b>Mirror Alt</b></a> •
    <a href="https://kuroto-watch.mrcuriousmind3.workers.dev"><b>Mirror Watch</b></a> •
    <a href="https://kuroto-live.mrcuriousmind3.workers.dev"><b>Mirror Live</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/latest"><b>Mobile APK</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0"><b>Android TV APK</b></a>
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

## Live Links & Backup Mirrors

- **Primary Website (Cloudflare Workers)**: https://kuroto.mrcuriousmind3.workers.dev
- **Backup Mirror 1 (Alt)**: https://kuroto-alt.mrcuriousmind3.workers.dev
- **Backup Mirror 2 (Watch)**: https://kuroto-watch.mrcuriousmind3.workers.dev
- **Backup Mirror 3 (Live)**: https://kuroto-live.mrcuriousmind3.workers.dev
- **Mobile Android APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/latest
- **Proprietary Android TV / Google TV APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0

## Key Features

- **Apple Dark & Light UI + PWA Support**: Lightweight native Dark/Light UI (`manifest.webmanifest` installable on Desktop, Android & iOS) paired with signature Kuroto Bunny theming.
- **Zero-Config Built-In Anime & Manga APIs**:
  - **Self-Hosted Player + Multi-Server HD Sub & Dub**: Built-in `FlixCloud` WASM/AES-CBC extractor (`/api/watch/[id]/[ep]`), multi-mirror embeds, Soft-Sub & Hard-Sub tracks, auto-skip intro/outro, and auto-next episode.
  - **Random Anime Roulette (`GET /api/random`)**: Instant discovery for indecisive watchers.
  - **Built-In HLS & Image Proxy (`/api/proxy`)**: CORS-free streaming & manga panel proxy.
  - **Built-In Manga Reader (`/api/manga/atsu/*`)**: Fast catalog browse, search, chapters, and CDN reader.
- **Discord-Like Chat, Friends & Free Profile Customizer (`/chat`, `/profile`)**:
  - Add friends by username, browse the community directory, chat in public channels (`#general-lounge`, `#episode-spoilers`, `#recommendations`, `#manga-club`, `#watch-party`), send 1-on-1 DMs, react with emojis, and join per-episode live comment drawers.
  - Customize Discord-style avatar frames, Giorno Giovanna & Josuke Higashikata themes, Retro Windows 98 theme, custom status, and free anime badges.
  - Portable **JSON Account & Watchlist Backup** (`?` Power Tools shortcut modal).
- **Ad-Blocked Mobile & 10-Foot Android TV APKs**:
  - Both APKs point directly to Cloudflare Workers with automatic failover across all 4 backup URLs (`Main`, `Alt`, `Watch`, `Live`).
  - `Kuroto-TV-v1.0.0.apk` features Leanback Launcher banner support, hardware-accelerated WebView, a **60fps Virtual Air-Mouse cursor** controlled by the D-pad remote, smooth physical mouse wheel scrolling, strict external ad-redirect blocking, and a 4-mirror switcher in the dock.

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
