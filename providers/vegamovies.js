/**
 * vegamovies - Built from src/vegamovies/
 * Generated: 2026-12-28T04:44:00.157Z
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

// src/utils/streamFormatter.js
function normalizeServerName(raw) {
  if (!raw)
    return "";
  let s = String(raw).trim();
  s = s.replace(/\[[^\]]*\]/g, "").trim();
  s = s.replace(/^HubCloud\s*[-–—]?\s*/i, "").trim();
  s = s.replace(/^Hblinks\s*/i, "").trim();
  s = s.replace(/\s+Hblinks$/i, "").trim();
  if (/^direct\s*r2$/i.test(s) || /^r2$/i.test(s))
    return "Direct";
  if (/^pixeldrain$/i.test(s))
    return "PixelDrain";
  if (/^zipdisk(\s*server)?$/i.test(s))
    return "ZipDisk";
  if (/^fslv2$/i.test(s))
    return "FSLv2";
  if (/^fsl(\s*server)?$/i.test(s))
    return "FSL";
  if (/^mega(\s*server)?$/i.test(s))
    return "Mega";
  if (/^s3(\s*server)?$/i.test(s))
    return "S3";
  if (/^10gbps$/i.test(s))
    return "10Gbps";
  if (/^buzzserver$/i.test(s))
    return "BuzzServer";
  if (/^google\s*drive$/i.test(s) || /^gdrive$/i.test(s))
    return "GDrive";
  if (/^vidstack\s*hubstream$/i.test(s))
    return "Hubstream";
  if (/^gdflix$/i.test(s))
    return "GDFlix";
  if (/^vcloud$/i.test(s))
    return "VCloud";
  if (!s)
    return "HubCloud";
  return s;
}
function normalizeQuality(q, rawText = "") {
  const str = String(q || "").trim();
  if (/2160|4k|uhd/i.test(str))
    return "2160p";
  if (/1080/i.test(str))
    return "1080p";
  if (/720/i.test(str))
    return "720p";
  if (/480/i.test(str))
    return "480p";
  if (/360/i.test(str))
    return "360p";
  if (rawText) {
    if (/\b2160p\b|\b4k\b|\buhd\b/i.test(rawText))
      return "2160p";
    if (/\b1080p\b/i.test(rawText))
      return "1080p";
    if (/\b720p\b/i.test(rawText))
      return "720p";
    if (/\b480p\b/i.test(rawText))
      return "480p";
  }
  if (/^\d{3,4}$/.test(str))
    return `${str}p`;
  return str || "HD";
}
function parseReleaseMetadata(rawText = "") {
  const text = String(rawText || "").replace(/_/g, " ").replace(new RegExp("(?<!\\d)\\.", "g"), " ").replace(/\.(?!\d)/g, " ");
  const langPatterns = [
    ["English", /\b(eng|english)\b/i],
    ["Hindi", /\b(hin|hindi)\b/i],
    ["Tamil", /\b(tam|tamil)\b/i],
    ["Telugu", /\b(tel|telugu)\b/i],
    ["Malayalam", /\b(mal|malayalam)\b/i],
    ["Kannada", /\b(kan|kannada)\b/i],
    ["Punjabi", /\b(pun|punjabi)\b/i],
    ["Bengali", /\b(ben|bengali)\b/i],
    ["Marathi", /\b(mar|marathi)\b/i],
    ["Japanese", /\b(jap|jpn|japanese)\b/i],
    ["Korean", /\b(kor|korean)\b/i],
    ["Chinese", /\b(chi|zho|chinese)\b/i],
    ["Spanish", /\b(spa|spanish)\b/i],
    ["French", /\b(fre|fra|french)\b/i],
    ["German", /\b(ger|deu|german)\b/i],
    ["Italian", /\b(ita|italian)\b/i],
    ["Russian", /\b(rus|russian)\b/i]
  ];
  const languages = [];
  for (const [label, re] of langPatterns) {
    if (re.test(text))
      languages.push(label);
  }
  let audioType = "";
  if (/\bmulti[\s-]?audio\b/i.test(text))
    audioType = "Multi Audio";
  else if (/\bdual[\s-]?audio\b/i.test(text))
    audioType = "Dual Audio";
  let source = "";
  if (/\bblu[\s-]?ray\b|\bbdrip\b|\bbrrip\b/i.test(text))
    source = "Blu-ray";
  else if (/\bweb[\s-]?dl\b/i.test(text))
    source = "WEB-DL";
  else if (/\bweb[\s-]?rip\b/i.test(text))
    source = "WEBRip";
  else if (/\bhd[\s-]?rip\b/i.test(text))
    source = "HDRip";
  else if (/\bhdtv\b/i.test(text))
    source = "HDTV";
  else if (/\bdvdrip\b/i.test(text))
    source = "DVDRip";
  else if (/\bhdcam\b|\bcamrip\b|\bcam\b/i.test(text))
    source = "CAM";
  else if (/\bhdts\b|\btelesync\b/i.test(text))
    source = "TS";
  const remux = /\bremux\b/i.test(text);
  const bitrateMatch = text.match(/\b(\d+(?:\.\d+)?\s*Mbps)\b/i);
  const bitrate = bitrateMatch ? bitrateMatch[1].replace(/\s+/g, " ") : "";
  let bitDepth = "";
  if (/\b10[\s-]?bit\b/i.test(text))
    bitDepth = "10Bit";
  else if (/\b8[\s-]?bit\b/i.test(text))
    bitDepth = "8Bit";
  const hdr = [];
  if (/\b(dv|dolby\s*vision|dovi)\b/i.test(text))
    hdr.push("DV");
  if (/\bhdr10\+/i.test(text))
    hdr.push("HDR10+");
  else if (/\bhdr10\b/i.test(text))
    hdr.push("HDR10");
  else if (/\bhdr\b/i.test(text))
    hdr.push("HDR");
  if (/\bhlg\b/i.test(text))
    hdr.push("HLG");
  let videoCodec = "";
  if (/\b(h\s*265|x265|hevc)\b/i.test(text))
    videoCodec = "H.265";
  else if (/\b(h\s*264|x264|avc)\b/i.test(text))
    videoCodec = "H.264";
  else if (/\bav1\b/i.test(text))
    videoCodec = "AV1";
  else if (/\bvp9\b/i.test(text))
    videoCodec = "VP9";
  const audioParts = [];
  const hasAtmos = /\batmos\b/i.test(text);
  if (/\btruehd\s*7\s*1\b/i.test(text))
    audioParts.push("TrueHD 7.1");
  else if (/\btruehd\b/i.test(text))
    audioParts.push("TrueHD");
  if (/\b(ddp|dd\+|eac3)\s*5\s*1\b/i.test(text))
    audioParts.unshift("DDP 5.1");
  else if (/\b(ddp|dd\+|eac3)\b/i.test(text))
    audioParts.unshift("DDP");
  else if (/\b(dd|ac3)\s*5\s*1\b/i.test(text))
    audioParts.unshift("DD 5.1");
  else if (/\b(dd|ac3)\b/i.test(text))
    audioParts.unshift("DD");
  if (/\bdts[\s-]?hd\s*ma\b/i.test(text))
    audioParts.push("DTS-HD MA");
  else if (/\bdts[\s:]?x\b/i.test(text))
    audioParts.push("DTS:X");
  else if (/\bdts\b/i.test(text))
    audioParts.push("DTS");
  if (audioParts.length === 0) {
    if (/\baac\b/i.test(text))
      audioParts.push("AAC");
    else if (/\bflac\b/i.test(text))
      audioParts.push("FLAC");
    else if (/\bopus\b/i.test(text))
      audioParts.push("Opus");
    else if (/\bmp3\b/i.test(text))
      audioParts.push("MP3");
  }
  let audioCodec = audioParts.join(" + ");
  if (hasAtmos) {
    audioCodec = audioCodec ? `${audioCodec} Atmos` : "Atmos";
  }
  return {
    languages,
    audioType,
    source,
    remux,
    bitrate,
    bitDepth,
    hdr,
    videoCodec,
    audioCodec
  };
}
function formatEclipsiaStream(opts) {
  const provider = opts.provider || "Stream";
  const quality = normalizeQuality(opts.quality, opts.rawText);
  const server = normalizeServerName(opts.server);
  const size = opts.size && !/^unknown$/i.test(String(opts.size).trim()) ? String(opts.size).trim() : "";
  const headerMode = opts.headerMode || "size";
  const meta = parseReleaseMetadata(opts.rawText || "");
  const languages = opts.languages && opts.languages.length > 0 ? opts.languages : meta.languages;
  let nameParts;
  if (headerMode === "server-first") {
    nameParts = [provider, server || "Direct", quality];
  } else if (headerMode === "server") {
    nameParts = [provider, quality, server || size];
  } else {
    nameParts = [provider, quality, size || server];
  }
  const name = nameParts.filter(Boolean).join(" \u2022 ");
  const resDisplay = headerMode === "size" ? quality.toUpperCase() : quality;
  const sizeInBody = headerMode !== "size" || !size ? size : "";
  const serverInBody = headerMode === "size" ? server : "";
  const line1Parts = [resDisplay, ...languages];
  if (sizeInBody && headerMode !== "size")
    line1Parts.push(sizeInBody);
  if (opts.epTag)
    line1Parts.push(opts.epTag.trim());
  const line2Parts = [];
  if (meta.source)
    line2Parts.push(meta.source);
  if (meta.remux)
    line2Parts.push("REMUX");
  if (serverInBody)
    line2Parts.push(serverInBody);
  if (meta.bitrate)
    line2Parts.push(meta.bitrate);
  const line3Parts = [];
  if (meta.bitDepth)
    line3Parts.push(meta.bitDepth);
  if (meta.hdr.length > 0)
    line3Parts.push(...meta.hdr);
  if (meta.videoCodec)
    line3Parts.push(meta.videoCodec);
  if (meta.audioCodec)
    line3Parts.push(meta.audioCodec);
  if (meta.audioType)
    line3Parts.push(meta.audioType);
  const lines = [
    line1Parts.filter(Boolean).join(" \u2022 "),
    line2Parts.filter(Boolean).join(" \u2022 "),
    line3Parts.filter(Boolean).join(" \u2022 ")
  ].filter(Boolean);
  return {
    name,
    title: lines.join("\n"),
    quality
  };
}

