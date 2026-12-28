/**
 * hicine - Built from src/hicine/
 * Generated: 2026-12-28T04:27:44.695Z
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

// src/hicine/index.js
var HICINE_BASE = "https://hicine.one";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": `${HICINE_BASE}/`,
  "Origin": HICINE_BASE,
  "Accept": "application/json, text/plain, */*"
};
function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, __spreadProps(__spreadValues({}, options), {
    signal: controller ? controller.signal : void 0
  })).finally(() => {
    if (timer)
      clearTimeout(timer);
  });
}
function fetchJson(url, timeoutMs = 3500) {
  return __async(this, null, function* () {
    const res = yield fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
    if (!res.ok)
      throw new Error(`HTTP ${res.status}`);
    return yield res.json();
  });
}
function getTmdbInfo(tmdbId, mediaType) {
  return __async(this, null, function* () {
    var _a;
    const endpoint = mediaType === "tv" ? "tv" : "movie";
    const url = `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`;
    const data = yield fetchJson(url, 3500);
    return {
      title: mediaType === "tv" ? data.name || data.original_name : data.title || data.original_title,
      year: ((mediaType === "tv" ? data.first_air_date : data.release_date) || "").slice(0, 4),
      imdbId: ((_a = data.external_ids) == null ? void 0 : _a.imdb_id) || null
    };
  });
}
function parseSeasonMatches(group, seasonNum) {
  const s = Number(seasonNum);
  if (!s)
    return true;
  if (group.season != null && Number(group.season) === s)
    return true;
  const head = (group.head || "").toLowerCase();
  const sMatch = head.match(/season\s*0*(\d+)|\bs0*(\d+)\b/i);
  if (sMatch) {
    return Number(sMatch[1] || sMatch[2]) === s;
  }
  return false;
}
function resolveOptionUrl(opt) {
  return __async(this, null, function* () {
    try {
      if (opt.k) {
        const goRes = yield fetchWithTimeout(`${HICINE_BASE}/hapi/go?k=${encodeURIComponent(opt.k)}`, {
          headers: HEADERS,
          redirect: "manual"
        }, 3e3);
        const loc = goRes.headers.get("location");
        if (loc && loc.startsWith("http"))
          return loc;
      }
      if (opt.ks) {
        const st = yield fetchJson(`${HICINE_BASE}/hapi/stream?k=${encodeURIComponent(opt.ks)}`, 3e3);
        if (st && st.gw && st.t) {
          return `${st.gw.replace(/\/$/, "")}/?t=${encodeURIComponent(st.t)}`;
        }
      }
    } catch (e) {
    }
    return null;
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    try {
      const info = yield getTmdbInfo(tmdbId, mediaType);
      if (!info.title)
        return [];
      const searchRes = yield fetchJson(`${HICINE_BASE}/hapi/search?q=${encodeURIComponent(info.title)}`, 4e3);
      const items = searchRes.items || [];
      if (items.length === 0)
        return [];
      const targetKind = mediaType === "tv" ? "series" : "movie";
      let match = null;
      if (info.imdbId) {
        match = items.find((it) => it.imdb === info.imdbId && (!it.kind || it.kind === targetKind)) || items.find((it) => it.imdb === info.imdbId);
      }
      if (!match) {
        const normTitle = info.title.toLowerCase().replace(/[^a-z0-9]/g, "");
        match = items.find((it) => {
          const itNorm = (it.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          const kindOk = !it.kind || it.kind === targetKind;
          const yearOk = !info.year || !it.year || String(it.year) === String(info.year);
          return kindOk && yearOk && (itNorm === normTitle || itNorm.includes(normTitle));
        }) || items.find((it) => !it.kind || it.kind === targetKind) || items[0];
      }
      if (!match || !match.id)
        return [];
      const titleData = yield fetchJson(`${HICINE_BASE}/hapi/t?c=${encodeURIComponent(match.id)}`, 4e3);
      let groups = titleData.groups || [];
      if (mediaType === "tv" && season != null) {
        const seasonGroups = groups.filter((g) => parseSeasonMatches(g, season));
        if (seasonGroups.length > 0)
          groups = seasonGroups;
      }
      if (groups.length === 0)
        return [];
      const groupResults = yield Promise.all(
        groups.slice(0, 4).map((group) => __async(this, null, function* () {
          try {
            const gData = yield fetchJson(`${HICINE_BASE}/hapi/g?k=${encodeURIComponent(group.k)}`, 3500);
            const gItems = gData.items || [];
            let targetItem = null;
            if (mediaType === "tv" && episode != null) {
              targetItem = gItems.find((it) => Number(it.ep) === Number(episode));
            } else {
              targetItem = gItems.find((it) => it.ep === null) || gItems[0];
            }
            if (!targetItem || !targetItem.hosts)
              return [];
            const hosts = targetItem.hosts.filter((h) => h && h.k).slice(0, 2);
            const hostStreams = yield Promise.all(hosts.map((host) => __async(this, null, function* () {
              try {
                const dlData = yield fetchJson(`${HICINE_BASE}/hapi/dl?k=${encodeURIComponent(host.k)}`, 3500);
                const options = (dlData.options || []).slice(0, 2);
                const resolved = yield Promise.all(options.map((opt) => __async(this, null, function* () {
                  const url = yield resolveOptionUrl(opt);
                  if (!url)
                    return null;
                  const quality = group.quality || "HD";
                  const sizeStr = dlData.size || group.size || "";
                  const serverLabel = opt.name || host.name || "Direct";
                  return {
                    name: `HiCine - ${serverLabel}`,
                    title: `${info.title}${mediaType === "tv" ? ` S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : ""} [${quality}]${sizeStr ? ` (${sizeStr})` : ""}`,
                    url,
                    quality,
                    size: sizeStr || void 0,
                    provider: "hicine"
                  };
                })));
                return resolved.filter(Boolean);
              } catch (e) {
                return [];
              }
            })));
            return hostStreams.flat();
          } catch (e) {
            return [];
          }
        }))
      );
      const seen = /* @__PURE__ */ new Set();
      return groupResults.flat().filter((s) => {
        if (!s.url || seen.has(s.url))
          return false;
        seen.add(s.url);
        return true;
      });
    } catch (e) {
      console.error("[HiCine] Error:", e.message);
      return [];
    }
  });
}
module.exports = { getStreams };
