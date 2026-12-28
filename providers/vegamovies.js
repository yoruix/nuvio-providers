/**
 * vegamovies - Built from src/vegamovies/
 * Generated: 2026-12-28T04:00:45.884Z
 */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __getProtoOf = Object.getPrototypeOf;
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
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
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

// src/vegamovies/index.js
var import_cheerio_without_node_native = __toESM(require("cheerio-without-node-native"));
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var FALLBACK_DOMAIN = "https://vegamoviez.im";
var VEGAPLAY_BASE = "https://vegaplay.im";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
};
var cachedDomain = null;
var cachedAt = 0;
function fetchWithTimeout(url, options = {}, timeoutMs = 5e3) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, __spreadProps(__spreadValues({}, options), {
    signal: controller ? controller.signal : void 0
  })).finally(() => {
    if (timer)
      clearTimeout(timer);
  });
}
function getDomain() {
  return __async(this, null, function* () {
    if (cachedDomain && Date.now() - cachedAt < 36e5)
      return cachedDomain;
    try {
      const res = yield fetchWithTimeout(DOMAINS_URL, { headers: { "User-Agent": "Mozilla/5.0" } }, 3500);
      if (res.ok) {
        const data = yield res.json();
        if (data.vegamovies) {
          cachedDomain = data.vegamovies.replace(/\/$/, "");
          cachedAt = Date.now();
          return cachedDomain;
        }
      }
    } catch (e) {
    }
    return FALLBACK_DOMAIN;
  });
}
function getTmdbInfo(tmdbId, mediaType) {
  return __async(this, null, function* () {
    var _a;
    const endpoint = mediaType === "tv" ? "tv" : "movie";
    const res = yield fetchWithTimeout(
      `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`,
      { headers: { Accept: "application/json" } },
      4500
    );
    const data = yield res.json();
    return {
      title: mediaType === "tv" ? data.name || data.original_name : data.title || data.original_title,
      year: (mediaType === "tv" ? data.first_air_date : data.release_date || "").slice(0, 4),
      imdbId: ((_a = data.external_ids) == null ? void 0 : _a.imdb_id) || null
    };
  });
}
function detectQuality(text, fallback = "1080p") {
  if (!text)
    return fallback;
  if (/2160p|4k/i.test(text))
    return "2160p";
  const m = text.match(/\b(1080|720|480|360)p?\b/i);
  return m ? `${m[1]}p` : fallback;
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
      location: { href: pageUrl, origin: VEGAPLAY_BASE, protocol: "https:", hostname: "vegaplay.im" },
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
    try {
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
    } catch (e) {
      return null;
    }
    return mockWin.__PA_PLAY__;
  });
}
function extractVegaPlay(info, mediaType, season, episode, referer) {
  return __async(this, null, function* () {
    if (!info.imdbId)
      return [];
    try {
      const pageUrl = mediaType === "tv" && season != null && episode != null ? `${VEGAPLAY_BASE}/watch/${encodeURIComponent(info.imdbId)}?s=${season}&e=${episode}` : `${VEGAPLAY_BASE}/watch/${encodeURIComponent(info.imdbId)}`;
      const res = yield fetchWithTimeout(pageUrl, {
        headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer || `${FALLBACK_DOMAIN}/` })
      }, 5e3);
      if (!res.ok)
        return [];
      const html = yield res.text();
      const play = yield decodePlayData(html, pageUrl);
      if (!play)
        return [];
      const out = [];
      const list = Array.isArray(play.streams) ? play.streams : [];
      for (const s of list) {
        const url = s && s.m3u8_url;
        if (!url)
          continue;
        const langs = Array.isArray(s.languages) && s.languages.length ? s.languages.map((l) => l.name || l.code).join(", ") : "";
        const quality = (Array.isArray(s.qualities) && s.qualities.length ? s.qualities[s.qualities.length - 1].label : null) || "1080p";
        const label = s.label || s.print_name || "VegaPlay";
        out.push({
          server: `VegaPlay${langs ? ` [${langs}]` : ""}`,
          quality,
          url,
          size: "",
          label,
          headers: { "User-Agent": HEADERS["User-Agent"], Referer: `${VEGAPLAY_BASE}/`, Origin: VEGAPLAY_BASE }
        });
      }
      if (out.length === 0 && play.item && play.item.video_url) {
        out.push({
          server: "VegaPlay",
          quality: "Auto",
          url: play.item.video_url,
          size: "",
          headers: { "User-Agent": HEADERS["User-Agent"], Referer: `${VEGAPLAY_BASE}/`, Origin: VEGAPLAY_BASE }
        });
      }
      return out;
    } catch (e) {
      return [];
    }
  });
}
function extractFastdl(url, referer, qualityHint) {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(url, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 4500);
      if (!res.ok)
        return [];
      const html = yield res.text();
      const m = html.match(/var\s+reurl\s*=\s*["']([^"']+)["']/);
      if (!m || !m[1])
        return [];
      let directUrl = m[1];
      const linkIdx = directUrl.indexOf("link=");
      if (linkIdx !== -1) {
        const inner = directUrl.slice(linkIdx + 5);
        if (inner.startsWith("http"))
          directUrl = inner;
      }
      return [{ server: "G-Direct", quality: qualityHint || "1080p", url: directUrl, size: "" }];
    } catch (e) {
      return [];
    }
  });
}
function extractHubCloudOrVcloud(url, referer, qualityHint) {
  return __async(this, null, function* () {
    try {
      let currentUrl = url.replace("hubcloud.ink", "hubcloud.dad");
      const res = yield fetchWithTimeout(currentUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 4500);
      if (res.status === 403)
        return [];
      let html = yield res.text();
      if (html.includes("Just a moment..."))
        return [];
      if (!currentUrl.includes("hubcloud.php")) {
        const $first = import_cheerio_without_node_native.default.load(html);
        let nextHref = $first("#download").attr("href");
        if (!nextHref) {
          const m = html.match(/var url = '([^']*)'/);
          if (m)
            nextHref = m[1];
        }
        if (nextHref) {
          if (!nextHref.startsWith("http")) {
            const u = new URL(currentUrl);
            nextHref = `${u.protocol}//${u.hostname}/${nextHref.replace(/^\//, "")}`;
          }
          const res2 = yield fetchWithTimeout(nextHref, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: currentUrl }) }, 4500);
          if (res2.status === 403)
            return [];
          html = yield res2.text();
        }
      }
      const $ = import_cheerio_without_node_native.default.load(html);
      const size = $("i#size").text().trim();
      const header = $("div.card-header").text().trim();
      const qMatch = header.match(/(\d{3,4})[pP]/);
      const quality = qMatch ? `${qMatch[1]}p` : qualityHint || "1080p";
      const out = [];
      $("a.btn").each((i, el) => {
        const href = $(el).attr("href");
        const text = $(el).text().toLowerCase();
        if (!href || !href.startsWith("http"))
          return;
        if (text.includes("download file") || text.includes("fsl") || text.includes("s3") || text.includes("mega") || href.includes("r2.dev") || href.includes("workers.dev") || href.includes("r2.cloudflarestorage")) {
          let server = "VCloud";
          if (href.includes("r2.dev") || href.includes("r2.cloudflarestorage"))
            server = "Direct R2";
          else if (href.includes("workers.dev"))
            server = "ZipDisk";
          else if (text.includes("fsl"))
            server = "FSL";
          else if (text.includes("s3"))
            server = "S3";
          out.push({ server, quality, url: href, size });
        }
      });
      return out;
    } catch (e) {
      return [];
    }
  });
}
function resolveNexdrive(url, referer, mediaType, episode, qualityHint) {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(url, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 4500);
      if (!res.ok)
        return [];
      const html = yield res.text();
      const $ = import_cheerio_without_node_native.default.load(html);
      let targets = [];
      if (mediaType === "tv" && episode != null) {
        const epNum = Number(episode);
        const epRe = new RegExp(`(?:Episodes?|Ep)\\s*:?\\s*0?${epNum}(?!\\d)`, "i");
        $("h3, h4, h5, strong, b").each((i, el) => {
          const txt = $(el).text().trim();
          if (epRe.test(txt)) {
            let next = $(el).next();
            while (next.length && !/^h[1-6]$/i.test(next.get(0).tagName)) {
              next.find("a[href]").each((j, a) => {
                const href = $(a).attr("href");
                if (href && /fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(href)) {
                  targets.push(href);
                }
              });
              next = next.next();
            }
          }
        });
      }
      if (targets.length === 0) {
        targets = $("a[href]").map((i, el) => $(el).attr("href")).get().filter((h) => h && /fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(h));
      }
      const uniqueTargets = [...new Set(targets)].slice(0, 4);
      const extracted = yield Promise.all(uniqueTargets.map((t) => {
        if (/fastdl/i.test(t))
          return extractFastdl(t, url, qualityHint);
        if (/gdflix|gdlink/i.test(t))
          return Promise.resolve([{ server: "GDFlix", quality: qualityHint || "1080p", url: t, size: "" }]);
        return extractHubCloudOrVcloud(t, url, qualityHint);
      }));
      return extracted.flat();
    } catch (e) {
      return [];
    }
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    try {
      const [domain, info] = yield Promise.all([getDomain(), getTmdbInfo(tmdbId, mediaType)]);
      if (!info.title)
        return [];
      const vegaPlayPromise = extractVegaPlay(info, mediaType, season, episode, `${domain}/`);
      const postPromise = (() => __async(this, null, function* () {
        const query = info.imdbId || info.title;
        let searchRes = yield fetchWithTimeout(
          `${domain}/ts-search.php?q=${encodeURIComponent(query)}&query_by=post_title,category&per_page=15`,
          { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) },
          5e3
        );
        let searchData = searchRes.ok ? yield searchRes.json() : { hits: [] };
        if ((!searchData.hits || searchData.hits.length === 0) && info.imdbId) {
          searchRes = yield fetchWithTimeout(
            `${domain}/ts-search.php?q=${encodeURIComponent(info.title)}&query_by=post_title,category&per_page=15`,
            { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) },
            5e3
          );
          searchData = searchRes.ok ? yield searchRes.json() : { hits: [] };
        }
        const docs = (searchData.hits || []).map((h) => h.document).filter(Boolean);
        if (docs.length === 0)
          return [];
        let match = null;
        if (info.imdbId) {
          const imdbMatches = docs.filter((d) => d.imdb_id === info.imdbId);
          if (mediaType === "tv" && season != null && imdbMatches.length > 1) {
            const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, "i");
            match = imdbMatches.find((d) => sRe.test(d.post_title || "") || sRe.test(d.permalink || ""));
          }
          if (!match)
            match = imdbMatches[0];
        }
        if (!match) {
          const norm = info.title.toLowerCase().replace(/[^a-z0-9]/g, "");
          match = docs.find((d) => (d.post_title || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(norm)) || docs[0];
        }
        if (!match || !match.permalink)
          return [];
        const postUrl = match.permalink.startsWith("http") ? match.permalink : `${domain}${match.permalink}`;
        const postRes = yield fetchWithTimeout(postUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) }, 5e3);
        if (!postRes.ok)
          return [];
        const postHtml = yield postRes.text();
        const $ = import_cheerio_without_node_native.default.load(postHtml);
        const linkItems = [];
        $("a[href]").each((i, el) => {
          const href = $(el).attr("href");
          if (!href || !/nexdrive|fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(href))
            return;
          const text = $(el).text().trim();
          if (/batch|zip/i.test(text))
            return;
          const ctx = $(el).closest("p, div, h3, h4, h5").prev("h3, h4, h5, p").text() + " " + $(el).closest("p, div").text() + " " + text;
          const quality = detectQuality(ctx, "1080p");
          linkItems.push({ href, quality, ctx });
        });
        let filtered = linkItems;
        if (mediaType === "tv" && season != null) {
          const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, "i");
          const sFiltered = linkItems.filter((it) => sRe.test(it.ctx));
          if (sFiltered.length > 0)
            filtered = sFiltered;
        }
        const seenHref = /* @__PURE__ */ new Set();
        const uniqueItems = filtered.filter((it) => {
          if (seenHref.has(it.href))
            return false;
          seenHref.add(it.href);
          return true;
        }).slice(0, 6);
        const results = yield Promise.all(uniqueItems.map((it) => {
          if (/nexdrive/i.test(it.href))
            return resolveNexdrive(it.href, postUrl, mediaType, episode, it.quality);
          if (/fastdl/i.test(it.href))
            return extractFastdl(it.href, postUrl, it.quality);
          if (/gdflix|gdlink/i.test(it.href))
            return Promise.resolve([{ server: "GDFlix", quality: it.quality, url: it.href, size: "" }]);
          return extractHubCloudOrVcloud(it.href, postUrl, it.quality);
        }));
        return results.flat();
      }))().catch(() => []);
      const [postStreams, vegaStreams] = yield Promise.all([postPromise, vegaPlayPromise]);
      const combined = [...postStreams, ...vegaStreams];
      const epTag = mediaType === "tv" && season != null && episode != null ? ` S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      const seen = /* @__PURE__ */ new Set();
      return combined.filter((r) => {
        if (!r || !r.url || seen.has(r.url))
          return false;
        seen.add(r.url);
        return true;
      }).map((r) => ({
        name: `VegaMovies - ${r.server}`,
        title: `${info.title}${epTag} [${r.quality}]${r.size ? ` (${r.size})` : ""}`,
        url: r.url,
        quality: r.quality,
        size: r.size || void 0,
        headers: r.headers || void 0,
        provider: "vegamovies"
      }));
    } catch (e) {
      console.error("[VegaMovies] Error:", e.message);
      return [];
    }
  });
}
module.exports = { getStreams };
