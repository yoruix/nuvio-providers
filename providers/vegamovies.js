/**
 * vegamovies - Built from src/vegamovies/
 * Generated: 2027-01-02T06:11:52.930Z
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

// src/vegamovies/index.js
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var FALLBACK_DOMAIN = "https://vegamoviez.im";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
};
var cachedDomain = null;
var cachedAt = 0;
function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("Timeout after " + timeoutMs + "ms"));
      }
    }, timeoutMs);
    fetch(url, options).then(
      (res) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(res);
        }
      },
      (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      }
    );
  });
}
function decodeBase64(str) {
  try {
    if (typeof atob === "function")
      return atob(str);
    return Buffer.from(str, "base64").toString("binary");
  } catch (e) {
    return "";
  }
}
function getDomain() {
  if (!cachedDomain) {
    cachedDomain = FALLBACK_DOMAIN;
    cachedAt = Date.now();
    // Refresh domains.json in background without blocking current stream lookup
    fetchWithTimeout(DOMAINS_URL, { headers: { "User-Agent": "Mozilla/5.0" } }, 2000)
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.vegamovies) {
          cachedDomain = data.vegamovies.replace(/\/$/, "");
          cachedAt = Date.now();
        }
      })
      .catch(() => {});
  }
  return Promise.resolve(cachedDomain);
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
  if (/2160p|4k|uhd/i.test(text))
    return "2160p";
  const m = text.match(/\b(1440|1080|720|480|360)p?\b/i);
  return m ? `${m[1]}p` : fallback;
}
function pixelDrainApiUrl(href) {
  try {
    const u = new URL(href);
    const id = u.pathname.replace(/\/+$/, "").split("/").pop();
    return id ? `${u.origin}/api/file/${id}` : href;
  } catch (e) {
    return href;
  }
}
function resolveGpdl(url) {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(url, { headers: HEADERS }, 4e3);
      const finalUrl = res.url || "";
      const m = /[?&]link=([^&]+)/.exec(finalUrl);
      if (m && m[1]) {
        return m[1].includes("%") ? decodeURIComponent(m[1]) : m[1];
      }
    } catch (e) {
    }
    return null;
  });
}
function parseButtonServers(html, qualityHint) {
  return __async(this, null, function* () {
    const $ = import_cheerio_without_node_native.default.load(html);
    const size = $("i#size").text().trim();
    const header = $("div.card-header").text().trim();
    const quality = detectQuality(header, qualityHint || "1080p");
    const candidates = [];
    $("a.btn, a[href]").each((i, el) => {
      const href = $(el).attr("href");
      const text = $(el).text().trim();
      if (!href || !href.startsWith("http"))
        return;
      if (/telegram|t\.me|whatsapp|facebook|twitter/i.test(href))
        return;
      candidates.push({ href, text });
    });
    const pxlMatch = html.match(/var\s+pxl\s*=\s*["']([^"']+)["']/);
    if (pxlMatch && pxlMatch[1] && pxlMatch[1].includes("pixeldrain")) {
      candidates.push({ href: pxlMatch[1], text: "PixelDrain" });
    }
    const out = [];
    const gpdlTasks = [];
    for (const { href, text } of candidates) {
      const lowText = text.toLowerCase();
      const lowHref = href.toLowerCase();
      if (/fslv2|fsl v2|fsl2/.test(lowText) || lowHref.includes(".r2.cloudflarestorage.com")) {
        out.push({ server: "FSLv2", quality, url: href, size, fileName: header });
      } else if (/pixel ?server|pixeldrain/.test(lowText) || lowHref.includes("pixeldrain")) {
        out.push({ server: "PixelDrain", quality, url: pixelDrainApiUrl(href), size, fileName: header });
      } else if (/10gbps/.test(lowText) || lowHref.includes("gpdl")) {
        gpdlTasks.push(
          resolveGpdl(href).then((direct) => {
            if (direct)
              out.push({ server: "10Gbps", quality, url: direct, size, fileName: header });
          })
        );
      } else if (/fsl/.test(lowText) && !/\.r2\.dev$/i.test(new URL(href).hostname)) {
        out.push({ server: "FSL", quality, url: href, size, fileName: header });
      } else if (lowText.includes("download file") || lowText.includes("s3 server") || lowHref.includes("workers.dev")) {
        const srv = lowHref.includes("workers.dev") ? "ZipDisk" : lowText.includes("s3") ? "S3" : "VCloud";
        out.push({ server: srv, quality, url: href, size, fileName: header });
      }
    }
    if (gpdlTasks.length > 0)
      yield Promise.all(gpdlTasks);
    return out;
  });
}
function extractVcloudTokenTarget(html) {
  const dbl = html.match(/var\s+url\s*=\s*atob\s*\(\s*atob\s*\(\s*['"]([^'"]+)['"]/);
  if (dbl && dbl[1]) {
    const decoded = decodeBase64(decodeBase64(dbl[1])).trim();
    if (/^https?:\/\//i.test(decoded))
      return decoded;
  }
  const plain = html.match(/var\s+url\s*=\s*['"](http[^'"]+)['"]/);
  return plain ? plain[1] : "";
}
function extractVcloud(url, referer, qualityHint) {
  return __async(this, null, function* () {
    try {
      const cookieHeaders = __spreadProps(__spreadValues({}, HEADERS), { Cookie: "xla=s4t" });
      const res1 = yield fetchWithTimeout(url, { headers: __spreadProps(__spreadValues({}, cookieHeaders), { Referer: referer }) }, 4500);
      if (res1.status === 403 || !res1.ok)
        return [];
      const html1 = yield res1.text();
      if (html1.includes("Just a moment..."))
        return [];
      let target = extractVcloudTokenTarget(html1);
      if (!target) {
        const $1 = import_cheerio_without_node_native.default.load(html1);
        const hopHref = $1("div.main h4 a[href]").attr("href") || $1("#download").attr("href");
        if (hopHref) {
          const absHop = hopHref.startsWith("http") ? hopHref : new URL(hopHref, res1.url || url).href;
          const resHop = yield fetchWithTimeout(absHop, { headers: __spreadProps(__spreadValues({}, cookieHeaders), { Referer: res1.url || url }) }, 4500);
          if (resHop.ok) {
            const htmlHop = yield resHop.text();
            target = extractVcloudTokenTarget(htmlHop);
          }
        }
      }
      if (!target || !/^https?:\/\//i.test(target))
        return [];
      const origin = new URL(target).origin;
      const res2 = yield fetchWithTimeout(target, { headers: __spreadProps(__spreadValues({}, cookieHeaders), { Referer: origin + "/" }) }, 4500);
      if (!res2.ok)
        return [];
      const html2 = yield res2.text();
      return yield parseButtonServers(html2, qualityHint);
    } catch (e) {
      return [];
    }
  });
}
function extractHubCloud(url, referer, qualityHint) {
  return __async(this, null, function* () {
    try {
      let currentUrl = url.replace("hubcloud.ink", "hubcloud.dad");
      const res = yield fetchWithTimeout(currentUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 4500);
      if (res.status === 403 || !res.ok)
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
        if (!nextHref) {
          nextHref = $first('a[href*="hubcloud.php"]').attr("href");
        }
        if (nextHref) {
          const absNext = nextHref.startsWith("http") ? nextHref : new URL(nextHref, res.url || currentUrl).href;
          const res2 = yield fetchWithTimeout(absNext, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: currentUrl }) }, 4500);
          if (res2.status === 403 || !res2.ok)
            return [];
          html = yield res2.text();
        }
      }
      return yield parseButtonServers(html, qualityHint);
    } catch (e) {
      return [];
    }
  });
}
function extractVegadrive(url, referer, qualityHint) {
  return __async(this, null, function* () {
    var _a;
    try {
      const token = url.split("?")[0].split("#")[0].split(/\/(?:s|d)\//).pop().split("/")[0];
      if (!token || token === url)
        return [];
      const jar = {};
      const call = (target, ref, accept) => __async(this, null, function* () {
        const h = __spreadProps(__spreadValues({}, HEADERS), { Referer: ref });
        if (accept)
          h.Accept = accept;
        const cookie = Object.keys(jar).map((k) => `${k}=${jar[k]}`).join("; ");
        if (cookie)
          h.Cookie = cookie;
        const res = yield fetchWithTimeout(target, { headers: h }, 4e3);
        const rawCookie = res.headers.get("set-cookie") || "";
        const re = /(?:^|,\s*)([^=;,\s]+)=([^;,]*)/g;
        let m;
        while ((m = re.exec(rawCookie)) !== null)
          jar[m[1]] = m[2];
        const text = yield res.text();
        let data = null;
        try {
          data = JSON.parse(text);
        } catch (e) {
        }
        return { status: res.status, text, data, url: res.url || target };
      });
      const page = yield call(url, referer);
      if (page.status === 403)
        return [];
      const base = new URL(page.url).origin;
      const gateRef = `${base}/d/${token}/skydrop`;
      const gate = yield call(gateRef, `${base}/s/${token}`);
      if (gate.status !== 200)
        return [];
      const prepMatch = gate.text.match(/["']([^"']*__vega_bridge(?:\\?\/)prepare(?:\\?\/)[^"']+)["']/);
      if (!prepMatch)
        return [];
      const prepUrl = new URL(prepMatch[1].replace(/\\\//g, "/"), base).href;
      for (let i = 0; i < 3; i++) {
        const prep = yield call(prepUrl, gateRef, "application/json");
        if (prep.status < 200 || prep.status > 299)
          return [];
        if (prep.data && prep.data.ready === true)
          break;
        yield new Promise((r) => {
          var _a2;
          return setTimeout(r, Math.min(((_a2 = prep.data) == null ? void 0 : _a2.retry_after_ms) || 500, 600));
        });
      }
      for (let i = 0; i < 3; i++) {
        const dl = yield call(`${base}/download-link/${token}/skydrop`, gateRef, "application/json");
        const link = ((_a = dl.data) == null ? void 0 : _a.download_url) || "";
        if (dl.status === 200 && /^https?:\/\//i.test(link)) {
          return [{ server: "V-Drive", quality: qualityHint || "1080p", url: link, size: "" }];
        }
        if (dl.status !== 202)
          break;
        yield new Promise((r) => {
          var _a2;
          return setTimeout(r, Math.min(((_a2 = dl.data) == null ? void 0 : _a2.retry_after_ms) || 500, 600));
        });
      }
      return [];
    } catch (e) {
      return [];
    }
  });
}
function extractFastdl(url, referer, qualityHint) {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(url, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 8e3);
      if (!res.ok)
        return [];
      const html = yield res.text();
      if (/file is deleted|unavailable/i.test(html))
        return [];
      let target = "";
      const reMatch = html.match(/var\s+reurl\s*=\s*["'](https?:\/\/[^"']+)["']/i);
      if (reMatch && reMatch[1]) {
        target = reMatch[1];
      } else if (res.url && res.url.includes("link=")) {
        target = res.url;
      }
      if (!target)
        return [];
      const linkMatch = /[?&]link=(https?[^"'&\s]+)/i.exec(target);
      let directUrl = linkMatch ? linkMatch[1] : target;
      if (directUrl.includes("%")) {
        try {
          directUrl = decodeURIComponent(directUrl);
        } catch (e) {
        }
      }
      if (!/^https?:\/\//i.test(directUrl))
        return [];
      return [{ server: "G-Direct", quality: qualityHint || "1080p", url: directUrl, size: "" }];
    } catch (e) {
      return [];
    }
  });
}
function resolveTarget(href, referer, qualityHint) {
  return __async(this, null, function* () {
    const low = href.toLowerCase();
    if (low.includes("fastdl"))
      return extractFastdl(href, referer, qualityHint);
    if (low.includes("vcloud"))
      return extractVcloud(href, referer, qualityHint);
    if (low.includes("hubcloud"))
      return extractHubCloud(href, referer, qualityHint);
    if (low.includes("vegadrive"))
      return extractVegadrive(href, referer, qualityHint);
    if (low.includes("pixeldrain"))
      return [{ server: "PixelDrain", quality: qualityHint || "1080p", url: pixelDrainApiUrl(href), size: "" }];
    if (low.includes("gpdl")) {
      const direct = yield resolveGpdl(href);
      return direct ? [{ server: "10Gbps", quality: qualityHint || "1080p", url: direct, size: "" }] : [];
    }
    if (low.includes("gdflix") || low.includes("gdlink")) {
      return [{ server: "GDFlix", quality: qualityHint || "1080p", url: href, size: "" }];
    }
    return [];
  });
}
function resolveNexdrive(url, referer, mediaType, episode, qualityHint) {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(url, { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: referer }) }, 7e3);
      if (!res.ok)
        return [];
      const html = yield res.text();
      const hostRe = /fastdl|vcloud|hubcloud|vegadrive|pixeldrain|gpdl|gdflix|gdlink/i;
      let targets = [];
      if (mediaType === "tv" && episode != null) {
        const epNum = Number(episode);
        const epRe = new RegExp(`(?:Episodes?|Ep)\\s*:?\\s*0?${epNum}(?!\\d)`, "i");
        const headingRe = /<(h[1-6]|strong|b)[^>]*>([\s\S]*?)<\/\1>/gi;
        const headings = [];
        let hm;
        while ((hm = headingRe.exec(html)) !== null) {
          const txt = hm[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
          headings.push({ txt, start: hm.index, end: hm.index + hm[0].length, isH: hm[1].toLowerCase().startsWith("h") });
        }
        for (let i = 0; i < headings.length; i++) {
          if (!epRe.test(headings[i].txt))
            continue;
          let sliceEnd = html.length;
          for (let j = i + 1; j < headings.length; j++) {
            if (headings[j].isH || /(?:Episodes?|Ep)\s*:?\s*\d+/i.test(headings[j].txt)) {
              sliceEnd = headings[j].start;
              break;
            }
          }
          const block = html.slice(headings[i].end, Math.min(sliceEnd, headings[i].end + 4e3));
          const aRe = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
          let am;
          while ((am = aRe.exec(block)) !== null) {
            if (hostRe.test(am[1]))
              targets.push(am[1]);
          }
        }
      }
      if (targets.length === 0) {
        const aRe = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
        let am;
        while ((am = aRe.exec(html)) !== null) {
          if (hostRe.test(am[1]))
            targets.push(am[1]);
        }
      }
      const uniqueTargets = [...new Set(targets)].slice(0, 5);
      const extracted = yield Promise.all(uniqueTargets.map((t) => resolveTarget(t, url, qualityHint)));
      return extracted.flat();
    } catch (e) {
      return [];
    }
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    const startedAt = Date.now();
    const TOTAL_BUDGET_MS = 11200;
    const budgetLeft = (minMs = 1000) => Math.max(minMs, TOTAL_BUDGET_MS - (Date.now() - startedAt));
    try {
      const domain = yield getDomain();
      const info = yield getTmdbInfo(tmdbId, mediaType);
      if (!info.title)
        return [];

      const findMatch = (list) => {
        if (info.imdbId) {
          const imdbMatches = list.filter((d) => d.imdb_id === info.imdbId);
          if (mediaType === "tv" && season != null && imdbMatches.length > 1) {
            const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, "i");
            const sHit = imdbMatches.find((d) => sRe.test(d.post_title || "") || sRe.test(d.permalink || ""));
            if (sHit)
              return sHit;
          }
          if (imdbMatches.length > 0)
            return imdbMatches[0];
        }
        const norm = info.title.toLowerCase().replace(/[^a-z0-9]/g, "");
        return list.find((d) => (d.post_title || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(norm)) || null;
      };

      const cleanTitle = info.title.replace(/[:–—-]+/g, " ").replace(/\s+/g, " ").trim();
      let searchRes = yield fetchWithTimeout(
        `${domain}/ts-search.php?q=${encodeURIComponent(cleanTitle)}&query_by=post_title,category&per_page=15`,
        { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) },
        Math.min(3500, budgetLeft(1200))
      );
      let searchData = searchRes.ok ? yield searchRes.json() : { hits: [] };
      let docs = (searchData.hits || []).map((h) => h.document).filter(Boolean);
      let match = findMatch(docs);

      if (!match && info.imdbId && Date.now() - startedAt < 5000) {
        searchRes = yield fetchWithTimeout(
          `${domain}/ts-search.php?q=${encodeURIComponent(info.imdbId)}&query_by=imdb_id,post_title&per_page=15`,
          { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) },
          Math.min(2800, budgetLeft(1000))
        );
        searchData = searchRes.ok ? yield searchRes.json() : { hits: [] };
        docs = (searchData.hits || []).map((h) => h.document).filter(Boolean);
        match = findMatch(docs);
      }

      if (!match || !match.permalink)
        return [];

      const postUrl = match.permalink.startsWith("http") ? match.permalink : `${domain}${match.permalink}`;
      const postRes = yield fetchWithTimeout(
        postUrl,
        { headers: __spreadProps(__spreadValues({}, HEADERS), { Referer: `${domain}/` }) },
        Math.min(3500, budgetLeft(1200))
      );
      if (!postRes.ok)
        return [];
      const postHtml = yield postRes.text();
      const hostRe = /nexdrive|fastdl|vcloud|hubcloud|vegadrive|pixeldrain|gpdl|gdflix|gdlink/i;
      const linkItems = [];
      const aRe = /<a\b[^>]*href\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let am;
      while ((am = aRe.exec(postHtml)) !== null) {
        const href = am[1];
        if (!href || !hostRe.test(href))
          continue;
        const text = am[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (/batch|zip/i.test(text))
          continue;
        const prevSlice = postHtml.slice(Math.max(0, am.index - 450), am.index);
        const prevText = prevSlice.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const ctx = prevText.slice(-220) + " " + text;
        const quality = detectQuality(ctx, "1080p");
        linkItems.push({ href, quality, ctx });
      }
      let filtered = linkItems;
      if (mediaType === "tv" && season != null) {
        const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, "i");
        const sFiltered = linkItems.filter((it) => sRe.test(it.ctx));
        if (sFiltered.length > 0)
          filtered = sFiltered;
      }
      const seenHref = /* @__PURE__ */ new Set();
      // Pick top 3 links (prioritizing 1080p/720p direct hosts first) so mobile resolves fast within 11.2s
      const uniqueItems = filtered.filter((it) => {
        if (seenHref.has(it.href))
          return false;
        seenHref.add(it.href);
        return true;
      }).slice(0, 3);

      const collected = [];
      const resolveWindow = Math.max(1200, Math.min(4800, TOTAL_BUDGET_MS - (Date.now() - startedAt)));
      yield new Promise((resolve) => {
        let remaining = uniqueItems.length;
        if (!remaining)
          return resolve();
        let done = false;
        let graceTimer = null;
        const finish = () => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            if (graceTimer) clearTimeout(graceTimer);
            resolve();
          }
        };
        const timer = setTimeout(finish, resolveWindow);
        uniqueItems.forEach((it) => {
          const task = /nexdrive/i.test(it.href) ? resolveNexdrive(it.href, postUrl, mediaType, episode, it.quality) : resolveTarget(it.href, postUrl, it.quality);
          task.then(
            (items) => {
              if (!done && Array.isArray(items) && items.length > 0) {
                for (let k = 0; k < items.length; k++) {
                  collected.push(__spreadProps(__spreadValues({}, items[k]), { ctx: it.ctx }));
                }
                // Early return: once we have >= 2 streams, give other hosts 800ms grace then return immediately
                if (collected.length >= 2 && !graceTimer) {
                  graceTimer = setTimeout(finish, 800);
                }
              }
            },
            () => {
            }
          ).then(() => {
            remaining--;
            if (remaining <= 0)
              finish();
          });
        });
      });
      const epTag = mediaType === "tv" && season != null && episode != null ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}` : "";
      const seen = /* @__PURE__ */ new Set();
      return collected.filter((r) => {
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
          rawText: `${r.fileName || ""} ${r.ctx || ""} ${match.post_title || ""}`,
          epTag,
          headerMode: "server"
        });
        return {
          name: formatted.name,
          title: formatted.title,
          url: r.url,
          quality: formatted.quality,
          size: r.size || void 0,
          language: formatted.language || void 0,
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