// src/vegamovies/index.js
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var FALLBACK_DOMAIN = "https://vegamoviez.im";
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
      year: ((mediaType === "tv" ? data.first_air_date : data.release_date) || "").slice(0, 4),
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
          out.push({ server, quality, url: href, size, fileName: header });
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
      const results = yield Promise.all(uniqueItems.map((it) => __async(this, null, function* () {
        let items;
        if (/nexdrive/i.test(it.href))
          items = yield resolveNexdrive(it.href, postUrl, mediaType, episode, it.quality);
        else if (/fastdl/i.test(it.href))
          items = yield extractFastdl(it.href, postUrl, it.quality);
        else if (/gdflix|gdlink/i.test(it.href))
          items = [{ server: "GDFlix", quality: it.quality, url: it.href, size: "" }];
        else
          items = yield extractHubCloudOrVcloud(it.href, postUrl, it.quality);
        return (items || []).map((r) => __spreadProps(__spreadValues({}, r), { ctx: it.ctx }));
      })));
      const epTag = mediaType === "tv" && season != null && episode != null ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      const seen = /* @__PURE__ */ new Set();
      return results.flat().filter((r) => {
        if (!r || !r.url || seen.has(r.url))
          return false;
        seen.add(r.url);
        return true;
      }).map((r) => {
        const formatted = formatEclipsiaStream({
          provider: "VegaMovies",
          quality: r.quality,
          server: r.server,
          size: r.size || "",
          rawText: `${r.fileName || ""} ${r.ctx || ""}`,
          epTag,
          headerMode: "server"
        });
        return {
          name: formatted.name,
          title: formatted.title,
          url: r.url,
          quality: formatted.quality,
          size: r.size || void 0,
          provider: "vegamovies"
        };
      });
    } catch (e) {
      console.error("[VegaMovies] Error:", e.message);
      return [];
    }
  });
}
module.exports = { getStreams };
