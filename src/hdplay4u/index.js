import { formatEclipsiaStream } from '../utils/streamFormatter.js';

const BASE_URL = 'https://hdplay4u.net';
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Referer': `${BASE_URL}/`,
    'Origin': BASE_URL
};

function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    return fetch(url, {
        ...options,
        signal: controller ? controller.signal : undefined
    }).finally(() => {
        if (timer) clearTimeout(timer);
    });
}

async function getTmdbInfo(tmdbId, mediaType) {
    const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
    const res = await fetchWithTimeout(
        `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`,
        { headers: { Accept: 'application/json' } },
        6000
    );
    if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
    const data = await res.json();
    return {
        title: mediaType === 'tv' ? (data.name || data.original_name) : (data.title || data.original_title),
        year: ((mediaType === 'tv' ? data.first_air_date : data.release_date) || '').slice(0, 4),
        imdbId: data.external_ids?.imdb_id || null
    };
}

async function findKeyViaSearch(info, tmdbId, mediaType) {
    if (!info.title) return null;
    try {
        const typeParam = mediaType === 'tv' ? 'series' : 'movie';
        const res = await fetchWithTimeout(
            `${BASE_URL}/api/search.php?q=${encodeURIComponent(info.title)}&type=${typeParam}`,
            { headers: { ...HEADERS, Accept: 'application/json' } },
            6000
        );
        if (!res.ok) return null;
        const data = await res.json();
        const items = data.items || [];
        const match = items.find(it => String(it.tmdb_id) === String(tmdbId))
            || (info.imdbId ? items.find(it => (it.imdb_id || it.imdb) === info.imdbId) : null)
            || items.find(it => (it.title || '').toLowerCase() === info.title.toLowerCase());
        return match ? (match.key || match.imdb || match.imdb_id) : null;
    } catch (e) {
        return null;
    }
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function polyfillAtob(str) {
    const clean = String(str).replace(/[\r\n\s=]/g, '');
    let out = '';
    for (let i = 0; i < clean.length; i += 4) {
        const c1 = B64_CHARS.indexOf(clean[i]);
        const c2 = B64_CHARS.indexOf(clean[i + 1]);
        const c3 = i + 2 < clean.length ? B64_CHARS.indexOf(clean[i + 2]) : -1;
        const c4 = i + 3 < clean.length ? B64_CHARS.indexOf(clean[i + 3]) : -1;
        if (c1 < 0 || c2 < 0) break;
        out += String.fromCharCode((c1 << 2) | (c2 >> 4));
        if (c3 >= 0) out += String.fromCharCode(((c2 & 15) << 4) | (c3 >> 2));
        if (c4 >= 0) out += String.fromCharCode(((c3 & 3) << 6) | c4);
    }
    return out;
}

function polyfillBtoa(str) {
    const s = String(str);
    let out = '';
    for (let i = 0; i < s.length; i += 3) {
        const b1 = s.charCodeAt(i) & 0xff;
        const has2 = i + 1 < s.length;
        const has3 = i + 2 < s.length;
        const b2 = has2 ? s.charCodeAt(i + 1) & 0xff : 0;
        const b3 = has3 ? s.charCodeAt(i + 2) & 0xff : 0;
        out += B64_CHARS[b1 >> 2];
        out += B64_CHARS[((b1 & 3) << 4) | (b2 >> 4)];
        out += has2 ? B64_CHARS[((b2 & 15) << 2) | (b3 >> 6)] : '=';
        out += has3 ? B64_CHARS[b3 & 63] : '=';
    }
    return out;
}

class PolyfillTextEncoder {
    encode(str) {
        const s = unescape(encodeURIComponent(String(str)));
        const arr = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
        return arr;
    }
}

class PolyfillTextDecoder {
    decode(bytes) {
        let s = '';
        for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
        try {
            return decodeURIComponent(escape(s));
        } catch (e) {
            return s;
        }
    }
}

async function decodePlayData(html, pageUrl) {
    const scripts = [];
    const re = /<script[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        if (m[1] && m[1].trim()) scripts.push(m[1]);
    }

    const sPlay = scripts.find(s => s.includes('__PA_PLAY__'));
    const sUnsealFull = scripts.find(s => s.includes('_0x'));
    if (!sPlay || !sUnsealFull) return null;

    const unsealIdx = sUnsealFull.indexOf('function _0x');
    if (unsealIdx < 0) return null;
    const sUnseal = sUnsealFull.slice(unsealIdx);

    const _atob = typeof atob === 'function' ? atob : polyfillAtob;
    const _btoa = typeof btoa === 'function' ? btoa : polyfillBtoa;
    const _TextEncoder = typeof TextEncoder !== 'undefined' ? TextEncoder : PolyfillTextEncoder;
    const _TextDecoder = typeof TextDecoder !== 'undefined' ? TextDecoder : PolyfillTextDecoder;

    const mockWin = {
        __PA_REQUIRE_REFERRER__: false,
        __PA_DEV_OK__: false,
        __PA_SEAL_KEY__: 'pa4u-stream-seal-v1',
        __PA_PLAY__: null,
        document: { readyState: 'complete', addEventListener: () => {} },
        location: {
            href: pageUrl,
            origin: BASE_URL,
            protocol: 'https:',
            hostname: 'hdplay4u.net'
        },
        navigator: { userAgent: HEADERS['User-Agent'] },
        atob: _atob,
        btoa: _btoa,
        TextEncoder: _TextEncoder,
        TextDecoder: _TextDecoder,
        setTimeout: (fn, ms) => setTimeout(fn, Math.min(ms || 0, 5)),
        clearTimeout: typeof clearTimeout === 'function' ? clearTimeout : () => {},
        setInterval: () => 0,
        clearInterval: () => {}
    };
    mockWin.window = mockWin;
    mockWin.self = mockWin;

    new Function('window', sPlay)(mockWin);
    new Function('window', 'self', 'document', 'location', 'navigator', 'setTimeout', 'atob', 'btoa', 'TextEncoder', 'TextDecoder', sUnseal)(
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
        if (p && ((Array.isArray(p.streams) && p.streams.some(s => s && s.m3u8_url && s.m3u8_url.startsWith('http'))) || (p.item && p.item.video_url && p.item.video_url.startsWith('http')))) break;
        await new Promise(resolve => setTimeout(resolve, 5));
    }
    return mockWin.__PA_PLAY__;
}

async function getStreams(tmdbId, mediaType = 'movie', season = null, episode = null) {
    try {
        const info = await getTmdbInfo(tmdbId, mediaType);
        let key = info.imdbId;
        if (!key) {
            key = await findKeyViaSearch(info, tmdbId, mediaType);
        }
        if (!key) return [];

        const buildWatchUrl = (k) => mediaType === 'tv' && season != null && episode != null
            ? `${BASE_URL}/watch/${encodeURIComponent(k)}?s=${season}&e=${episode}`
            : `${BASE_URL}/watch/${encodeURIComponent(k)}`;

        let pageUrl = buildWatchUrl(key);
        let res = await fetchWithTimeout(pageUrl, { headers: HEADERS }, 8000);
        if (!res.ok) {
            const altKey = await findKeyViaSearch(info, tmdbId, mediaType);
            if (!altKey || altKey === key) return [];
            pageUrl = buildWatchUrl(altKey);
            res = await fetchWithTimeout(pageUrl, { headers: HEADERS }, 8000);
            if (!res.ok) return [];
        }

        const html = await res.text();
        const play = await decodePlayData(html, pageUrl);
        if (!play) return [];

        const out = [];
        const seen = new Set();
        const epTag = mediaType === 'tv' && season != null && episode != null
            ? `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
            : '';

        const appendM3u8Hint = (rawUrl) => {
            if (!rawUrl || /\.m3u8(\?|$)/i.test(rawUrl)) return rawUrl;
            return rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'ext=.m3u8';
        };

        const list = Array.isArray(play.streams) ? play.streams : [];
        for (const s of list) {
            const url = s && s.m3u8_url;
            if (!url || seen.has(url)) continue;
            seen.add(url);

            const langMap = { en: 'English', eng: 'English', hi: 'Hindi', hin: 'Hindi', ta: 'Tamil', tam: 'Tamil', te: 'Telugu', tel: 'Telugu', ml: 'Malayalam', mal: 'Malayalam', kn: 'Kannada', kan: 'Kannada', ja: 'Japanese', jpn: 'Japanese', ko: 'Korean', kor: 'Korean', pa: 'Punjabi', bn: 'Bengali', mr: 'Marathi' };
            const langs = Array.isArray(s.languages) && s.languages.length
                ? s.languages.map(l => {
                    const raw = (l.name || l.code || '').trim();
                    return langMap[raw.toLowerCase()] || raw;
                }).filter(Boolean)
                : [];
            const quals = Array.isArray(s.qualities) && s.qualities.length
                ? s.qualities[s.qualities.length - 1].label || '1080p'
                : '1080p';
            const label = s.label || s.print_name || 'HLS';
            const formatted = formatEclipsiaStream({
                provider: 'HDPlay4u',
                quality: quals,
                server: label,
                rawText: `${label} ${quals}`,
                languages: langs,
                epTag,
                headerMode: 'server'
            });

            out.push({
                name: formatted.name,
                title: formatted.title,
                url: appendM3u8Hint(url),
                quality: quals,
                language: formatted.language || undefined,
                type: 'm3u8',
                headers: HEADERS,
                provider: 'hdplay4u'
            });
        }

        if (out.length === 0 && play.item && play.item.video_url) {
            const formatted = formatEclipsiaStream({
                provider: 'HDPlay4u',
                quality: '1080p',
                server: 'HLS',
                epTag,
                headerMode: 'server'
            });
            out.push({
                name: formatted.name,
                title: formatted.title,
                url: appendM3u8Hint(play.item.video_url),
                quality: 'Auto',
                language: formatted.language || undefined,
                type: 'm3u8',
                headers: HEADERS,
                provider: 'hdplay4u'
            });
        }

        return out;
    } catch (e) {
        console.error('[HDPlay4u] Error:', e.message);
        return [];
    }
}

module.exports = { getStreams };
