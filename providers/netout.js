/**
 * netout - Built from src/netout/
 * Generated: 2026-12-28T03:59:30.973Z
 */
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// src/netout/index.js
var RAW_BASE = "https://raw.githubusercontent.com/Watchout2025/api/refs/heads/main";
var EVDOMAIN_FILE = `${RAW_BASE}/evdomain.txt`;
var DEFAULT_EV_DOMAIN = "https://2zo6sb3myz7fapc.streamnexrano.biz";
var SERVERS = [
  { key: "hls", label: "Primary" },
  { key: "orion", label: "Orion" },
  { key: "bigbang", label: "BigBang" },
  { key: "kisskh", label: "KissKH" }
];
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var STREAM_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": "https://vidout.pages.dev/",
  "Origin": "https://vidout.pages.dev"
};
var cachedEvDomain = null;
var cachedEvAt = 0;
function fetchWithTimeout(url, options = {}, timeoutMs = 3e3) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, __spreadProps(__spreadValues({}, options), {
    signal: controller ? controller.signal : void 0
  })).finally(() => {
    if (timer)
      clearTimeout(timer);
  });
}
function getEvDomain() {
  return __async(this, null, function* () {
    if (cachedEvDomain && Date.now() - cachedEvAt < 18e5)
      return cachedEvDomain;
    try {
      const res = yield fetchWithTimeout(EVDOMAIN_FILE, { headers: { "User-Agent": "Mozilla/5.0" } }, 2500);
      if (res.ok) {
        const text = (yield res.text()).trim();
        if (text.startsWith("https://")) {
          cachedEvDomain = new URL(text).origin;
          cachedEvAt = Date.now();
          return cachedEvDomain;
        }
      }
    } catch (e) {
    }
    return DEFAULT_EV_DOMAIN;
  });
}
function applyEvDomain(url, evDomain) {
  if (!url || !url.includes("/hls3/"))
    return url;
  try {
    const u = new URL(url);
    return evDomain + u.pathname + u.search;
  } catch (e) {
    return url;
  }
}
function getTmdbTitle(tmdbId, mediaType) {
  return __async(this, null, function* () {
    try {
      const endpoint = mediaType === "tv" ? "tv" : "movie";
      const res = yield fetchWithTimeout(
        `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}`,
        { headers: { Accept: "application/json" } },
        3e3
      );
      if (!res.ok)
        return mediaType === "tv" ? "TV Show" : "Movie";
      const data = yield res.json();
      return (mediaType === "tv" ? data.name || data.original_name : data.title || data.original_title) || "Stream";
    } catch (e) {
      return "Stream";
    }
  });
}
function fetchServerStream(srv, tmdbId, mediaType, season, episode, evDomain, title) {
  return __async(this, null, function* () {
    try {
      let rawUrl = null;
      if (mediaType === "movie") {
        const res = yield fetchWithTimeout(`${RAW_BASE}/${srv.key}/movie/${tmdbId}`, { headers: { "User-Agent": "Mozilla/5.0" } }, 3e3);
        if (!res.ok)
          return null;
        rawUrl = (yield res.text()).trim();
      } else {
        if (season == null || episode == null)
          return null;
        const res = yield fetchWithTimeout(`${RAW_BASE}/${srv.key}/tv/${tmdbId}/S${season}.json`, { headers: { "User-Agent": "Mozilla/5.0" } }, 3e3);
        if (!res.ok)
          return null;
        const data = yield res.json();
        rawUrl = data && (data[String(episode)] || data[episode]);
        if (rawUrl)
          rawUrl = String(rawUrl).trim();
      }
      if (!rawUrl || !rawUrl.startsWith("http") || rawUrl.toLowerCase().endsWith(".txt") && !rawUrl.includes("master.txt")) {
        if (!rawUrl || !rawUrl.startsWith("http"))
          return null;
      }
      const finalUrl = applyEvDomain(rawUrl, evDomain);
      const epTag = mediaType === "tv" && season != null && episode != null ? ` S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      try {
        const m3u8Res = yield fetchWithTimeout(finalUrl, { headers: STREAM_HEADERS }, 2500);
        if (!m3u8Res.ok)
          return [];
        const m3u8Text = yield m3u8Res.text();
        if (!m3u8Text.includes("#EXTM3U"))
          return [];
        const hasSeparateAudio = /#EXT-X-MEDIA:[^\n]*TYPE=AUDIO/i.test(m3u8Text);
        const lines = m3u8Text.split(/\r?\n/);
        const variants = [];
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].startsWith("#EXT-X-STREAM-INF:")) {
            const resMatch = lines[i].match(/RESOLUTION=\d+x(\d+)/i);
            const height = resMatch ? parseInt(resMatch[1], 10) : 0;
            const uri = (lines[i + 1] || "").trim();
            if (!uri || uri.startsWith("#"))
              continue;
            let qLabel = null;
            if (height === 1080 || height >= 1e3 && height < 1440 || !height && /1080p/i.test(uri))
              qLabel = "1080p";
            else if (height === 720 || height >= 700 && height < 1e3 || !height && /720p/i.test(uri))
              qLabel = "720p";
            if (qLabel) {
              const resolvedUri = uri.startsWith("http") ? uri : new URL(uri, finalUrl).href;
              variants.push({ quality: qLabel, url: resolvedUri });
            }
          }
        }
        if (variants.length === 0)
          return [];
        if (hasSeparateAudio) {
          const has1080 = variants.some((v) => v.quality === "1080p");
          const bestQ = has1080 ? "1080p" : "720p";
          return [{
            name: `NetOut - ${srv.label}`,
            title: `${title}${epTag} [${bestQ}]`,
            url: finalUrl,
            quality: bestQ,
            headers: STREAM_HEADERS,
            provider: "netout"
          }];
        }
        variants.sort((a, b) => (a.quality === "1080p" ? -1 : 1) - (b.quality === "1080p" ? -1 : 1));
        const seenQ = /* @__PURE__ */ new Set();
        return variants.filter((v) => {
          if (seenQ.has(v.quality))
            return false;
          seenQ.add(v.quality);
          return true;
        }).map((v) => ({
          name: `NetOut - ${srv.label}`,
          title: `${title}${epTag} [${v.quality}]`,
          url: v.url,
          quality: v.quality,
          headers: STREAM_HEADERS,
          provider: "netout"
        }));
      } catch (e) {
        return [];
      }
    } catch (e) {
      return [];
    }
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    try {
      const [evDomain, title] = yield Promise.all([
        getEvDomain(),
        getTmdbTitle(tmdbId, mediaType)
      ]);
      const results = yield Promise.all(
        SERVERS.map((srv) => fetchServerStream(srv, tmdbId, mediaType, season, episode, evDomain, title))
      );
      const seen = /* @__PURE__ */ new Set();
      return results.flat().filter((s) => {
        if (!s || !s.url || seen.has(s.url))
          return false;
        seen.add(s.url);
        return true;
      });
    } catch (e) {
      console.error("[NetOut] Error:", e.message);
      return [];
    }
  });
}
module.exports = { getStreams };
