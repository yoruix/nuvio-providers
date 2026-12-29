// StreamFlix Provider for Nuvio
// Updated to use StreamFlix 2.0 config (s1/s2/s3.streamflixserver.site)

const TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
const STREAMFLIX_API_BASE = "https://api.streamflix.app";
const CONFIG_URL = `${STREAMFLIX_API_BASE}/config/config-streamflix2.json`;
const DATA_URL = `${STREAMFLIX_API_BASE}/data.json`;
const DEFAULT_SERVERS = [
  "https://s1.streamflixserver.site/",
  "https://s2.streamflixserver.site/",
  "https://s3.streamflixserver.site/"
];

// Global cache
const cache = {
  config: null,
  configTimestamp: 0,
  data: null,
  dataTimestamp: 0
};
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

const STREAM_HEADERS = {
  "Referer": "https://api.streamflix.app",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
};

function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  return fetch(url, {
    ...options,
    signal: controller ? controller.signal : undefined
  }).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function makeRequest(url, options = {}, timeoutMs = 5000) {
  const defaultHeaders = {
    "User-Agent": STREAM_HEADERS["User-Agent"],
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.5"
  };

  return fetchWithTimeout(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  }, timeoutMs).then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response;
  });
}

function getConfig() {
  const now = Date.now();
  if (cache.config && now - cache.configTimestamp < CACHE_TTL) {
    return Promise.resolve(cache.config);
  }

  console.log("[StreamFlix] Fetching config-streamflix2.json...");
  return makeRequest(CONFIG_URL, {}, 5000)
    .then(response => response.json())
    .then(json => {
      cache.config = json;
      cache.configTimestamp = now;
      return json;
    })
    .catch(error => {
      console.error("[StreamFlix] Config fetch failed, using defaults:", error.message);
      return { movies: DEFAULT_SERVERS, tv: DEFAULT_SERVERS };
    });
}

function getData() {
  const now = Date.now();
  if (cache.data && now - cache.dataTimestamp < CACHE_TTL) {
    return Promise.resolve(cache.data);
  }

  console.log("[StreamFlix] Fetching data.json...");
  return makeRequest(DATA_URL, {}, 7000)
    .then(response => response.json())
    .then(json => {
      cache.data = json;
      cache.dataTimestamp = now;
      return json;
    });
}

function normalizeTitle(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function findMovieMatch(data, tmdbId, title, year) {
  const list = data && Array.isArray(data.data) ? data.data : [];
  if (list.length === 0) return null;

  // 1. Exact TMDB match (preferred)
  const tmdbStr = String(tmdbId);
  const byTmdb = list.find(item => item && !item.isTV && item.movielink && String(item.tmdb) === tmdbStr);
  if (byTmdb) return byTmdb;

  // 2. Fallback to normalized title + year match
  if (!title) return null;
  const normTarget = normalizeTitle(title);
  const candidates = list.filter(item => {
    if (!item || item.isTV || !item.movielink || !item.moviename) return false;
    const normItem = normalizeTitle(item.moviename);
    return normItem === normTarget || (normTarget.length > 3 && normItem.includes(normTarget));
  });

  if (candidates.length === 0) return null;
  const exactYear = year ? candidates.find(c => String(c.movieyear) === String(year)) : null;
  if (exactYear) return exactYear;

  const exactTitle = candidates.find(c => normalizeTitle(c.moviename) === normTarget);
  return exactTitle || candidates[0];
}

function joinUrl(base, path) {
  const b = String(base || "").replace(/\/+$/, "");
  const p = String(path || "").replace(/^\/+/, "");
  return `${b}/${p}`;
}

function getStreams(tmdbId, mediaType = "movie", seasonNum = null, episodeNum = null) {
  // StreamFlix TV episodes previously relied on Firebase RTDB (chilflix-410be-default-rtdb),
  // which now returns HTTP 423 (database deactivated). Return immediately instead of hanging.
  if (mediaType === "tv" || mediaType === "series") {
    console.log("[StreamFlix] TV Firebase RTDB is deactivated (HTTP 423); returning []");
    return Promise.resolve([]);
  }

  console.log(`[StreamFlix] Fetching movie streams for TMDB ID: ${tmdbId}`);

  const tmdbUrl = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_API_KEY}`;

  return Promise.all([
    getData(),
    getConfig(),
    makeRequest(tmdbUrl, {}, 4500).then(r => r.json()).catch(() => ({}))
  ])
    .then(([data, config, tmdbData]) => {
      const title = tmdbData.title || tmdbData.original_title || "";
      const year = tmdbData.release_date ? tmdbData.release_date.slice(0, 4) : "";

      const match = findMovieMatch(data, tmdbId, title, year);
      if (!match || !match.movielink) {
        console.log(`[StreamFlix] No movie match for TMDB ${tmdbId} (${title})`);
        return [];
      }

      const rawServers = []
        .concat(Array.isArray(config.movies) ? config.movies : [])
        .concat(Array.isArray(config.premium) ? config.premium : [])
        .filter(s => typeof s === "string" && s.startsWith("http") && !s.includes("wasabisys.com") && !s.includes("bb.streamflixserver.site"));

      const uniqueServers = [...new Set((rawServers.length > 0 ? rawServers : DEFAULT_SERVERS).map(s => s.replace(/\/+$/, "")))];
      const language = match.movietype ? String(match.movietype).trim() : "";

      const streams = uniqueServers.map((baseUrl, idx) => {
        const serverNum = idx + 1;
        const streamUrl = joinUrl(baseUrl, match.movielink);
        const line1Parts = ["HD", language].filter(Boolean);
        const line2Parts = [`Server ${serverNum}`, match.movieduration].filter(Boolean);
        return {
          name: `StreamFlix • Server ${serverNum} • HD`,
          title: [line1Parts.join(" • "), line2Parts.join(" • ")].filter(Boolean).join("\n"),
          url: streamUrl,
          quality: "1080p",
          language: language || undefined,
          provider: "streamflix",
          type: "direct",
          headers: STREAM_HEADERS
        };
      });

      console.log(`[StreamFlix] Generated ${streams.length} streams for "${match.moviename}"`);
      return streams;
    })
    .catch(error => {
      console.error(`[StreamFlix] Error: ${error.message}`);
      return [];
    });
}

// Export for React Native
if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams };
} else {
  global.getStreams = getStreams;
}
