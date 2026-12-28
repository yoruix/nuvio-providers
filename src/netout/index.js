const RAW_BASE = 'https://raw.githubusercontent.com/Watchout2025/api/refs/heads/main';
const EVDOMAIN_FILE = `${RAW_BASE}/evdomain.txt`;
const DEFAULT_EV_DOMAIN = 'https://2zo6sb3myz7fapc.streamnexrano.biz';
const SERVERS = [
    { key: 'hls', label: 'Primary' },
    { key: 'orion', label: 'Orion' },
    { key: 'bigbang', label: 'BigBang' },
    { key: 'kisskh', label: 'KissKH' }
];
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';

const STREAM_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Referer': 'https://vidout.pages.dev/',
    'Origin': 'https://vidout.pages.dev'
};

let cachedEvDomain = null;
let cachedEvAt = 0;

function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    return fetch(url, {
        ...options,
        signal: controller ? controller.signal : undefined
    }).finally(() => {
        if (timer) clearTimeout(timer);
    });
}

async function getEvDomain() {
    if (cachedEvDomain && Date.now() - cachedEvAt < 1800000) return cachedEvDomain;
    try {
        const res = await fetchWithTimeout(EVDOMAIN_FILE, { headers: { 'User-Agent': 'Mozilla/5.0' } }, 4000);
        if (res.ok) {
            const text = (await res.text()).trim();
            if (text.startsWith('https://')) {
                cachedEvDomain = new URL(text).origin;
                cachedEvAt = Date.now();
                return cachedEvDomain;
            }
        }
    } catch (e) {}
    return DEFAULT_EV_DOMAIN;
}

function applyEvDomain(url, evDomain) {
    if (!url || !url.includes('/hls3/')) return url;
    try {
        const u = new URL(url);
        return evDomain + u.pathname + u.search;
    } catch (e) {
        return url;
    }
}

async function getTmdbTitle(tmdbId, mediaType) {
    try {
        const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
        const res = await fetchWithTimeout(
            `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}`,
            { headers: { Accept: 'application/json' } },
            5000
        );
        if (!res.ok) return mediaType === 'tv' ? 'TV Show' : 'Movie';
        const data = await res.json();
        return (mediaType === 'tv' ? (data.name || data.original_name) : (data.title || data.original_title)) || 'Stream';
    } catch (e) {
        return 'Stream';
    }
}

async function fetchServerStream(srv, tmdbId, mediaType, season, episode, evDomain, title) {
    try {
        let rawUrl = null;
        if (mediaType === 'movie') {
            const res = await fetchWithTimeout(`${RAW_BASE}/${srv.key}/movie/${tmdbId}`, { headers: { 'User-Agent': 'Mozilla/5.0' } }, 5000);
            if (!res.ok) return null;
            rawUrl = (await res.text()).trim();
        } else {
            if (season == null || episode == null) return null;
            const res = await fetchWithTimeout(`${RAW_BASE}/${srv.key}/tv/${tmdbId}/S${season}.json`, { headers: { 'User-Agent': 'Mozilla/5.0' } }, 5000);
            if (!res.ok) return null;
            const data = await res.json();
            rawUrl = data && (data[String(episode)] || data[episode]);
            if (rawUrl) rawUrl = String(rawUrl).trim();
        }

        if (!rawUrl || !rawUrl.startsWith('http') || rawUrl.toLowerCase().endsWith('.txt') && !rawUrl.includes('master.txt')) {
            if (!rawUrl || !rawUrl.startsWith('http')) return null;
        }

        const finalUrl = applyEvDomain(rawUrl, evDomain);
        const epTag = mediaType === 'tv' && season != null && episode != null
            ? ` S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
            : '';

        return {
            name: `NetOut - ${srv.label}`,
            title: `${title}${epTag}`,
            url: finalUrl,
            quality: 'Auto',
            headers: STREAM_HEADERS,
            provider: 'netout'
        };
    } catch (e) {
        return null;
    }
}

async function getStreams(tmdbId, mediaType = 'movie', season = null, episode = null) {
    try {
        const [evDomain, title] = await Promise.all([
            getEvDomain(),
            getTmdbTitle(tmdbId, mediaType)
        ]);

        const results = await Promise.all(
            SERVERS.map(srv => fetchServerStream(srv, tmdbId, mediaType, season, episode, evDomain, title))
        );

        const seen = new Set();
        return results.filter(s => {
            if (!s || !s.url || seen.has(s.url)) return false;
            seen.add(s.url);
            return true;
        });
    } catch (e) {
        console.error('[NetOut] Error:', e.message);
        return [];
    }
}

module.exports = { getStreams };
