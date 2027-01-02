/**
 * vegamovies34 - Built from src/vegamovies34/
 * Generated: 2027-01-02T05:41:13.520Z
 */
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

// src/vegamovies34/index.js
var BASE_URL = "https://vegamovies34.co.in";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
var DEFAULT_HEADERS = {
  "User-Agent": USER_AGENT,
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9"
};
function fetchWithTimeout(url, options, timeoutMs) {
  const ms = timeoutMs || 1e4;
  const opts = options || {};
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("Timeout after " + ms + "ms"));
      }
    }, ms);
    fetch(url, opts).then(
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
function decodeHtml(str) {
  return String(str || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&#x27;/gi, "'").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10) || 32));
}
function stripTags(html) {
  return decodeHtml(String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
}
function normTitle(s) {
  return String(s || "").toLowerCase().replace(/['’`]/g, "").replace(/\bspider[\s-]+man\b/g, "spiderman").replace(/[^a-z0-9]+/g, " ").trim();
}
function resolveUrl(base, href) {
  const h = decodeHtml(String(href || "").trim());
  if (!h)
    return "";
  if (/^https?:\/\//i.test(h))
    return h;
  if (h.indexOf("//") === 0)
    return "https:" + h;
  const m = String(base || BASE_URL).match(/^(https?:\/\/[^/]+)/i);
  const origin = m ? m[1] : BASE_URL;
  if (h.charAt(0) === "/")
    return origin + h;
  const dir = String(base || origin).replace(/[?#].*$/, "").replace(/\/[^/]*$/, "/");
  return dir + h;
}
function detectQuality(text) {
  const t = String(text || "");
  if (/\b(?:2160p|4k|uhd)\b/i.test(t) && !/\bds4k\b/i.test(t))
    return "2160p";
  if (/\b1080p\b/i.test(t))
    return "1080p";
  if (/\b720p\b/i.test(t))
    return "720p";
  if (/\b480p\b/i.test(t))
    return "480p";
  if (/\b360p\b/i.test(t))
    return "360p";
  return "720p";
}
function qualityRank(q) {
  const s = String(q || "").toLowerCase();
  if (s.indexOf("2160") >= 0 || s.indexOf("4k") >= 0)
    return 4;
  if (s.indexOf("1080") >= 0)
    return 3;
  if (s.indexOf("720") >= 0)
    return 2;
  if (s.indexOf("480") >= 0)
    return 1;
  return 0;
}
function extractSize(text) {
  const m = String(text || "").match(/(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
  return m ? m[1].toUpperCase().replace(/\s+/g, " ") : "";
}
function extractPixeldrainId(url) {
  const m = String(url || "").match(/pixeldrain\.(?:com|dev|net)\/(?:u|api\/file)\/([A-Za-z0-9_-]+)/i);
  return m ? m[1] : "";
}
function toPixeldrainDirect(id) {
  return "https://pixeldrain.dev/api/file/" + id + "?download";
}
function getHeaderCI(res, name) {
  if (!res || !res.headers)
    return "";
  try {
    if (typeof res.headers.get === "function") {
      return res.headers.get(name) || res.headers.get(name.toLowerCase()) || "";
    }
  } catch (_) {
  }
  return "";
}
function fetchText(url, referer, timeoutMs) {
  return __async(this, null, function* () {
    const headers = Object.assign({}, DEFAULT_HEADERS);
    if (referer)
      headers.Referer = referer;
    const res = yield fetchWithTimeout(url, { method: "GET", headers }, timeoutMs || 1e4);
    if (!res.ok)
      return "";
    return yield res.text();
  });
}
function getRedirectLocation(url, referer, timeoutMs, addRange) {
  return __async(this, null, function* () {
    const headers = Object.assign({}, DEFAULT_HEADERS);
    if (referer)
      headers.Referer = referer;
    if (addRange)
      headers.Range = "bytes=0-0";
    try {
      const res = yield fetchWithTimeout(
        url,
        { method: "GET", headers, redirect: "manual" },
        timeoutMs || 8e3
      );
      const loc = getHeaderCI(res, "location");
      if (loc)
        return resolveUrl(url, loc);
      if (res.url && res.url !== url)
        return res.url;
      return "";
    } catch (_) {
      return "";
    }
  });
}
function getTmdbMeta(tmdbId, mediaType) {
  return __async(this, null, function* () {
    const isTv = mediaType === "tv" || mediaType === "series";
    const endpoint = isTv ? "tv" : "movie";
    const url = "https://api.themoviedb.org/3/" + endpoint + "/" + encodeURIComponent(String(tmdbId)) + "?api_key=" + TMDB_API_KEY + "&language=en-US";
    const res = yield fetchWithTimeout(url, { method: "GET", headers: { "User-Agent": USER_AGENT } }, 8e3);
    if (!res.ok)
      throw new Error("TMDB HTTP " + res.status);
    const data = yield res.json();
    const title = isTv ? data.name || data.original_name : data.title || data.original_title;
    const origTitle = isTv ? data.original_name : data.original_title;
    const dateStr = isTv ? data.first_air_date : data.release_date;
    const year = dateStr ? parseInt(String(dateStr).slice(0, 4), 10) : 0;
    return {
      title: String(title || "").trim(),
      originalTitle: String(origTitle || "").trim(),
      year: isNaN(year) ? 0 : year,
      isTv
    };
  });
}
function searchSite(query) {
  return __async(this, null, function* () {
    const url = BASE_URL + "/index.php?do=search&subaction=search&story=" + encodeURIComponent(String(query || "").trim());
    const html = yield fetchText(url, BASE_URL + "/", 1e4);
    if (!html || /Just a moment\.\.\./i.test(html))
      return [];
    const seen = /* @__PURE__ */ Object.create(null);
    const results = [];
    const re = /<a[^>]+href="(https?:\/\/vegamovies34\.co\.in\/\d+-[^"]+\.html)"[^>]*title="([^"]+)"/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      const href = decodeHtml(m[1]);
      const title = decodeHtml(m[2]).trim();
      if (!href || !title || seen[href])
        continue;
      seen[href] = 1;
      results.push({ url: href, title });
    }
    if (!results.length) {
      const re2 = /<a[^>]+href="(https?:\/\/vegamovies34\.co\.in\/\d+-[^"]+\.html)"[^>]*>([^<]+)<\/a>/gi;
      while ((m = re2.exec(html)) !== null) {
        const href = decodeHtml(m[1]);
        const title = stripTags(m[2]);
        if (!href || !title || seen[href])
          continue;
        seen[href] = 1;
        results.push({ url: href, title });
      }
    }
    return results;
  });
}
function scorePost(item, meta, targetSeason) {
  const raw = String(item.title || "");
  const low = raw.toLowerCase();
  if (/\b(?:official\s+trailer|trailer|teaser|promo|songs?\s+jukebox)\b/i.test(raw)) {
    return -1e3;
  }
  const cand = normTitle(raw);
  const target = normTitle(meta.title);
  const orig = normTitle(meta.originalTitle);
  if (!cand || !target)
    return -1e3;
  let score = 0;
  if (cand.indexOf(target) === 0 || orig && cand.indexOf(orig) === 0) {
    score += 120;
  } else if (cand.indexOf(target) >= 0 || orig && cand.indexOf(orig) >= 0) {
    score += 90;
  } else {
    const words = target.split(" ").filter((w) => w.length > 1);
    if (!words.length)
      return -1e3;
    const hits = words.filter((w) => (" " + cand + " ").indexOf(" " + w + " ") >= 0).length;
    const ratio = hits / words.length;
    if (ratio < 0.7)
      return -500;
    score += Math.round(ratio * 70);
  }
  const yearMatch = raw.match(/\b(19\d\d|20\d\d)\b/);
  const postYear = yearMatch ? parseInt(yearMatch[1], 10) : 0;
  if (meta.year && postYear) {
    if (postYear === meta.year)
      score += 35;
    else if (Math.abs(postYear - meta.year) <= 1 && !meta.isTv)
      score += 10;
    else if (!meta.isTv)
      score -= 40;
  }
  const looksTv = /\b(?:season\s*\d+|s0?\d+|all\s+episodes|complete|ep\s*\d+)\b/i.test(raw);
  if (meta.isTv) {
    if (looksTv)
      score += 45;
    else
      score -= 80;
    const sRe = new RegExp("(?:season\\s*0?" + targetSeason + "|\\bs0?" + targetSeason + ")\\b", "i");
    if (sRe.test(raw))
      score += 60;
    else if (/\b(?:season\s*\d+|s0?\d+)\b/i.test(raw))
      score -= 60;
  } else {
    if (looksTv)
      score -= 80;
  }
  if (/\b(?:web-?dl|webrip|bluray|brrip|hdrip)\b/i.test(raw))
    score += 25;
  else if (/\b(?:hdts|hdtc|hdcam|camrip|predvd)\b/i.test(raw))
    score -= 20;
  if (/\b(?:hindi|dual\s*audio|multi\s*audio)\b/i.test(low))
    score += 10;
  return score;
}
function parseNexdriveLinksFromPost(html, postTitle) {
  const out = [];
  const seen = /* @__PURE__ */ Object.create(null);
  const startIdx = html.indexOf("download-links-div");
  const section = startIdx >= 0 ? html.slice(startIdx) : html;
  const endIdx = section.indexOf('class="post-tags"');
  const body = endIdx > 0 ? section.slice(0, endIdx) : section.slice(0, 35e3);
  const tokenRe = /<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  let lastQualityLabel = "";
  let m;
  while ((m = tokenRe.exec(body)) !== null) {
    const inner = m[1];
    const linkMatch = inner.match(/href="(https?:\/\/[^"]*(?:nexdrive|fast-dl\.[a-z]+)[^"]*)"/i);
    if (linkMatch) {
      const url = decodeHtml(linkMatch[1]);
      if (seen[url])
        continue;
      seen[url] = 1;
      const btnText = stripTags(inner);
      const combined = (lastQualityLabel + " " + btnText + " " + postTitle).trim();
      out.push({
        url,
        quality: detectQuality(lastQualityLabel || btnText || postTitle),
        size: extractSize(btnText || lastQualityLabel),
        rawText: combined
      });
    } else {
      const label = stripTags(inner);
      if (label && /\b(?:2160p|4k|1080p|720p|480p|360p)\b/i.test(label)) {
        lastQualityLabel = label;
      }
    }
  }
  if (!out.length) {
    const fbRe = /href="(https?:\/\/[^"]*(?:nexdrive\.[a-z]+|fast-dl\.[a-z]+)\/[^"]+)"/gi;
    while ((m = fbRe.exec(body)) !== null) {
      const url = decodeHtml(m[1]);
      if (seen[url])
        continue;
      seen[url] = 1;
      out.push({
        url,
        quality: detectQuality(postTitle),
        size: "",
        rawText: postTitle
      });
    }
  }
  return out;
}
function parseFastDlLinksFromNexdrive(html, isTv, targetEpisode) {
  const out = [];
  const seen = /* @__PURE__ */ Object.create(null);
  const add = (url) => {
    const clean = decodeHtml(url);
    if (!clean || seen[clean])
      return;
    if (!/fast-dl\.[a-z]+\/dl\//i.test(clean))
      return;
    seen[clean] = 1;
    out.push(clean);
  };
  if (isTv) {
    const secRe = /<section[^>]*class="[^"]*episode[^"]*"[^>]*>([\s\S]*?)<\/section>/gi;
    let sm;
    while ((sm = secRe.exec(html)) !== null) {
      const block = sm[1];
      const epMatch = block.match(/ep(?:isode)?s?\s*[:\-]?\s*0*(\d+)\b/i);
      if (epMatch && parseInt(epMatch[1], 10) === targetEpisode) {
        const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
        let lm;
        while ((lm = lr.exec(block)) !== null)
          add(lm[1]);
      }
    }
    if (!out.length) {
      const epRe = new RegExp(
        "(?:episode|episodes?|ep)\\s*[:\\-]?\\s*0*" + targetEpisode + "\\b([\\s\\S]{0,1200})",
        "i"
      );
      const em = html.match(epRe);
      if (em) {
        const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
        let lm;
        while ((lm = lr.exec(em[1])) !== null)
          add(lm[1]);
      }
    }
  } else {
    const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
    let lm;
    while ((lm = lr.exec(html)) !== null)
      add(lm[1]);
  }
  return out;
}
function resolveHubCloudBox(boxUrl, metaInfo) {
  return __async(this, null, function* () {
    const out = [];
    try {
      const step1 = yield fetchText(boxUrl, "https://fast-dl.in/", 9e3);
      if (!step1)
        return out;
      let step2 = step1;
      const tokenMatch = step1.match(/href="(https?:\/\/hubcloud\.[^/]+\/box\/[^"?]+\?t=[A-Za-z0-9_-]+)"/i);
      if (tokenMatch) {
        const tUrl = decodeHtml(tokenMatch[1]);
        const html2 = yield fetchText(tUrl, boxUrl, 9e3);
        if (html2)
          step2 = html2;
      }
      const pdMatch = step2.match(/href="(https?:\/\/pixeldrain\.(?:com|dev|net)\/u\/[A-Za-z0-9_-]+)"/i);
      if (pdMatch) {
        const pdId = extractPixeldrainId(pdMatch[1]);
        if (pdId) {
          out.push({
            url: toPixeldrainDirect(pdId),
            server: "HubCloud PD",
            dedupKey: "pd:" + pdId,
            quality: metaInfo.quality,
            size: metaInfo.size,
            rawText: metaInfo.rawText,
            epTag: metaInfo.epTag
          });
        }
      }
    } catch (_) {
    }
    return out;
  });
}
function resolveFastDlPage(fastDlUrl, metaInfo) {
  return __async(this, null, function* () {
    const streams = [];
    try {
      const html = yield fetchText(fastDlUrl, "https://nexdrive.you/", 9e3);
      if (!html)
        return streams;
      const choices = [];
      const re = /<a[^>]*class="[^"]*fd-choice[^"]*"[^>]*href="([^"]*\/dl\/view\.php[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = re.exec(html)) !== null) {
        const href = resolveUrl(fastDlUrl, m[1]);
        const label = stripTags(m[2]);
        const idMatch = href.match(/[?&]id=(\d+)/);
        const id = idMatch ? idMatch[1] : "";
        const size = extractSize(label) || metaInfo.size;
        choices.push({ href, label, id, size });
      }
      const tasks = [];
      const dl10g = choices.find((c) => c.id === "15" || /download\s*10\s*g/i.test(c.label));
      if (dl10g) {
        tasks.push(
          (() => __async(this, null, function* () {
            const hop1 = yield getRedirectLocation(dl10g.href, fastDlUrl, 8e3, false);
            if (!hop1)
              return;
            if (/\.r2\.cloudflarestorage\.com\//i.test(hop1)) {
              streams.push({
                url: hop1,
                server: "FastDL R2",
                dedupKey: hop1,
                quality: metaInfo.quality,
                size: dl10g.size,
                rawText: metaInfo.rawText,
                epTag: metaInfo.epTag
              });
              return;
            }
            const hop2 = yield getRedirectLocation(hop1, fastDlUrl, 8e3, true);
            if (hop2 && /^https?:\/\//i.test(hop2)) {
              streams.push({
                url: hop2,
                server: "FastDL R2",
                dedupKey: hop2,
                quality: metaInfo.quality,
                size: dl10g.size,
                rawText: metaInfo.rawText,
                epTag: metaInfo.epTag
              });
            }
          }))()
        );
      }
      const pd = choices.find((c) => c.id === "6" || /pixeldrain/i.test(c.label));
      if (pd) {
        tasks.push(
          (() => __async(this, null, function* () {
            const loc = yield getRedirectLocation(pd.href, fastDlUrl, 8e3, false);
            const pdId = extractPixeldrainId(loc);
            if (pdId) {
              streams.push({
                url: toPixeldrainDirect(pdId),
                server: "PixelDrain",
                dedupKey: "pd:" + pdId,
                quality: metaInfo.quality,
                size: pd.size,
                rawText: metaInfo.rawText,
                epTag: metaInfo.epTag
              });
            }
          }))()
        );
      }
      const hc = choices.find((c) => c.id === "1" || /hubcloud/i.test(c.label));
      if (hc) {
        tasks.push(
          (() => __async(this, null, function* () {
            const loc = yield getRedirectLocation(hc.href, fastDlUrl, 8e3, false);
            if (loc && /hubcloud\.[^/]+\/box\//i.test(loc)) {
              const found = yield resolveHubCloudBox(loc, {
                quality: metaInfo.quality,
                size: hc.size,
                rawText: metaInfo.rawText,
                epTag: metaInfo.epTag
              });
              for (let i = 0; i < found.length; i++)
                streams.push(found[i]);
            }
          }))()
        );
      }
      yield Promise.all(tasks);
    } catch (_) {
    }
    return streams;
  });
}
function toStreamObject(item) {
  const formatted = formatEclipsiaStream({
    provider: "VegaMovies34",
    quality: item.quality,
    server: item.server,
    size: item.size,
    rawText: item.rawText,
    epTag: item.epTag,
    headerMode: "size"
  });
  const isMkv = /\.mkv(?:[?#]|$)/i.test(item.url) || /pixeldrain\./i.test(item.url);
  return {
    name: formatted.name,
    title: formatted.title,
    url: item.url,
    quality: formatted.quality,
    size: item.size || void 0,
    language: formatted.language || void 0,
    type: isMkv ? "mkv" : "mp4",
    provider: "vegamovies34",
    headers: {
      "User-Agent": USER_AGENT
    }
  };
}
function getStreams(tmdbId, mediaType = "movie", season = 1, episode = 1) {
  return __async(this, null, function* () {
    try {
      const meta = yield getTmdbMeta(tmdbId, mediaType);
      if (!meta.title)
        return [];
      const targetSeason = parseInt(season, 10) || 1;
      const targetEpisode = parseInt(episode, 10) || 1;
      const epTag = meta.isTv ? "S" + String(targetSeason).padStart(2, "0") + "E" + String(targetEpisode).padStart(2, "0") : "";
      const queries = [meta.title];
      const cleanTitle = meta.title.replace(/[:–—-]+/g, " ").replace(/\s+/g, " ").trim();
      if (cleanTitle && cleanTitle !== meta.title)
        queries.push(cleanTitle);
      if (meta.originalTitle && queries.indexOf(meta.originalTitle) < 0) {
        queries.push(meta.originalTitle);
      }
      let results = [];
      for (let q = 0; q < queries.length; q++) {
        const batch = yield searchSite(queries[q]);
        for (let i = 0; i < batch.length; i++)
          results.push(batch[i]);
        if (results.length >= 3)
          break;
      }
      if (!results.length)
        return [];
      const seenPosts = /* @__PURE__ */ Object.create(null);
      const ranked = results.filter((it) => {
        if (!it || !it.url || seenPosts[it.url])
          return false;
        seenPosts[it.url] = 1;
        return true;
      }).map((it) => ({ item: it, score: scorePost(it, meta, targetSeason) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
      if (!ranked.length)
        return [];
      const rawStreams = [];
      for (let p = 0; p < ranked.length; p++) {
        const post = ranked[p].item;
        const postHtml = yield fetchText(post.url, BASE_URL + "/", 1e4);
        if (!postHtml)
          continue;
        const ndLinks = parseNexdriveLinksFromPost(postHtml, post.title);
        if (!ndLinks.length)
          continue;
        const chosenTiers = ndLinks.sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality)).slice(0, 4);
        const tierResults = yield Promise.all(
          chosenTiers.map((tier) => __async(this, null, function* () {
            const metaInfo = {
              quality: tier.quality,
              size: tier.size,
              rawText: tier.rawText,
              epTag
            };
            if (/fast-dl\.[a-z]+\/dl\//i.test(tier.url)) {
              return yield resolveFastDlPage(tier.url, metaInfo);
            }
            const ndHtml = yield fetchText(tier.url, post.url, 9e3);
            if (!ndHtml)
              return [];
            const fastDlUrls = parseFastDlLinksFromNexdrive(ndHtml, meta.isTv, targetEpisode);
            if (!fastDlUrls.length)
              return [];
            const nested = yield Promise.all(
              fastDlUrls.slice(0, 2).map((fd) => resolveFastDlPage(fd, metaInfo))
            );
            const flat = [];
            for (let i = 0; i < nested.length; i++) {
              for (let j = 0; j < nested[i].length; j++)
                flat.push(nested[i][j]);
            }
            return flat;
          }))
        );
        for (let i = 0; i < tierResults.length; i++) {
          for (let j = 0; j < tierResults[i].length; j++) {
            rawStreams.push(tierResults[i][j]);
          }
        }
        if (rawStreams.length > 0)
          break;
      }
      if (!rawStreams.length)
        return [];
      const serverRank = (s) => {
        if (s === "FastDL R2")
          return 3;
        if (s === "PixelDrain")
          return 2;
        return 1;
      };
      rawStreams.sort((a, b) => {
        const qDiff = qualityRank(b.quality) - qualityRank(a.quality);
        if (qDiff !== 0)
          return qDiff;
        return serverRank(b.server) - serverRank(a.server);
      });
      const seenKeys = /* @__PURE__ */ Object.create(null);
      const finalStreams = [];
      for (let i = 0; i < rawStreams.length; i++) {
        const s = rawStreams[i];
        if (!s || !s.url || seenKeys[s.dedupKey] || seenKeys[s.url])
          continue;
        seenKeys[s.dedupKey] = 1;
        seenKeys[s.url] = 1;
        finalStreams.push(toStreamObject(s));
      }
      return finalStreams;
    } catch (err) {
      console.error("[VegaMovies34] Error:", err && err.message ? err.message : err);
      return [];
    }
  });
}
module.exports = { getStreams };
