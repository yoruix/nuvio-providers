import cheerio from 'cheerio-without-node-native';

const DOMAINS_URL = 'https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json';
const FALLBACK_DOMAIN = 'https://vegamoviez.im';
const VEGAPLAY_BASE = 'https://vegaplay.im';
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
};

let cachedDomain = null;
let cachedAt = 0;

function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    return fetch(url, {
        ...options,
        signal: controller ? controller.signal : undefined
    }).finally(() => {
        if (timer) clearTimeout(timer);
    });
}

async function getDomain() {
    if (cachedDomain && Date.now() - cachedAt < 3600000) return cachedDomain;
    try {
        const res = await fetchWithTimeout(DOMAINS_URL, { headers: { 'User-Agent': 'Mozilla/5.0' } }, 3500);
        if (res.ok) {
            const data = await res.json();
            if (data.vegamovies) {
                cachedDomain = data.vegamovies.replace(/\/$/, '');
                cachedAt = Date.now();
                return cachedDomain;
            }
        }
    } catch (e) {}
    return FALLBACK_DOMAIN;
}

async function getTmdbInfo(tmdbId, mediaType) {
    const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
    const res = await fetchWithTimeout(
        `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`,
        { headers: { Accept: 'application/json' } },
        4500
    );
    const data = await res.json();
    return {
        title: mediaType === 'tv' ? (data.name || data.original_name) : (data.title || data.original_title),
        year: (mediaType === 'tv' ? data.first_air_date : data.release_date || '').slice(0, 4),
        imdbId: data.external_ids?.imdb_id || null
    };
}

function detectQuality(text, fallback = '1080p') {
    if (!text) return fallback;
    if (/2160p|4k/i.test(text)) return '2160p';
    const m = text.match(/\b(1080|720|480|360)p?\b/i);
    return m ? `${m[1]}p` : fallback;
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

    const mockWin = {
        __PA_REQUIRE_REFERRER__: false,
        __PA_DEV_OK__: false,
        __PA_SEAL_KEY__: 'pa4u-stream-seal-v1',
        __PA_PLAY__: null,
        document: { readyState: 'complete', addEventListener: () => {} },
        location: { href: pageUrl, origin: VEGAPLAY_BASE, protocol: 'https:', hostname: 'vegaplay.im' },
        navigator: { userAgent: HEADERS['User-Agent'] },
        atob: typeof atob === 'function' ? atob : (str) => Buffer.from(str, 'base64').toString('binary'),
        btoa: typeof btoa === 'function' ? btoa : (str) => Buffer.from(str, 'binary').toString('base64'),
        TextEncoder: typeof TextEncoder !== 'undefined' ? TextEncoder : undefined,
        TextDecoder: typeof TextDecoder !== 'undefined' ? TextDecoder : undefined,
        setTimeout: (fn, ms) => setTimeout(fn, Math.min(ms || 0, 5)),
        clearTimeout: typeof clearTimeout === 'function' ? clearTimeout : () => {},
        setInterval: () => 0,
        clearInterval: () => {}
    };
    mockWin.window = mockWin;
    mockWin.self = mockWin;

    try {
        new Function('window', sPlay)(mockWin);
        new Function('window', 'self', 'document', 'location', 'navigator', 'setTimeout', sUnseal)(
            mockWin, mockWin, mockWin.document, mockWin.location, mockWin.navigator, mockWin.setTimeout
        );
        for (let i = 0; i < 10; i++) {
            const p = mockWin.__PA_PLAY__;
            if (p && ((Array.isArray(p.streams) && p.streams.some(s => s && s.m3u8_url && s.m3u8_url.startsWith('http'))) || (p.item && p.item.video_url && p.item.video_url.startsWith('http')))) break;
            await new Promise(resolve => setTimeout(resolve, 5));
        }
    } catch (e) {
        return null;
    }
    return mockWin.__PA_PLAY__;
}

