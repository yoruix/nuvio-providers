"use strict";

// 4KHDHub provider for Nuvio
// Pure ES5, zero external dependencies (compatible with Hermes, SmartTV, Desktop & Node.js)
// Extraction flow informed by Eclipsia's Hexion (4kHdHub) provider.

var DEFAULT_BASE_URL = "https://4khdhub.lol";
var TMDB_API = "https://api.themoviedb.org/3";
var MEGA_API = "https://g.api.mega.co.nz/cs";
var TMDB_KEY = (typeof TMDB_API_KEY !== "undefined" && TMDB_API_KEY) || "439c478a771f35c05022f9feabcca01c";
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var MOBILE_UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

var domainCache = { url: DEFAULT_BASE_URL, ts: 0 };

// -----------------------------------------------------------------------------
// Runtime / HTTP Helpers
// -----------------------------------------------------------------------------

function detectRuntime() {
  var isTv = typeof setTimeout === "undefined" && typeof TextEncoder === "undefined" && typeof crypto === "undefined";
  var isSmart = typeof fetch === "function" && String(fetch).indexOf("__nuvioNativeFetch") !== -1;
  return {
    isTv: isTv,
    isSmart: isSmart,
    blocking: isTv && !isSmart
  };
}

function request(url, options, timeoutMs) {
  options = options || {};
  var canAbort = typeof AbortController !== "undefined" && typeof setTimeout === "function" && timeoutMs > 0;
  var controller = canAbort ? new AbortController() : null;
  var timer = controller
    ? setTimeout(function () {
        try { controller.abort(); } catch (e) {}
      }, timeoutMs)
    : null;

  var opts = {};
  for (var k in options) {
    if (Object.prototype.hasOwnProperty.call(options, k)) opts[k] = options[k];
  }
  if (controller) opts.signal = controller.signal;

  return Promise.resolve()
    .then(function () { return fetch(url, opts); })
    .then(
      function (res) {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        return res;
      },
      function () {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        return null;
      }
    );
}

function readText(res) {
  if (!res) return Promise.resolve("");
  return res.text().then(
    function (text) {
      if (text && text.indexOf("Just a moment...") !== -1) return "";
      return text || "";
    },
    function () { return ""; }
  );
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

function getHeader(res, name) {
  if (!res || !res.headers || typeof res.headers.get !== "function") return "";
  return res.headers.get(name) || "";
}

function cancelBody(res) {
  try {
    if (res && res.body && typeof res.body.cancel === "function") {
      res.body.cancel().catch(function () {});
    }
  } catch (e) {}
}

function fetchLatestDomain() {
  var now = Date.now();
  if (domainCache.ts > 0 && now - domainCache.ts < 3600000) {
    return Promise.resolve(domainCache.url);
  }
  return request(DOMAINS_URL, { headers: { "User-Agent": MOBILE_UA } }, 4000)
    .then(function (res) {
      if (!res || (typeof res.ok === "boolean" && !res.ok)) return domainCache.url;
      return readText(res).then(function (text) {
        var data = parseJson(text);
        if (data && data["4khdhub"]) {
          domainCache.url = String(data["4khdhub"]).replace(/\/+$/, "");
          domainCache.ts = now;
        }
        return domainCache.url;
      });
    })
    .then(null, function () { return domainCache.url; });
}

// -----------------------------------------------------------------------------
// String / URL / HTML Parsing Helpers (ES5, no cheerio required)
// -----------------------------------------------------------------------------

function pad2(n) {
  var s = String(n);
  return s.length < 2 ? "0" + s : s;
}

function decodeEntities(text) {
  var named = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
  return String(text || "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (all, code) {
    var key = code.toLowerCase();
    if (key.charAt(0) === "#") {
      var num = key.charAt(1) === "x" ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10);
      return num > 0 && num < 65536 ? String.fromCharCode(num) : all;
    }
    return Object.prototype.hasOwnProperty.call(named, key) ? named[key] : all;
  });
}

function decodeBase64(input) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var clean = String(input || "").replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  var bytes = "";
  var buffer = 0;
  var bits = 0;
  if (!clean || clean.length % 4 === 1 || /[^A-Za-z0-9+\/]/.test(clean)) return "";
  for (var i = 0; i < clean.length; i++) {
    buffer = ((buffer << 6) | chars.indexOf(clean.charAt(i))) & 4095;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes += String.fromCharCode((buffer >> bits) & 255);
    }
  }
  try {
    return decodeURIComponent(bytes.replace(/[\s\S]/g, function (c) {
      return "%" + (c.charCodeAt(0) < 16 ? "0" : "") + c.charCodeAt(0).toString(16);
    }));
  } catch (e) {
    return bytes;
  }
}

function decodeParam(value) {
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value;
  }
}

function originOf(url) {
  var match = /^(https?:\/\/[^\/?#]+)/i.exec(url);
  return match ? match[1] : url;
}

function toAbsoluteUrl(url, base) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.indexOf("//") === 0) return "https:" + url;
  if (url.charAt(0) === "/") return originOf(base) + url;
  if (url.charAt(0) === "?") return base.split("?")[0] + url;
  return base.split("?")[0].replace(/[^\/]*$/, "") + url;
}

function getAttr(tag, name) {
  var match = new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s\"'>]+))", "i").exec(tag);
  return match ? decodeEntities(match[1] || match[2] || match[3] || "") : "";
}

function hasClass(tag, name) {
  return (" " + getAttr(tag, "class").replace(/\s+/g, " ") + " ").indexOf(" " + name + " ") !== -1;
}

