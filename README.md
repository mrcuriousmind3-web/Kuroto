<div align="center">
  <img src="public/logo.svg" alt="Kuroto Bunny Logo" width="320" />

  <h1>Kuroto</h1>
  <p><b>Ad-free, open-source anime streaming &amp; manga reader — styled in Crimson &amp; Black with built-in zero-config Anime &amp; Manga APIs.</b></p>

  <p>
    <a href="https://kuroto.vercel.app"><b>Live App (Vercel)</b></a> •
    <a href="https://kuroto.mrcuriousmind3.workers.dev"><b>Alternate Mirror (Cloudflare Workers)</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/latest"><b>Android APK (v1.0.0)</b></a> •
    <a href="#built-in-apis"><b>Built-In APIs</b></a> •
    <a href="#genres--discovery"><b>Genres &amp; Discovery</b></a> •
    <a href="#quick-start"><b>Quick Start</b></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Nuxt-4-dc2626?style=flat-square&logo=nuxt&logoColor=white" alt="Nuxt 4" />
    <img src="https://img.shields.io/badge/Vue-3-ef4444?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3" />
    <img src="https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/Android-APK_v1.0.0-dc2626?style=flat-square&logo=android&logoColor=white" alt="Android APK" />
    <img src="https://img.shields.io/badge/Anime-Streaming-dc2626?style=flat-square" alt="Anime Streaming" />
    <img src="https://img.shields.io/badge/Manga-Reader-ef4444?style=flat-square" alt="Manga Reader" />
    <img src="https://img.shields.io/badge/License-MIT-000000?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Live Links

- **Primary Website (Vercel)**: https://kuroto.vercel.app
- **Alternate Mirror (Cloudflare Workers)**: https://kuroto.mrcuriousmind3.workers.dev

## Features

- **Crimson & Black Aesthetic**: Deep obsidian surfaces (`#000000` / `#0a0a0a`) paired with vivid crimson (`#ef4444` / `#dc2626`) highlights and a custom bunny-girl mascot brand.
- **Zero-Config Built-In APIs**: No external API deployment or manual settings configuration required:
  - **Anime Streaming & Self-Hosted Player**: Built-in `FlixCloud` WASM/AES-CBC extractor (`/api/watch/[id]/[ep]`), multi-mirror direct embeds (`MegaPlay`, `Ani.pm`, `VidNest`, `VidLink`, `TryEmbed`), and an integrated **Crimson Artplayer** route (`/e/[data]`) with automatic intro/outro skip (`AniSkip`), resume sync, and softsub support.
  - **Built-In HLS & Image Proxy (`/api/proxy`)**: Rewrites playlists, decrypts obfuscated manifests, unwraps wrapped segments, and proxies manga panels cleanly without CORS failures.
  - **Built-In Manga API (`/api/manga/atsu/*`)**: Integrated catalog browse, instant search, chapter metadata, and live CDN image delivery (`/api/manga/atsu/home`, `/search`, `/manga/details`, `/manga/images`) powered by open upstreams (`atsu.moe` + MangaDex fallback).
- **Local Accounts & Cross-Episode Persistence**: Sign in with a username & password (persisted in Vercel Blob + Runtime Cache, with Cloudflare KV support) plus optional AniList OAuth. Watchlist, progress, category/server choice, volume, playback rate, subtitles, and auto-skip toggles persist across episodes and series.
- **Android App (`Kuroto-v1.0.0.apk`)**: Native Kotlin Android WebView wrapper under `android/` with Crimson & Black theming, adaptive bunny-girl launcher icon, fullscreen landscape video support, swipe-to-refresh, and offline retry overlay. Download from [Releases](https://github.com/mrcuriousmind3-web/Kuroto/releases/latest).

## Built-In APIs

| Endpoint | Purpose |
| :--- | :--- |
| `GET /api/health` | Service health & built-in API capabilities |
| `GET /api/home` | Trending anime (day/week/month) & airing schedule |
| `GET /api/search` | Anime search with genre, format, season, year & status filters |
| `GET /api/schedule` | Weekly airing schedule |
| `GET /api/anime/[id]` | Full anime details & episode list |
| `GET /api/watch/[id]/[ep]` | Resolved HLS streams, subtitles, AniSkip & embed mirrors |
| `GET /e/[data]` | Self-hosted Crimson Artplayer embed |
| `GET /api/proxy` | CORS-safe HLS manifest, segment & image proxy |
| `GET /api/manga/atsu/*` | Manga home, search, details & chapter page images |

## Genres & Discovery

Browse and filter across full anime & manga genres including **Action**, **Adventure**, **Comedy**, **Drama**, **Ecchi**, **Fantasy**, **Horror**, **Mahou Shoujou**, **Mecha**, **Music**, **Mystery**, **Psychological**, **Romance**, **Sci-Fi**, **Slice of Life**, **Sports**, **Supernatural**, **Thriller**, **Shonen**, and **Seinen**.

## Quick Start

```bash
npm install
npm run dev
```

Or deploy directly to **Vercel**, **Cloudflare Workers**, **Netlify**, or **Node**:

```bash
# Default / Vercel build
npm run build

# Native Cloudflare Workers build & deploy
NITRO_PRESET=cloudflare_module npm run build
npx wrangler deploy
```

All streaming, proxy, and manga endpoints live directly inside `server/api/` and `server/routes/` — deploy and stream immediately with zero environment variables required.