async function extractVegaPlay(info, mediaType, season, episode, referer) {
    if (!info.imdbId) return [];
    try {
        const pageUrl = mediaType === 'tv' && season != null && episode != null
            ? `${VEGAPLAY_BASE}/watch/${encodeURIComponent(info.imdbId)}?s=${season}&e=${episode}`
            : `${VEGAPLAY_BASE}/watch/${encodeURIComponent(info.imdbId)}`;
        const res = await fetchWithTimeout(pageUrl, {
            headers: { ...HEADERS, Referer: referer || `${FALLBACK_DOMAIN}/` }
        }, 5000);
        if (!res.ok) return [];
        const html = await res.text();
        const play = await decodePlayData(html, pageUrl);
        if (!play) return [];

        const out = [];
        const list = Array.isArray(play.streams) ? play.streams : [];
        for (const s of list) {
            const url = s && s.m3u8_url;
            if (!url) continue;
            const langs = Array.isArray(s.languages) && s.languages.length
                ? s.languages.map(l => l.name || l.code).join(', ')
                : '';
            const quality = (Array.isArray(s.qualities) && s.qualities.length
                ? s.qualities[s.qualities.length - 1].label
                : null) || '1080p';
            const label = s.label || s.print_name || 'VegaPlay';
            out.push({
                server: `VegaPlay${langs ? ` [${langs}]` : ''}`,
                quality,
                url,
                size: '',
                label,
                headers: { 'User-Agent': HEADERS['User-Agent'], Referer: `${VEGAPLAY_BASE}/`, Origin: VEGAPLAY_BASE }
            });
        }
        if (out.length === 0 && play.item && play.item.video_url) {
            out.push({
                server: 'VegaPlay',
                quality: 'Auto',
                url: play.item.video_url,
                size: '',
                headers: { 'User-Agent': HEADERS['User-Agent'], Referer: `${VEGAPLAY_BASE}/`, Origin: VEGAPLAY_BASE }
            });
        }
        return out;
    } catch (e) {
        return [];
    }
}

async function extractFastdl(url, referer, qualityHint) {
    try {
        const res = await fetchWithTimeout(url, { headers: { ...HEADERS, Referer: referer } }, 4500);
        if (!res.ok) return [];
        const html = await res.text();
        const m = html.match(/var\s+reurl\s*=\s*["']([^"']+)["']/);
        if (!m || !m[1]) return [];
        let directUrl = m[1];
        const linkIdx = directUrl.indexOf('link=');
        if (linkIdx !== -1) {
            const inner = directUrl.slice(linkIdx + 5);
            if (inner.startsWith('http')) directUrl = inner;
        }
        return [{ server: 'G-Direct', quality: qualityHint || '1080p', url: directUrl, size: '' }];
    } catch (e) {
        return [];
    }
}

