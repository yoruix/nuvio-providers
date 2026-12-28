/**
 * hdplay4u - Built from src/hdplay4u/
 * Generated: 2026-12-28T04:27:44.689Z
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

// src/hdplay4u/index.js
var BASE_URL = "https://hdplay4u.net";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": `${BASE_URL}/`,
  "Origin": BASE_URL
};
function fetchWithTimeout(url, options = {}, timeoutMs = 8e3) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, __spreadProps(__spreadValues({}, options), {
    signal: controller ? controller.signal : void 0
  })).finally(() => {
    if (timer)
      clearTimeout(timer);
  });
}
function getTmdbInfo(tmdbId, mediaType) {
  return __async(this, null, function* () {
    var _a;
    const endpoint = mediaType === "tv" ? "tv" : "movie";
    const res = yield fetchWithTimeout(
      `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`,
      { headers: { Accept: "application/json" } },
      6e3
    );
    if (!res.ok)
      throw new Error(`TMDB HTTP ${res.status}`);
    const data = yield res.json();
    return {
      title: mediaType === "tv" ? data.name || data.original_name : data.title || data.original_title,
      year: ((mediaType === "tv" ? data.first_air_date : data.release_date) || "").slice(0, 4),
      imdbId: ((_a = data.external_ids) == null ? void 0 : _a.imdb_id) || null
    };
  });
}
function findKeyViaSearch(info, tmdbId, mediaType) {
  return __async(this, null, function* () {
    if (!info.title)
      return null;
    try {
      const typeParam = mediaType === "tv" ? "series" : "movie";
      const res = yield fetchWithTimeout(
        `${BASE_URL}/api/search.php?q=${encodeURIComponent(info.title)}&type=${typeParam}`,
        { headers: __spreadProps(__spreadValues({}, HEADERS), { Accept: "application/json" }) },
        6e3
      );
      if (!res.ok)
        return null;
      const data = yield res.json();
      const items = data.items || [];
      const match = items.find((it) => String(it.tmdb_id) === String(tmdbId)) || (info.imdbId ? items.find((it) => (it.imdb_id || it.imdb) === info.imdbId) : null) || items.find((it) => (it.title || "").toLowerCase() === info.title.toLowerCase());
      return match ? match.key || match.imdb || match.imdb_id : null;
    } catch (e) {
      return null;
    }
  });
}
function decodePlayData(html, pageUrl) {
  return __async(this, null, function* () {
    const scripts = [];
    const re = /<script[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      if (m[1] && m[1].trim())
        scripts.push(m[1]);
    }
    const sPlay = scripts.find((s) => s.includes("__PA_PLAY__"));
    const sUnsealFull = scripts.find((s) => s.includes("_0x"));
    if (!sPlay || !sUnsealFull)
      return null;
    const unsealIdx = sUnsealFull.indexOf("function _0x");
    if (unsealIdx < 0)
      return null;
    const sUnseal = sUnsealFull.slice(unsealIdx);
    const mockWin = {
      __PA_REQUIRE_REFERRER__: false,
      __PA_DEV_OK__: false,
      __PA_SEAL_KEY__: "pa4u-stream-seal-v1",
      __PA_PLAY__: null,
      document: { readyState: "complete", addEventListener: () => {
      } },
      location: {
        href: pageUrl,
        origin: BASE_URL,
        protocol: "https:",
        hostname: "hdplay4u.net"
      },
      navigator: { userAgent: HEADERS["User-Agent"] },
      atob: typeof atob === "function" ? atob : (str) => Buffer.from(str, "base64").toString("binary"),
      btoa: typeof btoa === "function" ? btoa : (str) => Buffer.from(str, "binary").toString("base64"),
      TextEncoder: typeof TextEncoder !== "undefined" ? TextEncoder : void 0,
      TextDecoder: typeof TextDecoder !== "undefined" ? TextDecoder : void 0,
      setTimeout: (fn, ms) => setTimeout(fn, Math.min(ms || 0, 5)),
      clearTimeout: typeof clearTimeout === "function" ? clearTimeout : () => {
      },
      setInterval: () => 0,
      clearInterval: () => {
      }
    };
    mockWin.window = mockWin;
    mockWin.self = mockWin;
    new Function("window", sPlay)(mockWin);
    new Function("window", "self", "document", "location", "navigator", "setTimeout", sUnseal)(
      mockWin,
      mockWin,
      mockWin.document,
      mockWin.location,
      mockWin.navigator,
      mockWin.setTimeout
    );
    for (let i = 0; i < 10; i++) {
      const p = mockWin.__PA_PLAY__;
      if (p && (Array.isArray(p.streams) && p.streams.some((s) => s && s.m3u8_url && s.m3u8_url.startsWith("http")) || p.item && p.item.video_url && p.item.video_url.startsWith("http")))
        break;
      yield new Promise((resolve) => setTimeout(resolve, 5));
    }
    return mockWin.__PA_PLAY__;
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    try {
      const info = yield getTmdbInfo(tmdbId, mediaType);
      let key = info.imdbId;
      if (!key) {
        key = yield findKeyViaSearch(info, tmdbId, mediaType);
      }
      if (!key)
        return [];
      const buildWatchUrl = (k) => mediaType === "tv" && season != null && episode != null ? `${BASE_URL}/watch/${encodeURIComponent(k)}?s=${season}&e=${episode}` : `${BASE_URL}/watch/${encodeURIComponent(k)}`;
      let pageUrl = buildWatchUrl(key);
      let res = yield fetchWithTimeout(pageUrl, { headers: HEADERS }, 8e3);
      if (!res.ok) {
        const altKey = yield findKeyViaSearch(info, tmdbId, mediaType);
        if (!altKey || altKey === key)
          return [];
        pageUrl = buildWatchUrl(altKey);
        res = yield fetchWithTimeout(pageUrl, { headers: HEADERS }, 8e3);
        if (!res.ok)
          return [];
      }
      const html = yield res.text();
      const play = yield decodePlayData(html, pageUrl);
      if (!play)
        return [];
      const out = [];
      const seen = /* @__PURE__ */ new Set();
      const epTag = mediaType === "tv" && season != null && episode != null ? ` S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      const list = Array.isArray(play.streams) ? play.streams : [];
      for (const s of list) {
        const url = s && s.m3u8_url;
        if (!url || seen.has(url))
          continue;
        seen.add(url);
        const langs = Array.isArray(s.languages) && s.languages.length ? s.languages.map((l) => l.name || l.code).join(", ") : "";
        const quals = Array.isArray(s.qualities) && s.qualities.length ? s.qualities[s.qualities.length - 1].label || "Auto" : "Auto";
        const label = s.label || s.print_name || "Stream";
        out.push({
          name: `HDPlay4u${langs ? ` [${langs}]` : ""}`,
          title: `${info.title || "Stream"}${epTag} (${label})`,
          url,
          quality: quals,
          headers: HEADERS,
          provider: "hdplay4u"
        });
      }
      if (out.length === 0 && play.item && play.item.video_url) {
        out.push({
          name: "HDPlay4u",
          title: `${info.title || "Stream"}${epTag}`,
          url: play.item.video_url,
          quality: "Auto",
          headers: HEADERS,
          provider: "hdplay4u"
        });
      }
      return out;
    } catch (e) {
      console.error("[HDPlay4u] Error:", e.message);
      return [];
    }
  });
}
module.exports = { getStreams };
