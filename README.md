<div align="center">
  <img src="public/logo.svg" alt="Kuroto Bunny Logo" width="320" />

  <h1>Kuroto</h1>
  <p><b>Ad-free, open-source HD anime streaming, manga reader &amp; Discord-style social hub — hosted on Railway with Cloudflare backup mirrors &amp; built-in zero-config APIs.</b></p>

  <p>
    <a href="https://kuroto-production.up.railway.app"><b>Main (Railway)</b></a> •
    <a href="https://kuroto-ani.mrcuriousmind3.workers.dev"><b>kuroto-ani</b></a> •
    <a href="https://kuroto.mrcuriousmind3.workers.dev"><b>CF Mirror 1</b></a> •
    <a href="https://kuroto-alt.mrcuriousmind3.workers.dev"><b>CF Alt</b></a> •
    <a href="https://kuroto-watch.mrcuriousmind3.workers.dev"><b>CF Watch</b></a> •
    <a href="https://kuroto-live.mrcuriousmind3.workers.dev"><b>CF Live</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/latest"><b>Mobile APK</b></a> •
    <a href="https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0"><b>Android TV APK</b></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Nuxt-4-dc2626?style=flat-square&logo=nuxt&logoColor=white" alt="Nuxt 4" />
    <img src="https://img.shields.io/badge/Vue-3-ef4444?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3" />
    <img src="https://img.shields.io/badge/Railway-Primary-0b0d0e?style=flat-square&logo=railway&logoColor=white" alt="Railway Primary" />
    <img src="https://img.shields.io/badge/Cloudflare-Mirrors-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Mirrors" />
    <img src="https://img.shields.io/badge/Android_&_TV-APKs-dc2626?style=flat-square&logo=android&logoColor=white" alt="Android & TV APKs" />
    <img src="https://img.shields.io/badge/Zero_Ads-Sub_%26_Dub-ef4444?style=flat-square" alt="Zero Ads Sub & Dub" />
  </p>
</div>

---

## Live Links & Backup Mirrors

- **Primary Website (Railway)**: https://kuroto-production.up.railway.app
- **Simple Mirror (`kuroto-ani`)**: https://kuroto-ani.mrcuriousmind3.workers.dev
- **Alternate Mirror 1 (Cloudflare Workers)**: https://kuroto.mrcuriousmind3.workers.dev
- **Alternate Mirror 2 (CF Alt)**: https://kuroto-alt.mrcuriousmind3.workers.dev
- **Alternate Mirror 3 (CF Watch)**: https://kuroto-watch.mrcuriousmind3.workers.dev
- **Alternate Mirror 4 (CF Live)**: https://kuroto-live.mrcuriousmind3.workers.dev
- **Mobile Android APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/latest
- **Proprietary Android TV / Google TV APK**: https://github.com/mrcuriousmind3-web/Kuroto/releases/tag/tv-v1.0.0

## Key Features

- **HinataTV & Animetsu-Inspired Cinema UI + PWA Support**: Deep OLED obsidian Dark Mode & crisp Light Mode (`manifest.webmanifest` installable on Desktop, Android & iOS), clean `2:3` poster cards, banner-strip Top Trending sidebar, and lightweight iPad-fast performance.
- **Zero-Config Built-In Anime & Manga APIs**:
  - **Self-Hosted Player + Multi-Server HD Sub & Dub**: Built-in `FlixCloud` WASM/AES-CBC extractor (`/api/watch/[id]/[ep]`), multi-mirror embeds, Soft-Sub & Hard-Sub tracks, auto-skip intro/outro, and auto-next episode.
  - **Random Anime Roulette (`GET /api/random`)**: Instant discovery for indecisive watchers.
  - **Built-In HLS & Image Proxy (`/api/proxy`)**: CORS-free streaming & manga panel proxy.
  - **Built-In Manga Reader (`/api/manga/atsu/*`)**: Fast catalog browse, search, chapters, and CDN reader.
- **Discord-Like Chat, Friends & Free Profile Customizer (`/chat`, `/profile`)**:
  - Shared persistent **Cloudflare KV** account storage (`kuroto-accounts`) accessible across all mirrors.
  - One-click **AniList OAuth** & token sign-in with automatic Kuroto account linking and matching profile color.
  - Customize Discord-style avatar frames, Giorno Giovanna & Josuke Higashikata themes, Retro Windows 98 theme, custom status, and free anime badges.
- **Ad-Blocked Mobile & 10-Foot Android TV APKs**:
  - Both APKs open **Railway** as the primary host with **automatic failover** across all backup mirrors.
  - `Kuroto-TV-v1.0.0.apk` features Leanback Launcher banner support, hardware-accelerated WebView, a **60fps Virtual Air-Mouse cursor** controlled by the D-pad remote, smooth physical mouse wheel scrolling, strict external ad-redirect blocking, and a multi-mirror switcher in the dock.
