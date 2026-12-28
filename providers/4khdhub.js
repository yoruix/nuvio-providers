"use strict";

var cheerio = require("cheerio-without-node-native");

// Constants
var BASE_URL = "https://4khdhub.lol";
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";
var DOMAINS_URL = "https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json";
var domainCache = { url: BASE_URL, ts: 0 };

// Helpers
// -----------------------------------------------------------------------------

function pad2(n) {
  var s = String(n);
  return s.length < 2 ? "0" + s : s;
}

function fetchText(url, options) {
  options = options || {};
  var retries = options.retries !== undefined ? options.retries : 2;
  var delay = options.delay !== undefined ? options.delay : 1000;
  var timeoutMs = options.timeout !== undefined ? options.timeout : 12000;

  function attempt(i) {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = (controller && typeof setTimeout === "function")
      ? setTimeout(function () { controller.abort(); }, timeoutMs)
      : null;

    var fetchOptions = {
      headers: Object.assign({ "User-Agent": USER_AGENT }, options.headers || {})
    };
    if (controller) {
      fetchOptions.signal = controller.signal;
    }

    return fetch(url, fetchOptions)
      .then(function (response) {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        if (typeof response.ok === "boolean" && !response.ok) {
          console.log("[4KHDHub] HTTP " + response.status + " for " + url);
          return null;
        }
        return response.text().then(function (text) {
          if (text && text.indexOf("Just a moment...") !== -1) {
            console.log("[4KHDHub] Cloudflare challenge on " + url);
            return null;
          }
          return text;
        });
      })
      .catch(function (err) {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        var msg = err && err.message ? err.message : String(err);
        console.log("[4KHDHub] Request failed for " + url + ": " + msg + (i < retries ? ", retrying (" + (i + 1) + "/" + retries + ")..." : ""));
        if (i < retries) {
          var waitMs = delay * Math.pow(2, i);
          if (typeof setTimeout === "function") {
            return new Promise(function (resolve) {
              setTimeout(resolve, waitMs);
            }).then(function () {
              return attempt(i + 1);
            });
          }
          return attempt(i + 1);
        }
        return null;
      });
  }

  return attempt(0);
}

function fetchLatestDomain() {
  var now = Date.now();
  if (domainCache.ts > 0 && now - domainCache.ts < 3600000) {
    return Promise.resolve(domainCache.url);
  }
  return fetchText(DOMAINS_URL, { retries: 0, timeout: 5000 })
    .then(function (text) {
      if (text) {
        try {
          var data = JSON.parse(text);
          if (data && data["4khdhub"]) {
            domainCache.url = String(data["4khdhub"]).replace(/\/+$/, "");
            domainCache.ts = now;
          }
        } catch (e) {}
      }
      return domainCache.url;
    })
    .catch(function () {
      return domainCache.url;
    });
}

function getTmdbDetails(tmdbId, type) {
  var isSeries = type === "series" || type === "tv";
  var endpoint = isSeries ? "tv" : "movie";
  var url = "https://api.themoviedb.org/3/" + endpoint + "/" + tmdbId + "?api_key=" + TMDB_API_KEY;
  console.log("[4KHDHub] Fetching TMDB details from: " + url);
  return fetch(url)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (!data || (!data.name && !data.title)) return null;
      if (isSeries) {
        return {
          title: data.name,
          year: data.first_air_date ? parseInt(data.first_air_date.split("-")[0], 10) : 0
        };
      } else {
        return {
          title: data.title,
          year: data.release_date ? parseInt(data.release_date.split("-")[0], 10) : 0
        };
      }
    })
    .catch(function (error) {
      console.log("[4KHDHub] TMDB request failed: " + (error && error.message ? error.message : String(error)));
      return null;
    });
}

function atob(input) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  var str = String(input).replace(/=+$/, "");
  if (str.length % 4 === 1) {
    throw new Error("'atob' failed: The string to be decoded is not correctly encoded.");
  }
  var output = "";
  for (
    var bc = 0, bs, buffer, i = 0;
    (buffer = str.charAt(i++));
    ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
      ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
      : 0
  ) {
    buffer = chars.indexOf(buffer);
  }
  return output;
}

