/**
 * moviesdrive - Built from src/moviesdrive/
 * Generated: 2026-12-29T10:38:49.077Z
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

// src/moviesdrive/index.js
var import_cheerio_without_node_native2 = __toESM(require("cheerio-without-node-native"));

// src/moviesdrive/constants.js
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control": "max-age=0",
  "Connection": "keep-alive"
};

// src/moviesdrive/utils.js
var import_cheerio_without_node_native = __toESM(require("cheerio-without-node-native"));
var cachedMainUrl = "";
function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, __spreadProps(__spreadValues({}, options), {
    signal: controller ? controller.signal : void 0
  })).finally(() => {
    if (timer)
      clearTimeout(timer);
  });
}
function getMainUrl() {
  return __async(this, null, function* () {
    if (cachedMainUrl)
      return cachedMainUrl;
    try {
      const response = yield fetchWithTimeout(DOMAINS_URL, { headers: { "User-Agent": "Mozilla/5.0" } }, 3e3);
      const data = yield response.json();
      cachedMainUrl = data.moviesdrive || "https://new3.moviesdrives.my";
      return cachedMainUrl;
    } catch (e) {
      return "https://new3.moviesdrives.my";
    }
  });
}
function hubCloudExtractor(url, referer) {
  return __async(this, null, function* () {
    var _a;
    try {
      let currentUrl = url.replace("hubcloud.ink", "hubcloud.dad");
      const pageResponse = yield fetchWithTimeout(currentUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 4500);
      let pageData = yield pageResponse.text();
      let finalUrl = currentUrl;
      if (!currentUrl.includes("hubcloud.php")) {
        let nextHref = "";
        const $first = import_cheerio_without_node_native.default.load(pageData);
        const downloadBtn = $first("#download");
        if (downloadBtn.length) {
          nextHref = downloadBtn.attr("href");
        } else {
          const scriptUrlMatch = pageData.match(/var url = '([^']*)'/);
          if (scriptUrlMatch)
            nextHref = scriptUrlMatch[1];
        }
        if (nextHref) {
          if (!nextHref.startsWith("http")) {
            const urlObj = new URL(currentUrl);
            nextHref = `${urlObj.protocol}//${urlObj.hostname}/${nextHref.replace(/^\//, "")}`;
          }
          finalUrl = nextHref;
          const secondResponse = yield fetchWithTimeout(finalUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: currentUrl }) }, 4500);
          pageData = yield secondResponse.text();
        }
      }
      const $ = import_cheerio_without_node_native.default.load(pageData);
      const size = $("i#size").text().trim();
      const header = $("div.card-header").text().trim();
      const qualityStr = (_a = header.match(/(\d{3,4})[pP]/)) == null ? void 0 : _a[1];
      const quality = qualityStr ? parseInt(qualityStr) : 1080;
      const links = [];
      const elements = $("a.btn").get();
      for (const element of elements) {
        const link = $(element).attr("href");
        const text = $(element).text().toLowerCase();
        if (text.includes("download file") || text.includes("fsl server") || text.includes("s3 server") || text.includes("fslv2") || text.includes("mega server") || link && link.includes("r2.dev")) {
          let label = "HubCloud";
          if (link && link.includes("r2.dev"))
            label = "Direct R2";
          else if (link && link.includes("workers.dev"))
            label = "ZipDisk Server";
          else if (text.includes("fsl server"))
            label = "HubCloud - FSL";
          else if (text.includes("s3 server"))
            label = "HubCloud - S3";
          else if (text.includes("fslv2"))
            label = "HubCloud - FSLv2";
          else if (text.includes("mega server"))
            label = "HubCloud - Mega";
          links.push({ name: label, quality, url: link, size, fileName: header });
        }
      }
      return links;
    } catch (e) {
      return [];
    }
  });
}
function loadExtractor(url, referer) {
  return __async(this, null, function* () {
    try {
      const hostname = new URL(url).hostname;
      if (hostname.includes("hubcloud"))
        return yield hubCloudExtractor(url, referer);
      if (hostname.includes("gdflix") || hostname.includes("gdlink"))
        return [{ name: "Google Drive", quality: 1080, url }];
      return [];
    } catch (e) {
      return [];
    }
  });
}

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

// src/moviesdrive/index.js
function getStreams(tmdbId, mediaType, seasonNum = 1, episodeNum = 1) {
  return __async(this, null, function* () {
    var _a;
    console.log(`[MoviesDrive] Querying streams for TMDB: ${tmdbId}, Type: ${mediaType}`);
    const tmdbApiKey = "1865f43a0549ca50d341dd9ab8b29f49";
    const tmdbUrl = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${tmdbApiKey}&append_to_response=external_ids`;
    const [tmdbRes, mainUrl] = yield Promise.all([
      fetchWithTimeout(tmdbUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
          "Accept": "application/json",
          "Connection": "keep-alive"
        }
      }, 4500),
      getMainUrl()
    ]);
    const tmdbData = yield tmdbRes.json();
    const imdbId = (_a = tmdbData.external_ids) == null ? void 0 : _a.imdb_id;
    if (!imdbId) {
      console.error("[MoviesDrive] Failed to get IMDB ID");
      return [];
    }
    const searchUrl = `${mainUrl}/search.php?q=${imdbId}`;
    try {
      console.log(`[MoviesDrive] Searching at: ${searchUrl}`);
      const searchRes = yield fetchWithTimeout(searchUrl, { headers: HEADERS }, 4500);
      if (!searchRes.ok) {
        console.error(`[MoviesDrive] Search request failed: ${searchRes.status}`);
        return [];
      }
      const searchData = yield searchRes.json();
      if (!searchData.hits || searchData.hits.length === 0) {
        console.log("[MoviesDrive] No hits found");
        return [];
      }
      let matches = (searchData.hits || []).map((h) => h.document).filter((d) => d && d.imdb_id === imdbId);
      const mediaTitle = tmdbData.title || tmdbData.name || "";
      if (matches.length === 0 && mediaTitle) {
        const titleSearchUrl = `${mainUrl}/search.php?q=${encodeURIComponent(mediaTitle)}`;
        console.log(`[MoviesDrive] Fallback title search: ${titleSearchUrl}`);
        const tRes = yield fetchWithTimeout(titleSearchUrl, { headers: HEADERS }, 4500);
        if (tRes.ok) {
          const tData = yield tRes.json();
          const normTarget = mediaTitle.toLowerCase().replace(/[^a-z0-9]/g, "");
          const docs = (tData.hits || []).map((h) => h.document).filter(Boolean);
          matches = docs.filter((d) => {
            if (d.imdb_id && d.imdb_id === imdbId)
              return true;
            const normDoc = (d.post_title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            if (!normDoc.includes(normTarget))
              return false;
            if (mediaType === "tv") {
              return /season|complete|series|\bs0?\d/i.test(d.post_title || "");
            }
            const year = (tmdbData.release_date || "").slice(0, 4);
            return !year || !/\b(19|20)\d{2}\b/.test(d.post_title || "") || (d.post_title || "").includes(year);
          });
        }
      }
      let match = null;
      if (mediaType === "tv" && seasonNum != null) {
        const sRegex = new RegExp(`(?:Season\\s*0?${seasonNum}(?!\\d)|\\bS0?${seasonNum}(?!\\d))`, "i");
        match = matches.find((d) => sRegex.test(d.post_title || "") || sRegex.test(d.permalink || ""));
        if (!match) {
          match = matches.find((d) => {
            const m = (d.post_title || "").match(/season\s*0?(\d+)\s*[-–to]+\s*0?(\d+)/i);
            return m && Number(seasonNum) >= Number(m[1]) && Number(seasonNum) <= Number(m[2]);
          });
        }
      }
      if (!match) {
        match = matches[0];
      }
      if (!match) {
        console.log("[MoviesDrive] No exact IMDB or title match found");
        return [];
      }
      const permalink = match.permalink;
      const href = permalink.startsWith("http") ? permalink : `${mainUrl}${permalink}`;
      const pageRes = yield fetchWithTimeout(href, { headers: HEADERS }, 4500);
      const pageHtml = yield pageRes.text();
      const $ = import_cheerio_without_node_native2.default.load(pageHtml);
      const allLinks = [];
      const postMetaText = `${match.post_title || ""} ${$("h1, .entry-title").first().text().trim()}`;
      if (mediaType === "movie") {
        const downloadLinks = [...new Set($("h5 > a").map((i, el) => $(el).attr("href")).get())];
        const extractedBatches = yield Promise.all(downloadLinks.map((dLink) => __async(this, null, function* () {
          const extracted = yield extractMdrive(dLink);
          const streamBatches = yield Promise.all(extracted.map((server) => loadExtractor(server, href)));
          return streamBatches.flat().map((s) => {
            const formatted = formatEclipsiaStream({
              provider: "MoviesDrive",
              quality: `${s.quality}p`,
              server: s.name,
              size: s.size || "",
              rawText: `${s.fileName || ""} ${postMetaText}`,
              headerMode: "server-first"
            });
            return __spreadProps(__spreadValues({}, s), {
              name: formatted.name,
              title: formatted.title,
              quality: formatted.quality,
              language: formatted.language || void 0,
              provider: "moviesdrive"
            });
          });
        })));
        allLinks.push(...extractedBatches.flat());
      } else {
        const stag = `\\bSeason\\s*0?${seasonNum}(?!\\d)`;
        const sep = `(?:Ep(?:isode)?\\s*0?${episodeNum}|E0?${episodeNum})(?!\\d)`;
        const epTag = `S${String(seasonNum).padStart(2, "0")}E${String(episodeNum).padStart(2, "0")}`;
        const entries = $("h5").filter((i, el) => new RegExp(stag, "i").test($(el).text()));
        const nextHrefs = [...new Set(entries.get().map((entry) => $(entry).next().find("a").attr("href")).filter(Boolean))];
        const tvBatches = yield Promise.all(nextHrefs.map((nextHref) => __async(this, null, function* () {
          try {
            const epPageRes = yield fetchWithTimeout(nextHref, { headers: HEADERS }, 4500);
            const epPageHtml = yield epPageRes.text();
            const $ep = import_cheerio_without_node_native2.default.load(epPageHtml);
            const epEntries = $ep("h5").filter((i, el) => new RegExp(sep, "i").test($ep(el).text()));
            const epLinks = [];
            for (const epEntry of epEntries.get()) {
              const link1 = $ep(epEntry).next().find("a").attr("href");
              const link2 = $ep(epEntry).next().next().find("a").attr("href");
              if (link1)
                epLinks.push(link1);
              if (link2)
                epLinks.push(link2);
            }
            const streamBatches = yield Promise.all([...new Set(epLinks)].map((epLink) => loadExtractor(epLink, nextHref)));
            return streamBatches.flat().map((s) => {
              const formatted = formatEclipsiaStream({
                provider: "MoviesDrive",
                quality: `${s.quality}p`,
                server: s.name,
                size: s.size || "",
                rawText: `${s.fileName || ""} ${postMetaText}`,
                epTag,
                headerMode: "server-first"
              });
              return __spreadProps(__spreadValues({}, s), {
                name: formatted.name,
                title: formatted.title,
                quality: formatted.quality,
                language: formatted.language || void 0,
                provider: "moviesdrive"
              });
            });
          } catch (e) {
            return [];
          }
        })));
        allLinks.push(...tvBatches.flat());
      }
      return allLinks;
    } catch (e) {
      console.error("[MoviesDrive] Error:", e.message);
      return [];
    }
  });
}
function extractMdrive(url) {
  return __async(this, null, function* () {
    try {
      const res = yield fetch(url, { headers: __spreadProps(__spreadValues({}, HEADERS), { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }) });
      const html = yield res.text();
      if (url.includes("search-recover.php")) {
        const qMatch = html.match(/const Q_INITIAL\s*=\s*"([^"]+)"/);
        const tokenMatch = html.match(/const FROM_AC_TOKEN\s*=\s*"([^"]+)"/);
        if (qMatch && tokenMatch) {
          const apiBase = url.split("?")[0];
          const searchParams = new URLSearchParams({
            api: "search",
            q: qMatch[1],
            page: "1",
            from_ac: tokenMatch[1]
          });
          const apiRes = yield fetch(`${apiBase}?${searchParams.toString()}`, {
            headers: __spreadProps(__spreadValues({}, HEADERS), { "Accept": "application/json", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" })
          });
          const data = yield apiRes.json();
          if (data.hits) {
            return data.hits.map((h) => h.url).filter((u) => !!u);
          }
        }
      }
      const $ = import_cheerio_without_node_native2.default.load(html);
      const regex = /hubcloud|gdflix|gdlink/i;
      return $("a[href]").map((i, el) => $(el).attr("href")).get().filter((href) => regex.test(href));
    } catch (e) {
      return [];
    }
  });
}
module.exports = { getStreams };