function findElements(html, test) {
  var opener = /<([a-z][a-z0-9]*)\b(?:"[^"]*"|'[^']*'|[^<>"'])*>/gi;
  var found = [];
  var match = opener.exec(html);
  while (match) {
    if (test(match[0])) {
      var tags = new RegExp("<(/?)" + match[1] + "\\b[^<>]*>", "gi");
      var depth = 1;
      var inner = html.length;
      tags.lastIndex = opener.lastIndex;
      var next = tags.exec(html);
      while (next) {
        depth += next[1] ? -1 : 1;
        if (depth === 0) {
          inner = next.index;
          break;
        }
        next = tags.exec(html);
      }
      found.push({ tag: match[0], inner: html.slice(opener.lastIndex, inner) });
    }
    match = opener.exec(html);
  }
  return found;
}

function byClass(html, name) {
  return findElements(html, function (tag) { return hasClass(tag, name); });
}

function textOf(html) {
  return decodeEntities(String(html || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function firstText(html, name) {
  var list = byClass(html, name);
  return list.length ? textOf(list[0].inner) : "";
}

function anchorsOf(html) {
  var pattern = /(<a\b(?:"[^"]*"|'[^']*'|[^<>"'])*>)([\s\S]*?)<\/a>/gi;
  var list = [];
  var match = pattern.exec(html);
  while (match) {
    list.push({
      href: getAttr(match[1], "href").trim(),
      id: getAttr(match[1], "id"),
      text: textOf(match[2])
    });
    match = pattern.exec(html);
  }
  return list;
}

function normalizeTitle(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[\s!-\/:-@\[-\x60{-~\u2013\u2014]+/g, " ")
    .trim();
}

function scoreTitleMatch(candidate, expected) {
  var a = normalizeTitle(candidate);
  var b = normalizeTitle(expected);
  if (!a || !b) return 0;
  if (a === b) return 2;
  return (a + " ").indexOf(b + " ") === 0 ? 1 : 0;
}

function isYearMatch(post, expectedYear) {
  return !post || !expectedYear || Math.abs(post - expectedYear) <= 1;
}

function parseSizeToBytes(text) {
  var match = /(\d+(?:\.\d+)?)\s*(TB|GB|MB|KB)/i.exec(text || "");
  if (!match) return 0;
  var power = { KB: 1, MB: 2, GB: 3, TB: 4 }[match[2].toUpperCase()];
  return Math.round(parseFloat(match[1]) * Math.pow(1024, power));
}

function formatBytes(val) {
  if (!val || val <= 0) return "";
  var k = 1024;
  var sizes = ["B", "KB", "MB", "GB", "TB"];
  var i = Math.floor(Math.log(val) / Math.log(k));
  if (i < 0) i = 0;
  if (i >= sizes.length) i = sizes.length - 1;
  return parseFloat((val / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function resolutionOf(text) {
  var match = /(2160p|1440p|1080p|720p|576p|480p|360p)/i.exec(text || "");
  if (match) return match[1].toLowerCase();
  return /\b4K\b|UHD/i.test(text || "") ? "2160p" : "";
}

function replaceNonDecimalDots(str) {
  return String(str || "").replace(/\./g, function (_match, offset, full) {
    var prev = offset > 0 ? full.charAt(offset - 1) : "";
    var next = offset + 1 < full.length ? full.charAt(offset + 1) : "";
    return /[0-9]/.test(prev) && /[0-9]/.test(next) ? "." : " ";
  });
}

function formatBitrate(bytes, minutes) {
  if (!bytes || !minutes) return "";
  return ((bytes * 8) / (minutes * 60) / 1000000).toFixed(1) + " Mbps";
}

function tzHeader() {
  var minutes = -new Date().getTimezoneOffset();
  var abs = Math.abs(minutes);
  return (minutes < 0 ? "-" : "+") + Math.floor(abs / 60) + "." + (abs % 60 < 10 ? "0" : "") + (abs % 60);
}

// -----------------------------------------------------------------------------
// Stream Formatting (repo Eclipsia-style card format)
// -----------------------------------------------------------------------------

function formatStreamCard(row, runtimeMinutes, isSeries, season, episode) {
  var resolution = row.resolution || resolutionOf(row.url) || "1080p";
  var sizeStr = row.size || (row.bytes ? formatBytes(row.bytes) : "");
  var server = String(row.server || "HubCloud").trim();
  var rawText = replaceNonDecimalDots(String(row.text || "").replace(/_/g, " "));

  var langMap = [
    ["English", /\b(eng|english)\b/i],
    ["Hindi", /\b(hin|hindi)\b/i],
    ["Tamil", /\b(tam|tamil)\b/i],
    ["Telugu", /\b(tel|telugu)\b/i],
    ["Malayalam", /\b(mal|malayalam)\b/i],
    ["Kannada", /\b(kan|kannada)\b/i],
    ["Bengali", /\b(ben|bengali|bangla)\b/i],
    ["Punjabi", /\b(pun|punjabi)\b/i],
    ["Marathi", /\b(mar|marathi)\b/i],
    ["Japanese", /\b(jap|jpn|japanese)\b/i],
    ["Korean", /\b(kor|korean)\b/i],
    ["Spanish", /\b(spa|spanish)\b/i],
    ["French", /\b(fre|fra|french)\b/i]
  ];
  var langs = [];
  for (var i = 0; i < langMap.length; i++) {
    if (langMap[i][1].test(rawText)) langs.push(langMap[i][0]);
  }
  if (langs.length === 0 && /\bdual[\s-]?audio\b/i.test(rawText)) {
    langs.push("English", "Hindi");
  }

  var rip = "";
  if (/\bremux\b/i.test(rawText)) rip = "Blu-ray";
  else if (/\bblu[\s-]?ray\b|\bbdrip\b|\bbrrip\b/i.test(rawText)) rip = "Blu-ray";
  else if (/\bweb[\s-]?dl\b/i.test(rawText)) rip = "WEB-DL";
  else if (/\bweb[\s-]?rip\b|\bhd[\s-]?rip\b/i.test(rawText)) rip = "WEBRip";

  var remux = /\bremux\b/i.test(rawText) ? "REMUX" : "";
  var imax = /\bimax\b/i.test(rawText) ? "IMAX" : "";
  var bitrate = formatBitrate(row.bytes, runtimeMinutes);

  var bitDepth = /\b10[\s-]?bit\b/i.test(rawText) ? "10Bit" : "";
  var hdr = [];
  if (/\b(dv|dolby\s*vision|dovi)\b/i.test(rawText)) hdr.push("DV");
  if (/\bhdr10\+|hdr10p\b/i.test(rawText)) hdr.push("HDR10+");
  else if (/\bhdr10\b/i.test(rawText)) hdr.push("HDR10");
  else if (/\bhdr\b/i.test(rawText)) hdr.push("HDR");
  else if (/\bsdr\b/i.test(rawText)) hdr.push("SDR");

  var vCodec = "";
  if (/\b(h\s*265|x265|hevc)\b/i.test(rawText)) vCodec = "H.265";
  else if (/\b(h\s*264|x264|avc)\b/i.test(rawText)) vCodec = "H.264";
  else if (/\bav1\b/i.test(rawText)) vCodec = "AV1";

  var aParts = [];
  var hasAtmos = /\batmos\b/i.test(rawText);
  if (/\btruehd\s*7[\s.]?1\b/i.test(rawText)) aParts.push("TrueHD 7.1");
  else if (/\btruehd\b/i.test(rawText)) aParts.push("TrueHD");
  if (/\b(ddp|eac3)\s*5[\s.]?1\b|\bdd\+\s*5[\s.]?1\b/i.test(rawText)) aParts.unshift("DDP 5.1");
  else if (/\b(ddp|eac3)\b|\bdd\+(?![a-z0-9])/i.test(rawText)) aParts.unshift("DDP");
  else if (/\b(dd|ac3)\s*5[\s.]?1\b/i.test(rawText)) aParts.unshift("DD 5.1");
  else if (/\bdts[\s-]?hd\s*ma\b/i.test(rawText)) aParts.push("DTS-HD MA");
  else if (/\bdts\b/i.test(rawText)) aParts.push("DTS");
  else if (aParts.length === 0 && /\baac\s*7[\s.]?1\b/i.test(rawText)) aParts.push("AAC 7.1");
  else if (aParts.length === 0 && /\baac\b/i.test(rawText)) aParts.push("AAC");
  var aCodec = aParts.join(" + ");
  if (hasAtmos) aCodec = aCodec ? aCodec + " Atmos" : "Atmos";

  var epTag = isSeries && season != null && episode != null ? "S" + pad2(season) + "E" + pad2(episode) : "";
  var line1 = [resolution.toUpperCase()].concat(langs, [epTag]).filter(Boolean).join(" \u2022 ");
  var line2 = [rip, remux, imax, server, bitrate].filter(Boolean).join(" \u2022 ");
  var line3 = [bitDepth].concat(hdr, [vCodec, aCodec]).filter(Boolean).join(" \u2022 ");

  var language = langs.length > 0 ? langs.join(", ") : (/\bdual[\s-]?audio\b/i.test(rawText) ? "Dual Audio" : "");
  var headers = { "User-Agent": MOBILE_UA };
  if (row.referer) headers.Referer = row.referer;

  return {
    name: ["4kHdHub", resolution, sizeStr || server].filter(Boolean).join(" \u2022 "),
    title: [line1, line2, line3].filter(Boolean).join("\n"),
    url: row.url,
    quality: resolution,
    size: sizeStr || undefined,
    language: language || undefined,
    provider: "4khdhub",
    headers: headers,
    behaviorHints: {
      bingeGroup: "4khdhub-" + server
    }
  };
}

// -----------------------------------------------------------------------------
// Main Entry Point
// -----------------------------------------------------------------------------

function getStreams(tmdbId, mediaType, season, episode) {
  var rt = detectRuntime();
  var HEADERS = { "User-Agent": MOBILE_UA };
  var API_HEADERS = { "User-Agent": MOBILE_UA, "Accept": "application/json" };
  var baseUrl = DEFAULT_BASE_URL;
  var runtimeMinutes = null;

  mediaType = String(mediaType || "").toLowerCase().trim();
  if (mediaType === "series" || mediaType === "show" || mediaType === "other") mediaType = "tv";

  function runAll(list, fn) {
    var results = new Array(list.length);
    var next = 0;
    var workers = [];
    var width = rt.blocking ? 1 : rt.isSmart ? 4 : list.length;

    function worker() {
      var i = next;
      if (i >= list.length) return Promise.resolve();
      next += 1;
      return Promise.resolve()
        .then(function () { return fn(list[i]); })
        .then(function (r) { results[i] = r; }, function () { results[i] = null; })
        .then(worker);
    }

    while (workers.length < width && workers.length < list.length) workers.push(worker());
    return Promise.all(workers).then(function () { return results; });
  }

  function fetchText(url, headers, timeoutMs) {
    return request(url, { headers: headers || HEADERS }, timeoutMs || 7000).then(readText);
  }

  function fetchPage(url, headers, timeoutMs) {
    return request(url, { headers: headers || HEADERS }, timeoutMs || 7000).then(function (res) {
      return readText(res).then(function (html) {
        return { url: (res && res.url) || url, html: html };
      });
    });
  }

  function fetchJson(url, headers, timeoutMs) {
    return request(url, { headers: headers || API_HEADERS }, timeoutMs || 6000).then(function (res) {
      return res && res.ok ? readText(res).then(parseJson) : null;
    });
  }

  function buildQuery() {
    var isTv = mediaType === "tv";
    if (!/^\d+$/.test(String(tmdbId))) return null;
    if (!isTv && mediaType !== "movie") return null;
    if (isTv && (season == null || episode == null)) return null;
    return {
      type: mediaType,
      id: String(tmdbId),
      season: isTv ? parseInt(season, 10) : null,
      episode: isTv ? parseInt(episode, 10) : null
    };
  }

  function fetchTmdbInfo(id, type) {
    var url = TMDB_API + "/" + type + "/" + id + "?api_key=" + TMDB_KEY + "&append_to_response=alternative_titles";
    return fetchJson(url, API_HEADERS, 6000).then(function (data) {
      if (!data) return null;
      var alt = data.alternative_titles || {};
      var extra = (alt.titles || alt.results || []).filter(function (item) {
        return item && /^(US|GB|IN)$/.test(item.iso_3166_1);
      }).map(function (item) { return item.title; });
      var titles = [data.title || data.name, data.original_title || data.original_name].concat(extra).filter(function (t, i, all) {
        return t && normalizeTitle(t) && all.indexOf(t) === i;
      }).slice(0, 4);
      var year = parseInt(String(data.release_date || data.first_air_date || "").slice(0, 4), 10) || 0;
      runtimeMinutes = type === "tv"
        ? ((data.episode_run_time && data.episode_run_time[0]) || (data.last_episode_to_air && data.last_episode_to_air.runtime) || null)
        : (data.runtime || null);
      return titles.length ? { titles: titles, year: year } : null;
    });
  }

  function parseCards(html) {
    return byClass(html, "movie-card").map(function (card) {
      var img = /<img\b[^<>]*>/i.exec(card.inner);
      var year = /\d{4}/.exec(firstText(card.inner, "movie-card-meta"));
      var formatText = firstText(card.inner, "movie-card-format");
      var url = toAbsoluteUrl(getAttr(card.tag, "href"), baseUrl + "/");
      return {
        url: url,
        title: firstText(card.inner, "movie-card-title") || (img ? getAttr(img[0], "alt").trim() : ""),
        year: year ? parseInt(year[0], 10) : 0,
        isSeries: url.indexOf("-series-") !== -1 || /series/i.test(formatText)
      };
    }).filter(function (card) { return card.url && card.title; });
  }

  function pickCard(cards, title, info, isTv) {
    var best = null;
    var bestScore = 0;
    cards.forEach(function (card) {
      var match = scoreTitleMatch(card.title, title);
      var close = isYearMatch(card.year, info.year);
      if (!match || (!isTv && card.isSeries)) return;
      if (!close && !(isTv && match === 2 && card.year > info.year)) return;
      if (match === 1 && card.year !== info.year) return;
      var score = match * 8 + (card.isSeries === isTv ? 4 : 0) + (card.year === info.year ? 2 : close ? 1 : 0);
      if (score > bestScore) {
        best = card;
        bestScore = score;
      }
    });
    return best;
  }

  function searchSite(info, isTv, index) {
    if (index >= info.titles.length) return Promise.resolve(null);
    var title = info.titles[index].replace(/\([^)]*\)|\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim() || info.titles[index];
    var searchUrl = baseUrl + "/?s=" + encodeURIComponent(title).replace(/%20/g, "+");
    return fetchText(searchUrl, HEADERS, 7000).then(function (html) {
      var card = pickCard(parseCards(html), title, info, isTv);
      return card || searchSite(info, isTv, index + 1);
    });
  }

  function webLinks(html) {
    return anchorsOf(html).map(function (a) { return a.href; }).filter(function (href, i, all) {
      return /^http/i.test(href) && href.indexOf("t.me") === -1 && all.indexOf(href) === i;
    });
  }

  function movieFiles(html) {
    return byClass(html, "download-item").map(function (item) {
      var name = firstText(item.inner, "file-title");
      var header = byClass(item.inner, "download-header")[0];
      var size = "";
      if (header) {
        if (!name) name = textOf(header.inner.replace(/<([a-z0-9]+)\b[^>]*>[\s\S]*?<\/\1>/gi, " "));
        byClass(header.inner, "badge").forEach(function (badge) {
          if (!size && /\d\s*(GB|MB)/i.test(textOf(badge.inner))) size = textOf(badge.inner);
        });
      }
      var text = name + " " + (header ? textOf(header.inner) : "");
      return { name: name, text: text, size: size, links: webLinks(item.inner) };
    }).filter(function (file) { return file.links.length; });
  }

  function selectEpisode(files, target) {
    var wanted = target;
    if (target.position != null) {
      var keys = files.filter(function (f) { return f.season >= 2; })
        .sort(function (a, b) { return a.season - b.season || a.episode - b.episode; })
        .filter(function (f, i, all) {
          return i === 0 || f.season !== all[i - 1].season || f.episode !== all[i - 1].episode;
        });
      wanted = keys[target.position];
      if (!wanted) return [];
    }
    return files.filter(function (f) { return f.season === wanted.season && f.episode === wanted.episode; });
  }

  function episodeFiles(html, target) {
    var section = findElements(html, function (tag) { return getAttr(tag, "id") === "episodes"; })[0];
    var scope = section ? section.inner : html;
    var files = [];
    byClass(scope, "episode-item").forEach(function (group) {
      var titleText = firstText(group.inner, "episode-title");
      var match = /(?:S|Season\s*)(\d+)/i.exec(titleText) || /(\d+)/.exec(firstText(group.inner, "episode-number"));
      var groupSeason = match ? parseInt(match[1], 10) : 1;
      byClass(group.inner, "episode-download-item").forEach(function (item) {
        var name = firstText(item.inner, "episode-file-title");
        var found = /(\d+)/.exec(firstText(item.inner, "badge-psa")) || /(?:Episode[\s\-]*|E)(\d+)/i.exec(name);
        if (!found) return;
        var linkBoxes = byClass(item.inner, "episode-links");
        var linkHtml = linkBoxes.length ? linkBoxes.map(function (box) { return box.inner; }).join("") : item.inner;
        var links = webLinks(linkHtml);
        if (!links.length) return;
        var text = name + " " + textOf(item.inner.replace(/<a\b[\s\S]*?<\/a>/gi, " "));
        files.push({
          season: groupSeason,
          episode: parseInt(found[1], 10),
          name: name,
          text: text,
          size: firstText(item.inner, "badge-size"),
          links: links
        });
      });
    });
    return selectEpisode(files, target);
  }

  function fetchTarget(query) {
    var plain = { season: query.season, episode: query.episode };
    if (query.id !== "65942") return Promise.resolve(plain);
    return fetchJson(TMDB_API + "/tv/" + query.id + "?api_key=" + TMDB_KEY, API_HEADERS, 6000).then(function (show) {
      var seasons = ((show && show.seasons) || []).map(function (s) { return s.season_number; }).filter(function (n) { return n > 0; });
      return runAll(seasons, function (n) {
        return fetchJson(TMDB_API + "/tv/" + query.id + "/season/" + n + "?api_key=" + TMDB_KEY, API_HEADERS, 6000);
      }).then(function (lists) {
        if (!lists.length || lists.some(function (l) { return !l || !l.episodes; })) return null;
        var all = lists.reduce(function (sum, l) { return sum.concat(l.episodes); }, []).sort(function (a, b) {
          return a.season_number - b.season_number || a.episode_number - b.episode_number;
        });
        for (var i = 0; i < all.length; i++) {
          if (all[i].season_number === query.season && all[i].episode_number === query.episode) {
            return i < 25 ? { season: 1, episode: i + 1 } : { position: i - 25 };
          }
        }
        return null;
      });
    });
  }

  function makeRow(file, server, url, referer) {
    var link = String(url || "").trim().replace(/ /g, "%20");
    if (!/^https?:\/\/[^\s]+$/i.test(link)) return [];
    return [{
      server: server,
      url: link,
      referer: referer || "",
      text: file.text,
      resolution: resolutionOf(file.name) || resolutionOf(file.text) || resolutionOf(link) || "1080p",
      size: file.size || "",
      bytes: parseSizeToBytes(file.size)
    }];
  }

  function decodeGreen(url) {
    return fetchText(url, { "User-Agent": MOBILE_UA, "Referer": baseUrl + "/" }, 7000).then(function (body) {
      var match = /s\(\s*['"]o['"]\s*,\s*['"]([^'"]+)['"]/.exec(body) || /['"]o['"]\s*,\s*['"]([^'"]+)['"]/.exec(body);
      if (!match) return "";
      var rotated = decodeBase64(decodeBase64(match[1])).replace(/[a-z]/gi, function (c) {
        var base = c <= "Z" ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
      });
      var data = parseJson(decodeBase64(rotated));
      return data && data.o ? decodeBase64(data.o).trim() : "";
    });
  }

  function probeRedirect(url, headers) {
    var reqHeaders = { "User-Agent": MOBILE_UA, "Range": "bytes=0-0" };
    if (headers && headers.Referer) reqHeaders.Referer = headers.Referer;
    return request(url, { headers: reqHeaders, redirect: "manual" }, 5000).then(function (res) {
      if (!res) return "";
      cancelBody(res);
      var location = getHeader(res, "location");
      return location ? toAbsoluteUrl(location, url) : res.url || url;
    });
  }

  function resolveFinalUrl(url, hops, stop) {
    return probeRedirect(url).then(function (next) {
      if (!next || next === url || hops >= 6 || /\.(mkv|mp4)(\?|$)/i.test(next) || (stop && next.indexOf(stop) !== -1)) return next;
      return resolveFinalUrl(next, hops + 1, stop);
    });
  }

  function t3(file, href) {
    return resolveFinalUrl(href, 0).then(function (direct) {
      return !direct || direct === href ? [] : makeRow(file, "T3", direct);
    });
  }

  function tenGbps(file, href) {
    return resolveFinalUrl(href, 0, "link=").then(function (found) {
      var url = found || href;
      var at = url.indexOf("link=");
      if (at !== -1) url = decodeParam(url.slice(at + 5));
      if (url === href && !/googleusercontent|\.(mkv|mp4)(\?|$)/i.test(url)) return [];
      return makeRow(file, "10Gbps", url);
    });
  }

  function gdrive(file, href) {
    var url = href;
    if (/drive\.google/i.test(href)) {
      var id = /\/file\/d\/([A-Za-z0-9_-]+)/.exec(href) || /[?&]id=([A-Za-z0-9_-]+)/.exec(href);
      if (id) url = "https://drive.usercontent.google.com/download?id=" + id[1] + "&export=download&confirm=t";
    }
    return makeRow(file, "GDrive", url);
  }

  function watch(file, href) {
    var match = /[?&]u=([^&]+)/.exec(href);
    var real = match ? decodeBase64(decodeParam(match[1])) : "";
    return !real || real.indexOf("googleusercontent") !== -1 ? [] : makeRow(file, "Watch", real);
  }

  function pixel(file, href) {
    var match = /\/(?:u|file)\/([A-Za-z0-9]+)/i.exec(href);
    if (!match || match[1].toLowerCase() === "negn6f") return [];
    var host = /pixeldrain\.com/i.test(href) ? "https://pixeldrain.com" : "https://pixeldrain.dev";
    return fetchJson(host + "/api/file/" + match[1] + "/info", API_HEADERS, 5000).then(function (info) {
      if (!info || info.can_download === false) return [];
      if (info.size != null && !(Number(info.size) > 0)) return [];
      return makeRow(file, "PixelDrain", host + "/api/file/" + match[1], host + "/");
    });
  }

  function buzz(file, href) {
    var last = href.replace(/\/+$/, "").split("/").pop();
    var found = /^[a-z0-9]{8,20}$/i.test(last) ? null : /([a-z0-9]{8,20})\/?(?:\?[^\/]*)?$/i.exec(href);
    var id = found ? found[1] : last;

    return fetchPage(originOf(href) + "/" + id, HEADERS, 6000).then(function (landing) {
      var page = landing.html;
      var base = originOf(landing.url);
      var pageUrl = base + "/" + id;
      var link = /<a[^>]*hx-get=["']([^"']*download[^"']*)["']/i.exec(page) || /href=["']([^"']*\/download[^"']*)["']/i.exec(page);
      if (!link) return [];
      var value = decodeEntities(link[1]);
      var token = /^http/i.test(value) ? value : base + "/" + value.replace(/^\/+/, "");
      var headers = {
        "User-Agent": MOBILE_UA,
        "HX-Request": "true",
        "HX-Current-URL": pageUrl,
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "same-origin",
        "Accept": "*/*",
        "Referer": pageUrl,
        "Range": "bytes=0-0"
      };
      return request(token, { headers: headers, redirect: "manual" }, 5000).then(function (res) {
        if (!res) return [];
        var direct = getHeader(res, "hx-redirect") || getHeader(res, "location");
        if (/^http/i.test(direct)) {
          cancelBody(res);
          return makeRow(file, "Buzz", direct);
        }
        return readText(res).then(function (text) {
          var urls = text.match(/https?:\/\/[^\s"'<>]+/g) || [];
          for (var i = 0; i < urls.length; i++) {
            if (/download/i.test(urls[i]) || /\.(mkv|mp4|avi|webm|m4v|ts)(\?|$)/i.test(urls[i])) {
              return makeRow(file, "Buzz", urls[i]);
            }
          }
          return [];
        });
      });
    });
  }

  function mgt(file, href) {
    var handle = href.replace(/\/+$/, "").split("/").pop();
    var options = {
      method: "POST",
      headers: { "User-Agent": MOBILE_UA, "Content-Type": "application/json" },
      body: "[{\"a\":\"f\",\"c\":1,\"r\":1}]"
    };
    return request(MEGA_API + "?x=" + handle, options, 6000).then(readText).then(function (text) {
      var data = parseJson(text);
      var nodes = (data && data[0] && data[0].f) || [];
      var best = null;
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node && node.t === 0 && node.h && (!best || Number(node.s || 0) > Number(best.s || 0))) best = node;
      }
      if (!best) return [];
      var url = MEGA_API + "/g?x=" + handle + "&n=" + best.h + "&fn=video.mkv";
      return probeRedirect(url, { Referer: "https://transfer.it/" }).then(function (direct) {
        return !direct || direct === url || direct.indexOf("transfer.it") !== -1 ? [] : makeRow(file, "Mega", direct);
      });
    });
  }

  function pickButton(file, text, href) {
    var label = text.toLowerCase();
    var link = href.toLowerCase();
    if (!/^http/i.test(href) || !/^(download|watch)/.test(label)) return [];
    if (/telegram|zipdisk|tbox/.test(label) || /\.zip$/.test(link.split("?")[0])) return [];
    if (link.indexOf("/drive/zd/") !== -1 || link.indexOf("pixel.hubcloud") !== -1) return [];
    if (label.indexOf("t3") !== -1 || link.indexOf("t3dl.php") !== -1) return t3(file, href);
    if (label.indexOf("10gbps") !== -1 || link.indexOf("gpdl") !== -1) return tenGbps(file, href);
    if (link.indexOf("drive.google") !== -1 || link.indexOf("googleusercontent") !== -1) return gdrive(file, href);
    if (label.indexOf("fslv2") !== -1 || label.indexOf("fsl v2") !== -1 || link.indexOf("r2.cloudflarestorage.com") !== -1) {
      return makeRow(file, "FSLv2", href);
    }
    if (label.indexOf("fsl") !== -1) return makeRow(file, "FSL", href);
    if (label.indexOf("buzz") !== -1) return buzz(file, href);
    if (label.indexOf("mgt") !== -1 || link.indexOf("transfer.it") !== -1) return mgt(file, href);
    if (label.indexOf("pixel") !== -1 || link.indexOf("pixeldrain") !== -1) return pixel(file, href);
    if (label.indexOf("download file") !== -1 || link.indexOf(".r2.dev") !== -1) return makeRow(file, "HubCloud", href);
    if (label.indexOf("watch") === 0) return watch(file, href);
    return [];
  }

  function parseJsPixel(html) {
    var vars = {};
    var out = {};
    var declared = /var\s+([A-Za-z_]\w*)\s*=\s*["']([^"']+)["']/g;
    var byVariable = /getElementById\(\s*["']([^"']+)["']\s*\)\s*\.\s*href\s*=\s*([A-Za-z_]\w*)/g;
    var byValue = /getElementById\(\s*["']([^"']+)["']\s*\)\s*\.\s*href\s*=\s*["']([^"']+)["']/g;
    var match = declared.exec(html);
    var fallback = "";
    while (match) {
      vars["$" + match[1]] = match[2];
      if (/pixeldrain/i.test(match[2])) {
        if (match[1].indexOf("pxl") === 0) out["$" + match[1]] = match[2];
        if (!fallback) fallback = match[2];
      }
      match = declared.exec(html);
    }
    if (!out.$pxl && fallback) out.$pxl = fallback;
    match = byVariable.exec(html);
    while (match) {
      if (vars["$" + match[2]]) out["$" + match[1]] = vars["$" + match[2]];
      match = byVariable.exec(html);
    }
    match = byValue.exec(html);
    while (match) {
      out["$" + match[1]] = match[2];
      match = byValue.exec(html);
    }
    return out;
  }

  function readButtons(file, html) {
    var live = parseJsPixel(html);
    var seen = {};
    var picks = [];
    anchorsOf(html).forEach(function (a) {
      var href = a.href;
      if (live["$" + a.id]) href = live["$" + a.id];
      else if (a.id.indexOf("pxl") === 0 || href.toLowerCase().indexOf("negn6f") !== -1) href = live.$pxl || href;
      if (!href || seen["$" + href]) return;
      seen["$" + href] = true;
      picks.push({ text: a.text, href: href });
    });
    return runAll(picks, function (pick) {
      return pickButton(file, pick.text, pick.href);
    }).then(function (lists) {
      return lists.reduce(function (all, list) { return all.concat(list || []); }, []);
    });
  }

  function hubCloud(file, url) {
    return fetchPage(url, HEADERS, 7000).then(function (drive) {
      if (!drive.html) return [];
      var button = anchorsOf(drive.html).filter(function (a) { return a.id === "download"; })[0];
      var script = /var\s+url\s*=\s*['"]([^'"]+)['"]/.exec(drive.html);
      var gamer = button && /^http/i.test(button.href) ? button.href : (script ? script[1] : "");
      if (!gamer) {
        if (drive.url.indexOf("hubcloud.php") !== -1) return readButtons(file, drive.html);
        return [];
      }
      var nextUrl = toAbsoluteUrl(gamer, drive.url);
      return fetchText(nextUrl, { "User-Agent": MOBILE_UA, "Referer": drive.url }, 7000).then(function (html) {
        return html ? readButtons(file, html) : [];
      });
    });
  }

  function readLanding(file, url, referer) {
    return fetchText(url, { "User-Agent": MOBILE_UA, "Referer": referer }, 7000).then(function (html) {
      var rows = [];
      anchorsOf(html).forEach(function (a) {
        var href = toAbsoluteUrl(a.href, url);
        if (!/^http/i.test(href) || href.indexOf("hubdrive.blog") !== -1) return;
        var isButton = /^(download here|try instant)/i.test(a.text);
        if (!isButton && !/workers\.dev|\.r2\.dev|r2\.cloudflarestorage\.com|data\.gd/i.test(href)) return;
        rows = rows.concat(makeRow(file, /workers\.dev/i.test(href) ? "gDrive" : "HubDrive", href));
      });
      return rows;
    });
  }

  function hubDriveInstant(file, pageUrl, downId) {
    var match = /\/file\/([A-Za-z0-9]+)/.exec(pageUrl);
    var id = downId || (match ? match[1] : "");
    if (!id) return Promise.resolve([]);
    var options = {
      method: "POST",
      headers: {
        "User-Agent": MOBILE_UA,
        "Content-Type": "application/x-www-form-urlencoded",
        "X-Requested-With": "XMLHttpRequest",
        "X-Tz": tzHeader(),
        "Referer": pageUrl
      },
      body: "id=" + encodeURIComponent(id)
    };
    return request(originOf(pageUrl) + "/ajax.php?ajax=direct-download", options, 6000)
      .then(readText)
      .then(function (text) {
        var data = parseJson(text);
        if (!data || String(data.code) !== "200") return [];
        var path = typeof data.file === "string" ? data.file : "";
        var name = /[?&]n=([^&]+)/.exec(path);
        var isZip = name && /\.zip$/i.test(decodeBase64(decodeParam(name[1])));
        var gd = (data.data && typeof data.data.gd === "string" && data.data.gd) || "";
        var direct = /googleusercontent|drive\.google/.test(gd) ? [] : makeRow(file, "HubDrive", gd);
        if (!path || isZip) return direct;
        return readLanding(file, toAbsoluteUrl(path, originOf(pageUrl) + "/"), pageUrl).then(function (rows) {
          return rows.concat(direct);
        });
      });
  }

  function hubDrive(file, url, openDrive) {
    return fetchPage(url, HEADERS, 7000).then(function (page) {
      if (!page.html) return null;
      var cloud = anchorsOf(page.html).filter(function (a) {
        return a.href.indexOf("hubcloud") !== -1 && a.href.indexOf("/drive/") !== -1;
      })[0];
      var node = findElements(page.html, function (tag) { return getAttr(tag, "id") === "down-id"; })[0];
      if (!node && !cloud) return { file: file, rows: [], drive: null };
      var branches = [
        function () { return hubDriveInstant(file, page.url, node ? textOf(node.inner) : ""); },
        function () { return cloud ? openDrive(file, cloud.href) : Promise.resolve(null); }
      ];
      return runAll(branches, function (branch) { return branch(); }).then(function (parts) {
        return { file: file, rows: parts[0] || [], drive: parts[1] };
      });
    });
  }

  function resolveLink(job, openDrive) {
    var direct = job.link.indexOf("hubcloud") !== -1 || job.link.indexOf("hubdrive") !== -1;
    return (direct ? Promise.resolve(job.link) : decodeGreen(job.link)).then(function (target) {
      if (!target) return null;
      if (target.indexOf("hubdrive") !== -1) return hubDrive(job.file, target, openDrive);
      return openDrive(job.file, target).then(function (drive) {
        return { file: job.file, rows: [], drive: drive };
      });
    });
  }

  function resolveFiles(files) {
    var opened = {};
    var jobs = files.reduce(function (all, file) {
      return all.concat(file.links.map(function (link) { return { file: file, link: link }; }));
    }, []);

    function openDrive(file, url) {
      if (!url || url.indexOf("hubcloud") === -1) return Promise.resolve(null);
      var id = /\/(?:drive|file)\/([A-Za-z0-9]+)/.exec(url);
      var key = "$" + (id ? id[1] : url);
      if (!opened[key]) opened[key] = hubCloud(file, url).then(null, function () { return []; });
      return opened[key].then(function (rows) { return { key: key, rows: rows }; });
    }

    return runAll(jobs, function (job) {
      return resolveLink(job, openDrive);
    }).then(function (found) {
      var seen = {};
      return found.filter(Boolean).reduce(function (all, entry) {
        var drive = entry.drive;
        var rows = all.concat(entry.rows);
        if (!drive || seen[drive.key]) return rows;
        seen[drive.key] = true;
        return drive.rows.reduce(function (list, row) {
          return list.concat(makeRow(entry.file, row.server, row.url, row.referer));
        }, rows);
      }, []);
    });
  }

  function isPlayableUrl(row) {
    if (!row || !row.url) return false;
    return !/\.(?:zip|rar|7z|tar|gz)(?:$|\?)/i.test(row.url);
  }

  function isBadResponse(res) {
    if (!res) return false;
    var ct = getHeader(res, "content-type").toLowerCase();
    return res.status >= 400 ||
      ct.indexOf("text/html") !== -1 ||
      ct.indexOf("application/json") !== -1 ||
      ct.indexOf("application/xml") !== -1 ||
      ct.indexOf("text/xml") !== -1 ||
      ct.indexOf("application/zip") !== -1;
  }

  function probeStreamAttempt(url, referer, rangeHeader, timeoutMs) {
    var headers = { "User-Agent": MOBILE_UA, "Range": rangeHeader };
    if (referer) headers.Referer = referer;
    return request(url, { method: "GET", headers: headers }, timeoutMs).then(function (res) {
      if (!res) return "unknown";
      cancelBody(res);
      return isBadResponse(res) ? "bad" : "ok";
    });
  }

  function delayMs(ms) {
    if (typeof setTimeout !== "function") return Promise.resolve();
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function verifyStreamRow(row) {
    if (!isPlayableUrl(row)) return Promise.resolve(null);
    if (rt.blocking) {
      row._probeRank = 0;
      return Promise.resolve(row);
    }
    return probeStreamAttempt(row.url, row.referer, "bytes=0-0", 2800).then(function (first) {
      if (first === "ok") {
        row._probeRank = 0;
        return row;
      }
      if (first === "unknown") {
        row._probeRank = 2;
        return row;
      }
      return delayMs(200).then(function () {
        return probeStreamAttempt(row.url, row.referer, "bytes=0-100", 3000).then(function (second) {
          if (second === "bad") return null;
          row._probeRank = second === "ok" ? 1 : 3;
          return row;
        });
      });
    });
  }

  function serverRank(server) {
    var s = String(server || "").toLowerCase();
    if (s === "fslv2" || s === "fsl") return 1;
    if (s === "mega" || s === "pixeldrain") return 2;
    if (s === "gdrive" || s === "hubdrive") return 3;
    if (s === "hubcloud" || s === "10gbps" || s === "t3" || s === "buzz") return 4;
    return 5;
  }

  function finalize(rows, isTv) {
    var seen = {};
    var unique = rows.filter(function (row) {
      if (!isPlayableUrl(row) || seen["$" + row.url]) return false;
      seen["$" + row.url] = true;
      return true;
    });

    return runAll(unique, verifyStreamRow).then(function (checked) {
      var alive = checked.filter(Boolean);
      alive.sort(function (a, b) {
        var resDiff = (parseInt(b.resolution, 10) || 0) - (parseInt(a.resolution, 10) || 0);
        if (resDiff !== 0) return resDiff;
        var pDiff = (a._probeRank || 0) - (b._probeRank || 0);
        if (pDiff !== 0) return pDiff;
        var sDiff = serverRank(a.server) - serverRank(b.server);
        if (sDiff !== 0) return sDiff;
        return (b.bytes || 0) - (a.bytes || 0);
      });

      return alive.map(function (row) {
        return formatStreamCard(row, runtimeMinutes, isTv, season, episode);
      });
    });
  }

  try {
    var query = buildQuery();
    if (!query) return Promise.resolve([]);
    var isTv = query.type === "tv";

    return Promise.all([fetchTmdbInfo(query.id, query.type), fetchLatestDomain()]).then(function (pair) {
      var info = pair[0];
      baseUrl = pair[1] || DEFAULT_BASE_URL;
      if (!info) return [];
      return searchSite(info, isTv, 0).then(function (card) {
        if (!card) return [];
        return fetchText(card.url, HEADERS, 7000).then(function (html) {
          if (!html) return [];
          if (!isTv) {
            return resolveFiles(movieFiles(html)).then(function (rows) {
              return finalize(rows, false);
            });
          }
          return fetchTarget(query).then(function (target) {
            if (!target) return [];
            return resolveFiles(episodeFiles(html, target)).then(function (rows) {
              return finalize(rows, true);
            });
          });
        });
      });
    }).then(null, function () { return []; });
  } catch (e) {
    return Promise.resolve([]);
  }
}

// Export for React Native / Sandbox compatibility
if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: getStreams };
}
try { if (typeof globalThis !== "undefined") globalThis.getStreams = getStreams; } catch (e) {}
try { if (typeof global !== "undefined") global.getStreams = getStreams; } catch (e) {}