function rot13Cipher(str) {
  return str.replace(/[a-zA-Z]/g, function (c) {
    return String.fromCharCode((c <= "Z" ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26);
  });
}

function levenshteinDistance(s, t) {
  if (s === t) return 0;
  var n = s.length;
  var m = t.length;
  if (n === 0) return m;
  if (m === 0) return n;
  var d = [];
  for (var i = 0; i <= n; i++) {
    d[i] = [];
    d[i][0] = i;
  }
  for (var j = 0; j <= m; j++) {
    d[0][j] = j;
  }
  for (var i2 = 1; i2 <= n; i2++) {
    for (var j2 = 1; j2 <= m; j2++) {
      var cost = s.charAt(i2 - 1) === t.charAt(j2 - 1) ? 0 : 1;
      d[i2][j2] = Math.min(d[i2 - 1][j2] + 1, d[i2][j2 - 1] + 1, d[i2 - 1][j2 - 1] + cost);
    }
  }
  return d[n][m];
}

function parseBytes(val) {
  if (typeof val === "number") return val;
  if (!val) return 0;
  var match = String(val).match(/^([0-9.]+)\s*([a-zA-Z]+)$/);
  if (!match) return 0;
  var num = parseFloat(match[1]);
  var unit = match[2].toLowerCase();
  var multiplier = 1;
  if (unit.indexOf("k") === 0) multiplier = 1024;
  else if (unit.indexOf("m") === 0) multiplier = 1024 * 1024;
  else if (unit.indexOf("g") === 0) multiplier = 1024 * 1024 * 1024;
  else if (unit.indexOf("t") === 0) multiplier = 1024 * 1024 * 1024 * 1024;
  return num * multiplier;
}

function formatBytes(val) {
  if (val === 0) return "0 B";
  var k = 1024;
  var sizes = ["B", "KB", "MB", "GB", "TB"];
  var i = Math.floor(Math.log(val) / Math.log(k));
  if (i < 0) i = 0;
  return parseFloat((val / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function replaceNonDecimalDots(str) {
  return String(str).replace(/\./g, function (_match, offset, full) {
    var prev = offset > 0 ? full.charAt(offset - 1) : "";
    var next = offset + 1 < full.length ? full.charAt(offset + 1) : "";
    return /[0-9]/.test(prev) && /[0-9]/.test(next) ? "." : " ";
  });
}

// Core Logic
// -----------------------------------------------------------------------------

function fetchPageUrl(name, year, isSeries) {
  return fetchLatestDomain().then(function (latest) {
    var domain = latest.replace(/\/+$/, "");
    var searchUrl = domain + "/?s=" + encodeURIComponent(name + " " + year);
    console.log("[4KHDHub] Search Request URL: " + searchUrl);

    return fetchText(searchUrl).then(function (html) {
      if (!html) {
        console.log("[4KHDHub] Search failed: No HTML response");
        return null;
      }

      var $ = cheerio.load(html);
      var targetType = isSeries ? "Series" : "Movies";
      console.log("[4KHDHub] Parsing search results for type: " + targetType);

      var matchingCards = $(".movie-card")
        .filter(function (_i, el) {
          return $(el).find('.movie-card-format:contains("' + targetType + '")').length > 0;
        })
        .filter(function (_i, el) {
          var metaText = $(el).find(".movie-card-meta").text();
          var movieCardYear = parseInt(metaText.trim(), 10);
          var yearMatch = !isNaN(movieCardYear) && Math.abs(movieCardYear - year) <= 1;
          if (!yearMatch) {
            console.log("[4KHDHub] Skip: Year mismatch (" + movieCardYear + " vs " + year + ") - " + $(el).find(".movie-card-title").text().trim());
          }
          return yearMatch;
        })
        .filter(function (_i, el) {
          var movieCardTitle = $(el).find(".movie-card-title").text().replace(/\[.*?]/g, "").trim();
          var distance = levenshteinDistance(movieCardTitle.toLowerCase(), name.toLowerCase());
          var match = distance < 5;
          console.log('[4KHDHub] Checking: "' + movieCardTitle + '" (Dist: ' + distance + ') vs "' + name + '"');
          return match;
        })
        .map(function (_i, el) {
          var href = $(el).attr("href");
          if (href && href.indexOf("http") !== 0) {
            href = domain + (href.indexOf("/") === 0 ? "" : "/") + href;
          }
          return href;
        })
        .get();

      if (matchingCards.length === 0) {
        console.log("[4KHDHub] No matching cards found after filtering");
      } else {
        console.log("[4KHDHub] Found " + matchingCards.length + " matching cards");
      }
      return matchingCards.length > 0 ? matchingCards[0] : null;
    });
  });
}

function resolveRedirectUrl(redirectUrl) {
  if (redirectUrl.indexOf("hubcloud.") !== -1 || redirectUrl.indexOf("hubdrive.") !== -1) {
    return Promise.resolve(redirectUrl);
  }
  return fetchText(redirectUrl).then(function (redirectHtml) {
    if (!redirectHtml) return redirectUrl;
    try {
      var redirectDataMatch = redirectHtml.match(/'o','(.*?)'/);
      if (!redirectDataMatch) return redirectUrl;
      var step1 = atob(redirectDataMatch[1]);
      var step2 = atob(step1);
      var step3 = rot13Cipher(step2);
      var step4 = atob(step3);
      var redirectData = JSON.parse(step4);
      if (redirectData && redirectData.o) {
        return atob(redirectData.o);
      }
    } catch (e) {
      console.log("[4KHDHub] Error resolving redirect: " + (e && e.message ? e.message : String(e)));
    }
    return redirectUrl;
  });
}

function extractSourceResults($, el) {
  var localHtml = $(el).html() || "";
  var sizeMatch = localHtml.match(/([\d.]+ ?[GM]B)/);
  var heightMatch = localHtml.match(/\d{3,}p/);
  var title = $(el).find(".file-title, .episode-file-title").text().trim();
  var seasonTitle = $(el).closest(".episode-item").find(".episode-title").text().trim();
  var itemText = (seasonTitle + " " + $(el).text()).replace(/\s+/g, " ").trim();

  var height = heightMatch ? parseInt(heightMatch[0], 10) : 0;
  if (
    height === 0 &&
    (title.indexOf("4K") !== -1 || title.indexOf("4k") !== -1 || localHtml.indexOf("4K") !== -1 || localHtml.indexOf("4k") !== -1)
  ) {
    height = 2160;
  }

  var meta = {
    bytes: sizeMatch ? parseBytes(sizeMatch[1]) : 0,
    height: height,
    title: title,
    itemText: itemText
  };

  var hubCloudLink = $(el).find("a").filter(function (_i, a) {
    var text = $(a).text();
    var href = $(a).attr("href") || "";
    return text.indexOf("HubCloud") !== -1 || href.indexOf("hubcloud.") !== -1 || href.indexOf("hubcloud/") !== -1;
  }).attr("href");

  if (hubCloudLink) {
    return resolveRedirectUrl(hubCloudLink).then(function (resolved) {
      return { url: resolved, meta: meta };
    });
  }

  var hubDriveLink = $(el).find("a").filter(function (_i, a) {
    var text = $(a).text();
    var href = $(a).attr("href") || "";
    return text.indexOf("HubDrive") !== -1 || href.indexOf("hubdrive.") !== -1 || href.indexOf("hubdrive/") !== -1;
  }).attr("href");

  if (hubDriveLink) {
    return resolveRedirectUrl(hubDriveLink).then(function (resolvedDrive) {
      if (!resolvedDrive) return null;
      return fetchText(resolvedDrive).then(function (hubDriveHtml) {
        if (!hubDriveHtml) return null;
        var $2 = cheerio.load(hubDriveHtml);
        var innerCloudLink = $2('a:contains("HubCloud")').attr("href") || $2("a").filter(function (_i, a) {
          var text = $2(a).text();
          var href = $2(a).attr("href") || "";
          return text.indexOf("HubCloud") !== -1 || href.indexOf("hubcloud.") !== -1 || href.indexOf("hubcloud/") !== -1;
        }).attr("href");
        if (innerCloudLink) {
          return { url: innerCloudLink, meta: meta };
        }
        return null;
      });
    });
  }

  return Promise.resolve(null);
}

function extractHubCloud(hubCloudUrl, baseMeta) {
  if (!hubCloudUrl) return Promise.resolve([]);

  return fetchText(hubCloudUrl, { headers: { Referer: hubCloudUrl } }).then(function (redirectHtml) {
    if (!redirectHtml) return [];
    var redirectUrlMatch = redirectHtml.match(/var url ?= ?'(.*?)'/);
    if (!redirectUrlMatch) return [];

    var finalLinksUrl = redirectUrlMatch[1];
    return fetchText(finalLinksUrl, { headers: { Referer: hubCloudUrl } }).then(function (linksHtml) {
      if (!linksHtml) return [];
      var $ = cheerio.load(linksHtml);
      var results = [];
      var sizeText = $("#size").text();
      var titleText = $("title").text().trim();

      var currentMeta = Object.assign({}, baseMeta, {
        bytes: parseBytes(sizeText) || baseMeta.bytes,
        title: titleText || baseMeta.title
      });

      $("a").each(function (_i, el) {
        var text = $(el).text().trim();
        var href = $(el).attr("href");
        if (!href) return;

        if (text.indexOf("10Gbps") !== -1 || text.indexOf("PixelServer") !== -1 || href.indexOf("hubcloud.cx") !== -1) {
          var streamUrl = href;
          if (text.indexOf("PixelServer") !== -1 && href.indexOf("/u/") !== -1) {
            streamUrl = href.replace("/u/", "/api/file/");
          }
          results.push({
            source: "HubCloud 10Gbps",
            url: streamUrl,
            meta: currentMeta
          });
        } else if (text.indexOf("Download File") !== -1 || href.indexOf("r2.dev") !== -1) {
          results.push({
            source: "Direct R2",
            url: href,
            meta: currentMeta
          });
        } else if (text.indexOf("ZipDisk") !== -1 || href.indexOf("workers.dev") !== -1) {
          results.push({
            source: "ZipDisk Server",
            url: href,
            meta: currentMeta
          });
        } else if (text.indexOf("FSL") !== -1) {
          results.push({
            source: "FSL",
            url: href,
            meta: currentMeta
          });
        }
      });

      return results;
    });
  });
}

function format4kHdHubStream(link, sourceResult, isSeries, season, episode) {
  var height = sourceResult.meta.height ? sourceResult.meta.height + "p" : "1080p";
  var sizeStr = link.meta.bytes ? formatBytes(link.meta.bytes) : "";
  var server = String(link.source || "HubCloud").trim();
  if (/^Direct R2$/i.test(server)) server = "Direct";
  else if (/^HubCloud 10Gbps$/i.test(server)) server = "10Gbps";
  else if (/^ZipDisk Server$/i.test(server)) server = "ZipDisk";

  var combined = ((sourceResult.meta.itemText || "") + " " + (sourceResult.meta.title || "") + " " + (link.meta.title || "")).replace(/_/g, " ");
  var rawText = replaceNonDecimalDots(combined);

  var langs = [];
  var langMap = [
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
    ["Spanish", /\b(spa|spanish)\b/i],
    ["French", /\b(fre|fra|french)\b/i]
  ];
  for (var i = 0; i < langMap.length; i++) {
    if (langMap[i][1].test(rawText)) {
      langs.push(langMap[i][0]);
    }
  }
  if (langs.length === 0 && /\bdual[\s-]?audio\b/i.test(rawText)) {
    langs.push("English", "Hindi");
  }

  var rip = "";
  if (/\bblu[\s-]?ray\b|\bbdrip\b|\bbrrip\b/i.test(rawText)) rip = "Blu-ray";
  else if (/\bweb[\s-]?dl\b/i.test(rawText)) rip = "WEB-DL";
  else if (/\bweb[\s-]?rip\b/i.test(rawText)) rip = "WEBRip";
  else if (/\bhd[\s-]?rip\b/i.test(rawText)) rip = "HDRip";
  var remux = /\bremux\b/i.test(rawText) ? "REMUX" : "";
  var bitrateMatch = rawText.match(/\b(\d+(?:\.\d+)?\s*Mbps)\b/i);
  var bitrate = bitrateMatch ? bitrateMatch[1] : "";

  var bitDepth = /\b10[\s-]?bit\b/i.test(rawText) ? "10Bit" : "";
  var hdr = [];
  if (/\b(dv|dolby\s*vision|dovi)\b/i.test(rawText)) hdr.push("DV");
  if (/\bhdr10\+/i.test(rawText)) hdr.push("HDR10+");
  else if (/\bhdr10\b/i.test(rawText)) hdr.push("HDR10");
  else if (/\bhdr\b/i.test(rawText)) hdr.push("HDR");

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
  else if (aParts.length === 0 && /\baac\b/i.test(rawText)) aParts.push("AAC");
  var aCodec = aParts.join(" + ");
  if (hasAtmos) aCodec = aCodec ? aCodec + " Atmos" : "Atmos";

  var epTag = isSeries && season && episode ? "S" + pad2(season) + "E" + pad2(episode) : "";
  var line1 = [height.toUpperCase()].concat(langs, [epTag]).filter(Boolean).join(" • ");
  var line2 = [rip, remux, server, bitrate].filter(Boolean).join(" • ");
  var line3 = [bitDepth].concat(hdr, [vCodec, aCodec]).filter(Boolean).join(" • ");

  var language = langs.length > 0 ? langs.join(", ") : (/\bdual[\s-]?audio\b/i.test(rawText) ? "Dual Audio" : "");

  return {
    name: ["4kHdHub", height, sizeStr || server].filter(Boolean).join(" • "),
    title: [line1, line2, line3].filter(Boolean).join("\n"),
    url: link.url,
    quality: height,
    size: sizeStr || undefined,
    language: language || undefined,
    provider: "4khdhub",
    behaviorHints: {
      bingeGroup: "4khdhub-" + link.source
    }
  };
}

function getStreams(tmdbId, type, season, episode) {
  return getTmdbDetails(tmdbId, type).then(function (tmdbDetails) {
    if (!tmdbDetails) return [];

    var title = tmdbDetails.title;
    var year = tmdbDetails.year;
    console.log("[4KHDHub] Search: " + title + " (" + year + ")");

    var isSeries = type === "series" || type === "tv";
    return fetchPageUrl(title, year, isSeries).then(function (pageUrl) {
      if (!pageUrl) {
        console.log("[4KHDHub] Page not found");
        return [];
      }
      console.log("[4KHDHub] Found page: " + pageUrl);

      return fetchText(pageUrl).then(function (html) {
        if (!html) return [];
        var $ = cheerio.load(html);
        var itemsToProcess = [];

        if (isSeries && season && episode) {
          var seasonStr = "S" + pad2(season);
          var episodeStr = "Episode-" + pad2(episode);
          $(".episode-item").each(function (_i, el) {
            if ($(".episode-title", el).text().indexOf(seasonStr) !== -1) {
              var downloadItems = $(".episode-download-item", el).filter(function (_j, item) {
                return $(item).text().indexOf(episodeStr) !== -1;
              });
              downloadItems.each(function (_k, item) {
                itemsToProcess.push(item);
              });
            }
          });
        } else {
          $(".download-item").each(function (_i, el) {
            itemsToProcess.push(el);
          });
        }

        console.log("[4KHDHub] Processing " + itemsToProcess.length + " items");

        var streamPromises = itemsToProcess.map(function (item) {
          return extractSourceResults($, item)
            .then(function (sourceResult) {
              if (sourceResult && sourceResult.url) {
                console.log("[4KHDHub] Extracting from HubCloud: " + sourceResult.url);
                return extractHubCloud(sourceResult.url, sourceResult.meta).then(function (extractedLinks) {
                  return extractedLinks.map(function (link) {
                    return format4kHdHubStream(link, sourceResult, isSeries, season, episode);
                  });
                });
              }
              return [];
            })
            .catch(function (err) {
              console.log("[4KHDHub] Item processing error: " + (err && err.message ? err.message : String(err)));
              return [];
            });
        });

        return Promise.all(streamPromises).then(function (results) {
          return results.reduce(function (acc, val) {
            return acc.concat(val);
          }, []);
        });
      });
    });
  });
}

// Export for React Native / Sandbox compatibility
if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: getStreams };
}
try { if (typeof globalThis !== "undefined") globalThis.getStreams = getStreams; } catch (e) {}
try { if (typeof global !== "undefined") global.getStreams = getStreams; } catch (e) {}