async function extractHubCloudOrVcloud(url, referer, qualityHint) {
    try {
        let currentUrl = url.replace('hubcloud.ink', 'hubcloud.dad');
        const res = await fetchWithTimeout(currentUrl, { headers: { ...HEADERS, Referer: referer } }, 4500);
        if (res.status === 403) return [];
        let html = await res.text();
        if (html.includes('Just a moment...')) return [];

        if (!currentUrl.includes('hubcloud.php')) {
            const $first = cheerio.load(html);
            let nextHref = $first('#download').attr('href');
            if (!nextHref) {
                const m = html.match(/var url = '([^']*)'/);
                if (m) nextHref = m[1];
            }
            if (nextHref) {
                if (!nextHref.startsWith('http')) {
                    const u = new URL(currentUrl);
                    nextHref = `${u.protocol}//${u.hostname}/${nextHref.replace(/^\//, '')}`;
                }
                const res2 = await fetchWithTimeout(nextHref, { headers: { ...HEADERS, Referer: currentUrl } }, 4500);
                if (res2.status === 403) return [];
                html = await res2.text();
            }
        }

        const $ = cheerio.load(html);
        const size = $('i#size').text().trim();
        const header = $('div.card-header').text().trim();
        const qMatch = header.match(/(\d{3,4})[pP]/);
        const quality = qMatch ? `${qMatch[1]}p` : (qualityHint || '1080p');

        const out = [];
        $('a.btn').each((i, el) => {
            const href = $(el).attr('href');
            const text = $(el).text().toLowerCase();
            if (!href || !href.startsWith('http')) return;
            if (text.includes('download file') || text.includes('fsl') || text.includes('s3') || text.includes('mega') || href.includes('r2.dev') || href.includes('workers.dev') || href.includes('r2.cloudflarestorage')) {
                let server = 'VCloud';
                if (href.includes('r2.dev') || href.includes('r2.cloudflarestorage')) server = 'Direct R2';
                else if (href.includes('workers.dev')) server = 'ZipDisk';
                else if (text.includes('fsl')) server = 'FSL';
                else if (text.includes('s3')) server = 'S3';
                out.push({ server, quality, url: href, size });
            }
        });
        return out;
    } catch (e) {
        return [];
    }
}

async function resolveNexdrive(url, referer, mediaType, episode, qualityHint) {
    try {
        const res = await fetchWithTimeout(url, { headers: { ...HEADERS, Referer: referer } }, 4500);
        if (!res.ok) return [];
        const html = await res.text();
        const $ = cheerio.load(html);

        let targets = [];
        if (mediaType === 'tv' && episode != null) {
            const epNum = Number(episode);
            const epRe = new RegExp(`(?:Episodes?|Ep)\\s*:?\\s*0?${epNum}(?!\\d)`, 'i');
            $('h3, h4, h5, strong, b').each((i, el) => {
                const txt = $(el).text().trim();
                if (epRe.test(txt)) {
                    let next = $(el).next();
                    while (next.length && !/^h[1-6]$/i.test(next.get(0).tagName)) {
                        next.find('a[href]').each((j, a) => {
                            const href = $(a).attr('href');
                            if (href && /fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(href)) {
                                targets.push(href);
                            }
                        });
                        next = next.next();
                    }
                }
            });
        }

        if (targets.length === 0) {
            targets = $('a[href]')
                .map((i, el) => $(el).attr('href'))
                .get()
                .filter(h => h && /fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(h));
        }

        const uniqueTargets = [...new Set(targets)].slice(0, 4);
        const extracted = await Promise.all(uniqueTargets.map(t => {
            if (/fastdl/i.test(t)) return extractFastdl(t, url, qualityHint);
            if (/gdflix|gdlink/i.test(t)) return Promise.resolve([{ server: 'GDFlix', quality: qualityHint || '1080p', url: t, size: '' }]);
            return extractHubCloudOrVcloud(t, url, qualityHint);
        }));
        return extracted.flat();
    } catch (e) {
        return [];
    }
}

