export const PLAYER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kuroto Player</title>
  <style>
    :root { --art-theme: #ef4444; --art-control-height: 44px; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #app { width: 100%; height: 100%; background: #000; overflow: hidden; font-family: Inter, system-ui, -apple-system, sans-serif; color: #fff; }
    .art-video-player .art-progress-played, .art-video-player .art-progress-indicator { background-color: #ef4444 !important; }
    .art-video-player .art-volume-panel .art-volume-inner { background-color: #ef4444 !important; }
    .skip-btn {
      position: absolute; right: 20px; bottom: 72px; z-index: 60;
      display: none; align-items: center; gap: 8px;
      padding: 10px 18px; border-radius: 9999px; cursor: pointer;
      background: rgba(10, 10, 10, 0.88); color: #fff;
      border: 1px solid rgba(239, 68, 68, 0.65);
      box-shadow: 0 0 20px rgba(239, 68, 68, 0.35);
      font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
      transition: transform .15s ease, background .15s ease;
    }
    .skip-btn:hover { background: #dc2626; transform: translateY(-1px); }
    .skip-btn.visible { display: inline-flex; }
    .kuroto-err {
      position: fixed; inset: 0; display: none; flex-direction: column;
      align-items: center; justify-content: center; gap: 10px;
      background: radial-gradient(circle at center, #260609 0%, #000 70%);
      text-align: center; padding: 24px; z-index: 90;
    }
    .kuroto-err.visible { display: flex; }
    .kuroto-err h2 { color: #ef4444; font-size: 18px; font-weight: 800; }
    .kuroto-err p { color: #a1a1aa; font-size: 13px; max-width: 420px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/artplayer@5.2.3/dist/artplayer.js"><\/script>
</head>
<body>
  <div id="app"></div>
  <button id="skip-btn" class="skip-btn" type="button">Skip Intro</button>
  <div id="err-box" class="kuroto-err">
    <h2>Stream Unavailable</h2>
    <p id="err-msg">Could not load this stream source. Try another server tab below.</p>
  </div>
  <script>
    (function () {
      const ART_PREFS_KEY = 'kuroto:artplayer-prefs';
      const HOST_PREFS_KEY = 'kuroto:player-prefs';

      function readJsonStorage(key) {
        try {
          const raw = window.localStorage.getItem(key);
          return raw ? JSON.parse(raw) : {};
        } catch {
          return {};
        }
      }

      function saveArtPrefs(patch) {
        try {
          const current = readJsonStorage(ART_PREFS_KEY);
          const next = Object.assign({}, current, patch, { updatedAt: Date.now() });
          window.localStorage.setItem(ART_PREFS_KEY, JSON.stringify(next));
          post('prefsChange', { payload: next });
        } catch {}
      }

      function decodePayload() {
        const params = new URLSearchParams(location.search);
        let raw = params.get('d') || params.get('data') || '';
        if (!raw) {
          const m = location.pathname.match(/\\/e\\/([^/?#]+)/);
          if (m) raw = decodeURIComponent(m[1]);
        }
        if (!raw) return null;
        try {
          const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
          const padded = b64 + '='.repeat((4 - b64.length % 4) % 4);
          const bin = atob(padded);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return JSON.parse(new TextDecoder().decode(bytes));
        } catch (e) { return null; }
      }

      function post(type, extra) {
        try {
          window.parent.postMessage(Object.assign({ source: 'anikage-player', type }, extra || {}), '*');
        } catch {}
      }

      const cfg = decodePayload();
      const errBox = document.getElementById('err-box');
      const errMsg = document.getElementById('err-msg');
      const skipBtn = document.getElementById('skip-btn');

      if (!cfg || !cfg.stream) {
        errMsg.textContent = 'Missing stream payload.';
        errBox.classList.add('visible');
        post('status', { payload: { ok: false, reason: 'missing_payload' } });
        return;
      }

      const hostPrefs = readJsonStorage(HOST_PREFS_KEY);
      const savedArt = Object.assign({}, hostPrefs.player || {}, readJsonStorage(ART_PREFS_KEY));

      let autoPlay = !!(hostPrefs.autoPlay || cfg.autoplay);
      let autoSkipIntro = !!(hostPrefs.autoSkipIntro ?? hostPrefs.skipIntro);
      let autoSkipOutro = !!(hostPrefs.autoSkip ?? hostPrefs.skipOutro);
      let skippedIntro = false;
      let skippedOutro = false;
      let hlsInstance = null;

      const subs = Array.isArray(cfg.subs) ? cfg.subs : [];
      const savedSubLabel = savedArt.subtitleLabel || '';
      const wantsSub = savedArt.subtitleEnabled !== false;
      let defaultSub = subs.find((s) => savedSubLabel && s.label === savedSubLabel)
        || subs.find((s) => s.default)
        || subs[0];

      const highlight = [];
      if (cfg.intro && typeof cfg.intro.start === 'number') highlight.push({ time: cfg.intro.start, text: cfg.intro.title || 'Intro Start' });
      if (cfg.intro && typeof cfg.intro.end === 'number') highlight.push({ time: cfg.intro.end, text: 'Intro End' });
      if (cfg.outro && typeof cfg.outro.start === 'number') highlight.push({ time: cfg.outro.start, text: cfg.outro.title || 'Outro Start' });

      const initialVolume = typeof savedArt.volume === 'number' ? Math.max(0, Math.min(1, savedArt.volume)) : 0.85;
      const initialMuted = typeof savedArt.muted === 'boolean' ? savedArt.muted : false;

      const art = new Artplayer({
        container: '#app',
        url: cfg.stream,
        type: 'm3u8',
        theme: '#ef4444',
        volume: initialVolume,
        isLive: false,
        muted: initialMuted,
        autoplay: autoPlay,
        pip: true,
        autoSize: false,
        autoMini: true,
        screenshot: true,
        setting: true,
        loop: false,
        flip: true,
        playbackRate: true,
        aspectRatio: true,
        fullscreen: true,
        fullscreenWeb: false,
        subtitleOffset: true,
        miniProgressBar: true,
        mutex: true,
        backdrop: true,
        playsInline: true,
        autoPlayback: false,
        airplay: true,
        hotkey: true,
        fastForward: true,
        lock: true,
        highlight,
        subtitle: defaultSub ? {
          url: defaultSub.url,
          type: 'vtt',
          encoding: 'utf-8',
          escape: false,
          style: {
            color: '#ffffff',
            fontSize: '20px',
            textShadow: '0 2px 6px rgba(0,0,0,0.95)',
          },
        } : undefined,
        settings: subs.length > 0 ? [{
          html: 'Subtitles',
          tooltip: wantsSub ? (defaultSub?.label || 'On') : 'Off',
          selector: [
            { default: !wantsSub, html: 'Off', url: '' },
            ...subs.map((s, idx) => ({ default: wantsSub && s === defaultSub, html: s.label || ('Track ' + (idx + 1)), url: s.url }))
          ],
          onSelect: function (item) {
            if (!item.url) {
              art.subtitle.show = false;
              saveArtPrefs({ subtitleEnabled: false });
              return 'Off';
            }
            art.subtitle.switch(item.url, { name: item.html });
            art.subtitle.show = true;
            saveArtPrefs({ subtitleEnabled: true, subtitleLabel: item.html });
            return item.html;
          }
        }] : [],
        customType: {
          m3u8: function (video, url, player) {
            if (window.Hls && window.Hls.isSupported()) {
              if (hlsInstance) hlsInstance.destroy();
              const hls = new window.Hls({ enableWorker: true, lowLatencyMode: false, maxBufferLength: 30 });
              hlsInstance = hls;
              hls.loadSource(url);
              hls.attachMedia(video);
              hls.on(window.Hls.Events.ERROR, function (_, data) {
                if (data.fatal) {
                  if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
                  else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
                  else {
                    hls.destroy();
                    errBox.classList.add('visible');
                    post('status', { payload: { ok: false, reason: data.details } });
                  }
                }
              });
              player.on('destroy', () => hls.destroy());
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
              video.src = url;
            } else {
              errMsg.textContent = 'HLS playback is not supported in this browser.';
              errBox.classList.add('visible');
              post('status', { payload: { ok: false } });
            }
          }
        }
      });

      let lastSentTime = 0;
      let activeSkipTarget = null;
      let applyingInitialPrefs = true;

      function applySavedArtSettings() {
        applyingInitialPrefs = true;
        try {
          if (typeof savedArt.volume === 'number') art.volume = Math.max(0, Math.min(1, savedArt.volume));
          if (typeof savedArt.muted === 'boolean') art.muted = savedArt.muted;
          if (typeof savedArt.playbackRate === 'number' && savedArt.playbackRate > 0) {
            art.playbackRate = savedArt.playbackRate;
          }
          if (savedArt.aspectRatio && savedArt.aspectRatio !== 'default') {
            art.aspectRatio = savedArt.aspectRatio;
          }
          if (defaultSub && art.subtitle) {
            art.subtitle.show = wantsSub;
          }
        } catch {}
        setTimeout(() => { applyingInitialPrefs = false; }, 250);
      }

      art.on('ready', () => {
        applySavedArtSettings();
        post('ready', { duration: art.duration || 0 });
        post('status', { payload: { ok: true } });
        if (autoPlay) {
          art.play().catch(() => {});
        }
      });

      art.on('video:loadedmetadata', () => {
        post('ready', { duration: art.duration || 0 });
      });

      art.on('video:volumechange', () => {
        if (applyingInitialPrefs) return;
        saveArtPrefs({ volume: Number((art.volume ?? 0.85).toFixed(2)), muted: !!art.muted });
      });

      art.on('video:ratechange', () => {
        if (applyingInitialPrefs) return;
        const rate = Number(art.playbackRate || 1);
        if (Number.isFinite(rate) && rate > 0) saveArtPrefs({ playbackRate: rate });
      });

      art.on('aspectRatio', (val) => {
        if (applyingInitialPrefs) return;
        if (val) saveArtPrefs({ aspectRatio: val });
      });

      art.on('video:timeupdate', () => {
        const cur = art.currentTime || 0;
        const dur = art.duration || 0;
        if (Math.abs(cur - lastSentTime) >= 1) {
          lastSentTime = cur;
          post('time', { currentTime: cur, duration: dur });
        }
        const inIntro = cfg.intro && cur >= cfg.intro.start && cur < (cfg.intro.end - 1);
        const inOutro = cfg.outro && cur >= cfg.outro.start && cur < (cfg.outro.end - 1);
        if (inIntro) {
          if (autoSkipIntro && !skippedIntro) {
            skippedIntro = true;
            art.seek = cfg.intro.end;
            skipBtn.classList.remove('visible');
            return;
          }
          skipBtn.textContent = 'Skip Intro';
          activeSkipTarget = cfg.intro.end;
          skipBtn.classList.add('visible');
        } else if (inOutro) {
          if (autoSkipOutro && !skippedOutro) {
            skippedOutro = true;
            art.seek = cfg.outro.end;
            skipBtn.classList.remove('visible');
            return;
          }
          skipBtn.textContent = 'Skip Outro';
          activeSkipTarget = cfg.outro.end;
          skipBtn.classList.add('visible');
        } else {
          activeSkipTarget = null;
          skipBtn.classList.remove('visible');
        }
      });

      art.on('video:ended', () => {
        post('ended', { duration: art.duration || 0 });
      });

      art.on('video:error', () => {
        errBox.classList.add('visible');
        post('status', { payload: { ok: false, reason: 'video_error' } });
      });

      skipBtn.addEventListener('click', () => {
        if (activeSkipTarget != null) {
          art.seek = activeSkipTarget;
          skipBtn.classList.remove('visible');
        }
      });

      window.addEventListener('message', (e) => {
        if (e.data?.source !== 'anikage-player-host') return;
        const { type, time, value, prefs } = e.data;
        if (type === 'seek' && typeof time === 'number') art.seek = time;
        else if (type === 'play') art.play().catch(() => {});
        else if (type === 'pause') art.pause();
        else if (type === 'togglePlay') {
          if (art.playing) art.pause();
          else art.play().catch(() => {});
        }
        else if (type === 'setAutoPlay') {
          autoPlay = !!value;
          if (autoPlay && !art.playing) art.play().catch(() => {});
        }
        else if (type === 'setAutoSkipIntro') autoSkipIntro = !!value;
        else if (type === 'setAutoSkipOutro') autoSkipOutro = !!value;
        else if (type === 'applyPrefs' && prefs && typeof prefs === 'object') {
          if (typeof prefs.volume === 'number') art.volume = Math.max(0, Math.min(1, prefs.volume));
          if (typeof prefs.muted === 'boolean') art.muted = prefs.muted;
          if (typeof prefs.playbackRate === 'number' && prefs.playbackRate > 0) art.playbackRate = prefs.playbackRate;
        }
      });
    })();
  <\/script>
</body>
</html>`;
