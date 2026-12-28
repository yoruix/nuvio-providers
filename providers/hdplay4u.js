/**
 * hdplay4u - Built from src/hdplay4u/
 * Generated: 2026-12-28T07:38:36.197Z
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
  if (languages.length === 0 && audioType === "Dual Audio") {
    languages.push("English", "Hindi");
  }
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
  const language = languages.length > 0 ? languages.join(", ") : meta.audioType || "";
  return {
    name,
    title: lines.join("\n"),
    quality,
    language
  };
}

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
var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function polyfillAtob(str) {
  const clean = String(str).replace(/[\r\n\s=]/g, "");
  let out = "";
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = B64_CHARS.indexOf(clean[i]);
    const c2 = B64_CHARS.indexOf(clean[i + 1]);
    const c3 = i + 2 < clean.length ? B64_CHARS.indexOf(clean[i + 2]) : -1;
    const c4 = i + 3 < clean.length ? B64_CHARS.indexOf(clean[i + 3]) : -1;
    if (c1 < 0 || c2 < 0)
      break;
    out += String.fromCharCode(c1 << 2 | c2 >> 4);
    if (c3 >= 0)
      out += String.fromCharCode((c2 & 15) << 4 | c3 >> 2);
    if (c4 >= 0)
      out += String.fromCharCode((c3 & 3) << 6 | c4);
  }
  return out;
}
function polyfillBtoa(str) {
  const s = String(str);
  let out = "";
  for (let i = 0; i < s.length; i += 3) {
    const b1 = s.charCodeAt(i) & 255;
    const has2 = i + 1 < s.length;
    const has3 = i + 2 < s.length;
    const b2 = has2 ? s.charCodeAt(i + 1) & 255 : 0;
    const b3 = has3 ? s.charCodeAt(i + 2) & 255 : 0;
    out += B64_CHARS[b1 >> 2];
    out += B64_CHARS[(b1 & 3) << 4 | b2 >> 4];
    out += has2 ? B64_CHARS[(b2 & 15) << 2 | b3 >> 6] : "=";
    out += has3 ? B64_CHARS[b3 & 63] : "=";
  }
  return out;
}
var PolyfillTextEncoder = class {
  encode(str) {
    const s = unescape(encodeURIComponent(String(str)));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++)
      arr[i] = s.charCodeAt(i);
    return arr;
  }
};
var PolyfillTextDecoder = class {
  decode(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++)
      s += String.fromCharCode(bytes[i]);
    try {
      return decodeURIComponent(escape(s));
    } catch (e) {
      return s;
    }
  }
};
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
    const _atob = typeof atob === "function" ? atob : polyfillAtob;
    const _btoa = typeof btoa === "function" ? btoa : polyfillBtoa;
    const _TextEncoder = typeof TextEncoder !== "undefined" ? TextEncoder : PolyfillTextEncoder;
    const _TextDecoder = typeof TextDecoder !== "undefined" ? TextDecoder : PolyfillTextDecoder;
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
      atob: _atob,
      btoa: _btoa,
      TextEncoder: _TextEncoder,
      TextDecoder: _TextDecoder,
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
    new Function("window", "self", "document", "location", "navigator", "setTimeout", "atob", "btoa", "TextEncoder", "TextDecoder", sUnseal)(
      mockWin,
      mockWin,
      mockWin.document,
      mockWin.location,
      mockWin.navigator,
      mockWin.setTimeout,
      _atob,
      _btoa,
      _TextEncoder,
      _TextDecoder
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
      const epTag = mediaType === "tv" && season != null && episode != null ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      const appendM3u8Hint = (rawUrl) => {
        if (!rawUrl || /\.m3u8(\?|$)/i.test(rawUrl))
          return rawUrl;
        return rawUrl + (rawUrl.includes("?") ? "&" : "?") + "ext=.m3u8";
      };
      const list = Array.isArray(play.streams) ? play.streams : [];
      for (const s of list) {
        const url = s && s.m3u8_url;
        if (!url || seen.has(url))
          continue;
        seen.add(url);
        const langMap = { en: "English", eng: "English", hi: "Hindi", hin: "Hindi", ta: "Tamil", tam: "Tamil", te: "Telugu", tel: "Telugu", ml: "Malayalam", mal: "Malayalam", kn: "Kannada", kan: "Kannada", ja: "Japanese", jpn: "Japanese", ko: "Korean", kor: "Korean", pa: "Punjabi", bn: "Bengali", mr: "Marathi" };
        const langs = Array.isArray(s.languages) && s.languages.length ? s.languages.map((l) => {
          const raw = (l.name || l.code || "").trim();
          return langMap[raw.toLowerCase()] || raw;
        }).filter(Boolean) : [];
        const quals = Array.isArray(s.qualities) && s.qualities.length ? s.qualities[s.qualities.length - 1].label || "1080p" : "1080p";
        const label = s.label || s.print_name || "HLS";
        const formatted = formatEclipsiaStream({
          provider: "HDPlay4u",
          quality: quals,
          server: label,
          rawText: `${label} ${quals}`,
          languages: langs,
          epTag,
          headerMode: "server"
        });
        out.push({
          name: formatted.name,
          title: formatted.title,
          url: appendM3u8Hint(url),
          quality: quals,
          language: formatted.language || void 0,
          type: "m3u8",
          headers: HEADERS,
          provider: "hdplay4u"
        });
      }
      if (out.length === 0 && play.item && play.item.video_url) {
        const formatted = formatEclipsiaStream({
          provider: "HDPlay4u",
          quality: "1080p",
          server: "HLS",
          epTag,
          headerMode: "server"
        });
        out.push({
          name: formatted.name,
          title: formatted.title,
          url: appendM3u8Hint(play.item.video_url),
          quality: "Auto",
          language: formatted.language || void 0,
          type: "m3u8",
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
