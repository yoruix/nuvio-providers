/**
 * hicine - Built from src/hicine/
 * Generated: 2026-12-29T10:39:49.462Z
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
function fetchJson(url, timeoutMs = 4500, retry429 = false) {
  return __async(this, null, function* () {
    const res = yield fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
    if (res.status === 429 && retry429) {
      yield new Promise((r) => setTimeout(r, 700));
      const res2 = yield fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
      if (!res2.ok)
        throw new Error(`HTTP ${res2.status}`);
      return yield res2.json();
    }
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
function itemMatchesSeason(it, seasonNum) {
  const s = Number(seasonNum);
  if (!s || it.season == null)
    return false;
  const raw = String(it.season).trim();
  if (raw === String(s))
    return true;
  const range = raw.match(/^(\d+)\s*[-–]\s*(\d+)$/);
  if (range)
    return s >= Number(range[1]) && s <= Number(range[2]);
  return false;
}
function normalizeStreamUrl(url) {
  if (!url)
    return url;
  if (/pixeldrain\.[a-z]+\/u\//i.test(url)) {
    return url.replace(/\/u\//i, "/api/file/");
  }
  return url;
}
function resolveOptionUrl(opt) {
  return __async(this, null, function* () {
    try {
      if (opt.k) {
        const goRes = yield fetchWithTimeout(`${HICINE_BASE}/hapi/go?k=${encodeURIComponent(opt.k)}`, {
          headers: HEADERS,
          redirect: "manual"
        }, 4500);
        const loc = goRes.headers.get("location");
        if (loc && loc.startsWith("http"))
          return normalizeStreamUrl(loc);
      }
      if (opt.ks) {
        const st = yield fetchJson(`${HICINE_BASE}/hapi/stream?k=${encodeURIComponent(opt.ks)}`, 4500);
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
      const searchRes = yield fetchJson(`${HICINE_BASE}/hapi/search?q=${encodeURIComponent(info.title)}`, 4500);
      const items = searchRes.items || [];
      if (items.length === 0)
        return [];
      const targetKind = mediaType === "tv" ? "series" : "movie";
      const normTitle = info.title.toLowerCase().replace(/[^a-z0-9]/g, "");
      let match = null;
      if (mediaType === "tv" && season != null) {
        const seriesItems = items.filter((it) => (!it.kind || it.kind === "series") && (info.imdbId && it.imdb === info.imdbId || (it.title || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(normTitle)));
        match = seriesItems.find((it) => itemMatchesSeason(it, season) && info.imdbId && it.imdb === info.imdbId) || seriesItems.find((it) => itemMatchesSeason(it, season)) || seriesItems.find((it) => info.imdbId && it.imdb === info.imdbId) || seriesItems[0];
      }
      if (!match && info.imdbId) {
        match = items.find((it) => it.imdb === info.imdbId && (!it.kind || it.kind === targetKind)) || items.find((it) => it.imdb === info.imdbId);
      }
      if (!match) {
        match = items.find((it) => {
          const itNorm = (it.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          const kindOk = !it.kind || it.kind === targetKind;
          const yearOk = !info.year || !it.year || String(it.year) === String(info.year);
          return kindOk && yearOk && (itNorm === normTitle || itNorm.includes(normTitle));
        }) || items.find((it) => !it.kind || it.kind === targetKind) || items[0];
      }
      if (!match || !match.id)
        return [];
      const titleData = yield fetchJson(`${HICINE_BASE}/hapi/t?c=${encodeURIComponent(match.id)}`, 4500);
      let groups = titleData.groups || [];
      if (mediaType === "tv" && season != null) {
        const seasonGroups = groups.filter((g) => parseSeasonMatches(g, season));
        if (seasonGroups.length > 0)
          groups = seasonGroups;
        const nonZip = groups.filter((g) => !/\b(zip|pack)\b/i.test(g.head || ""));
        if (nonZip.length > 0)
          groups = nonZip;
      }
      if (groups.length === 0)
        return [];
      const qRank = (q) => /2160|4k/i.test(q) ? 4 : /1080/i.test(q) ? 3 : /720/i.test(q) ? 2 : /480/i.test(q) ? 1 : 0;
      const sortedGroups = [...groups].sort((a, b) => qRank(b.quality || "") - qRank(a.quality || ""));
      const seenQ = /* @__PURE__ */ new Set();
      const pickedGroups = [];
      for (const g of sortedGroups) {
        const qKey = String(g.quality || "").toLowerCase();
        if (qKey && seenQ.has(qKey))
          continue;
        seenQ.add(qKey);
        pickedGroups.push(g);
        if (pickedGroups.length >= 3)
          break;
      }
      if (pickedGroups.length === 0)
        pickedGroups.push(...sortedGroups.slice(0, 3));
      const groupDataList = yield Promise.all(
        pickedGroups.map((group) => __async(this, null, function* () {
          try {
            const gData = yield fetchJson(`${HICINE_BASE}/hapi/g?k=${encodeURIComponent(group.k)}`, 4500, true);
            const gItems = gData.items || [];
            const targetItem = mediaType === "tv" && episode != null ? gItems.find((it) => Number(it.ep) === Number(episode)) : gItems.find((it) => it.ep === null) || gItems[0];
            if (!targetItem || !targetItem.hosts)
              return null;
            const validHosts = targetItem.hosts.filter((h) => h && h.k);
            const preferredHost = validHosts.find((h) => /v-?cloud|hubcloud/i.test(`${h.id || ""} ${h.name || ""}`)) || validHosts[0];
            return preferredHost ? { group, host: preferredHost } : null;
          } catch (e) {
            return null;
          }
        }))
      );
      const groupResults = [];
      for (const entry of groupDataList.filter(Boolean)) {
        const { group, host } = entry;
        try {
          const dlData = yield fetchJson(`${HICINE_BASE}/hapi/dl?k=${encodeURIComponent(host.k)}`, 4500, true);
          const options = (dlData.options || []).slice(0, 2);
          const resolved = yield Promise.all(options.map((opt) => __async(this, null, function* () {
            const url = yield resolveOptionUrl(opt);
            if (!url)
              return null;
            const quality = group.quality || "HD";
            const sizeStr = dlData.size || group.size || "";
            const serverLabel = opt.name || host.name || "Direct";
            const epTag = mediaType === "tv" ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
            const formatted = formatEclipsiaStream({
              provider: "HiCine",
              quality,
              server: serverLabel,
              size: sizeStr,
              rawText: `${group.head || ""} ${group.title || ""} ${dlData.file || ""} ${dlData.title || ""} ${opt.name || ""} ${match.full || match.title || ""}`,
              epTag,
              headerMode: "size"
            });
            return {
              name: formatted.name,
              title: formatted.title,
              url,
              quality: formatted.quality,
              size: sizeStr || void 0,
              language: formatted.language || void 0,
              provider: "hicine"
            };
          })));
          groupResults.push(...resolved.filter(Boolean));
        } catch (e) {
        }
      }
      const seen = /* @__PURE__ */ new Set();
      return groupResults.filter((s) => {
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
