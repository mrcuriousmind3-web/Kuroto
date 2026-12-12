<div align="center">
  <img src="public/logo.svg" alt="Kuroto Bunny Logo" width="320" />

  <h1>Kuroto</h1>
  <p><b>Ad-free, open-source anime streaming &amp; manga reader — styled in Crimson &amp; Black with built-in zero-config APIs.</b></p>
</div>

---

## Features

- **Crimson & Black Aesthetic**: Deep obsidian surfaces (`#000000` / `#0a0a0a`) paired with vivid crimson (`#ef4444` / `#dc2626`) highlights and a custom bunny-girl mascot brand.
- **Zero-Config Built-In APIs**: No external Vercel API deployment or manual settings configuration required:
  - **Anime Streaming & Self-Hosted Player**: Built-in `FlixCloud` WASM/AES-CBC extractor (`/api/watch/[id]/[ep]`), multi-mirror direct embeds (`MegaPlay`, `Ani.pm`, `VidNest`, `VidLink`, `TryEmbed`), and an integrated **Crimson Artplayer** route (`/e/[data]`) with automatic intro/outro skip, resume sync, and softsub support.
  - **Built-In HLS & Image Proxy (`/api/proxy`)**: Rewrites playlists, decrypts obfuscated manifests, unwraps wrapped segments, and proxies manga panels cleanly without CORS failures.
  - **Built-In Manga API (`/api/manga/atsu/*`)**: Integrated catalog browse, instant search, chapter metadata, and live CDN image delivery (`/api/manga/atsu/home`, `/search`, `/details`, `/images`) powered by open upstreams (`atsu.moe` + MangaDex fallback).
- **Local-First Library & Optional AniList Sync**: Watchlist, Continue Watching, Continue Reading, Episode Ratings, and Playback Preferences persist locally in the browser even without signing in; optionally set `ANILIST_CLIENT_ID` / `ANILIST_CLIENT_SECRET` to sync with AniList OAuth.

## Quick Start

```bash
npm install
npm run dev
```

Or deploy directly to **Vercel**, **Netlify**, **Cloudflare Pages/Workers**, or **Node**:

```bash
npm run build
```

All streaming, proxy, and manga endpoints live directly inside `server/api/` and `server/routes/` — deploy and stream immediately with zero environment variables required.