async function getStreams(tmdbId, mediaType = 'movie', season = null, episode = null) {
    try {
        const [domain, info] = await Promise.all([getDomain(), getTmdbInfo(tmdbId, mediaType)]);
        if (!info.title) return [];

        const vegaPlayPromise = extractVegaPlay(info, mediaType, season, episode, `${domain}/`);

        const postPromise = (async () => {
            const query = info.imdbId || info.title;
            let searchRes = await fetchWithTimeout(
                `${domain}/ts-search.php?q=${encodeURIComponent(query)}&query_by=post_title,category&per_page=15`,
                { headers: { ...HEADERS, Referer: `${domain}/` } },
                5000
            );
            let searchData = searchRes.ok ? await searchRes.json() : { hits: [] };

            if ((!searchData.hits || searchData.hits.length === 0) && info.imdbId) {
                searchRes = await fetchWithTimeout(
                    `${domain}/ts-search.php?q=${encodeURIComponent(info.title)}&query_by=post_title,category&per_page=15`,
                    { headers: { ...HEADERS, Referer: `${domain}/` } },
                    5000
                );
                searchData = searchRes.ok ? await searchRes.json() : { hits: [] };
            }

            const docs = (searchData.hits || []).map(h => h.document).filter(Boolean);
            if (docs.length === 0) return [];

            let match = null;
            if (info.imdbId) {
                const imdbMatches = docs.filter(d => d.imdb_id === info.imdbId);
                if (mediaType === 'tv' && season != null && imdbMatches.length > 1) {
                    const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, 'i');
                    match = imdbMatches.find(d => sRe.test(d.post_title || '') || sRe.test(d.permalink || ''));
                }
                if (!match) match = imdbMatches[0];
            }
            if (!match) {
                const norm = info.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                match = docs.find(d => (d.post_title || '').toLowerCase().replace(/[^a-z0-9]/g, '').includes(norm)) || docs[0];
            }
            if (!match || !match.permalink) return [];

            const postUrl = match.permalink.startsWith('http') ? match.permalink : `${domain}${match.permalink}`;
            const postRes = await fetchWithTimeout(postUrl, { headers: { ...HEADERS, Referer: `${domain}/` } }, 5000);
            if (!postRes.ok) return [];
            const postHtml = await postRes.text();
            const $ = cheerio.load(postHtml);

            const linkItems = [];
            $('a[href]').each((i, el) => {
                const href = $(el).attr('href');
                if (!href || !/nexdrive|fastdl|vcloud|hubcloud|gdflix|gdlink/i.test(href)) return;
                const text = $(el).text().trim();
                if (/batch|zip/i.test(text)) return;
                const ctx = $(el).closest('p, div, h3, h4, h5').prev('h3, h4, h5, p').text() + ' ' + $(el).closest('p, div').text() + ' ' + text;
                const quality = detectQuality(ctx, '1080p');
                linkItems.push({ href, quality, ctx });
            });

            let filtered = linkItems;
            if (mediaType === 'tv' && season != null) {
                const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, 'i');
                const sFiltered = linkItems.filter(it => sRe.test(it.ctx));
                if (sFiltered.length > 0) filtered = sFiltered;
            }

            const seenHref = new Set();
            const uniqueItems = filtered.filter(it => {
                if (seenHref.has(it.href)) return false;
                seenHref.add(it.href);
                return true;
            }).slice(0, 6);

            const results = await Promise.all(uniqueItems.map(it => {
                if (/nexdrive/i.test(it.href)) return resolveNexdrive(it.href, postUrl, mediaType, episode, it.quality);
                if (/fastdl/i.test(it.href)) return extractFastdl(it.href, postUrl, it.quality);
                if (/gdflix|gdlink/i.test(it.href)) return Promise.resolve([{ server: 'GDFlix', quality: it.quality, url: it.href, size: '' }]);
                return extractHubCloudOrVcloud(it.href, postUrl, it.quality);
            }));
            return results.flat();
        })().catch(() => []);

        const [postStreams, vegaStreams] = await Promise.all([postPromise, vegaPlayPromise]);
        const combined = [...postStreams, ...vegaStreams];

        const epTag = mediaType === 'tv' && season != null && episode != null
            ? ` S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
            : '';

        const seen = new Set();
        return combined.filter(r => {
            if (!r || !r.url || seen.has(r.url)) return false;
            seen.add(r.url);
            return true;
        }).map(r => ({
            name: `VegaMovies - ${r.server}`,
            title: `${info.title}${epTag} [${r.quality}]${r.size ? ` (${r.size})` : ''}`,
            url: r.url,
            quality: r.quality,
            size: r.size || undefined,
            headers: r.headers || undefined,
            provider: 'vegamovies'
        }));
    } catch (e) {
        console.error('[VegaMovies] Error:', e.message);
        return [];
    }
}

module.exports = { getStreams };
