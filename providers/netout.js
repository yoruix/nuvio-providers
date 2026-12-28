/**
 * netout - Built from src/netout/
 * Generated: 2026-12-28T07:38:36.210Z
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
        const audioLangMatches = m3u8Text.match(/#EXT-X-MEDIA:[^\n]*TYPE=AUDIO[^\n]*/gi) || [];
        const audioLangText = audioLangMatches.map((l) => {
          const nameM = l.match(/NAME="([^"]+)"/i);
          const langM = l.match(/LANGUAGE="([^"]+)"/i);
          return `${nameM ? nameM[1] : ""} ${langM ? langM[1] : ""}`;
        }).join(" ");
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
          const formatted = formatEclipsiaStream({
            provider: "NetOut",
            quality: bestQ,
            server: srv.label,
            rawText: `HLS Multi Audio ${audioLangText}`,
            epTag: epTag.trim(),
            headerMode: "server"
          });
          return [{
            name: formatted.name,
            title: formatted.title,
            url: finalUrl,
            quality: bestQ,
            language: formatted.language || void 0,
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
        }).map((v) => {
          const formatted = formatEclipsiaStream({
            provider: "NetOut",
            quality: v.quality,
            server: srv.label,
            rawText: "HLS",
            epTag: epTag.trim(),
            headerMode: "server"
          });
          return {
            name: formatted.name,
            title: formatted.title,
            url: v.url,
            quality: v.quality,
            language: formatted.language || void 0,
            headers: STREAM_HEADERS,
            provider: "netout"
          };
        });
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
