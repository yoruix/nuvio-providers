import { formatEclipsiaStream } from '../utils/streamFormatter.js';

const HICINE_BASE = 'https://hicine.one';
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Referer': `${HICINE_BASE}/`,
    'Origin': HICINE_BASE,
    'Accept': 'application/json, text/plain, */*'
};

function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    return fetch(url, {
        ...options,
        signal: controller ? controller.signal : undefined
    }).finally(() => {
        if (timer) clearTimeout(timer);
    });
}

async function fetchJson(url, timeoutMs = 3500) {
    const res = await fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
}

async function getTmdbInfo(tmdbId, mediaType) {
    const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
    const url = `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`;
    const data = await fetchJson(url, 3500);
    return {
        title: mediaType === 'tv' ? (data.name || data.original_name) : (data.title || data.original_title),
        year: ((mediaType === 'tv' ? data.first_air_date : data.release_date) || '').slice(0, 4),
        imdbId: data.external_ids?.imdb_id || null
    };
}

function parseSeasonMatches(group, seasonNum) {
    const s = Number(seasonNum);
    if (!s) return true;
    if (group.season != null && Number(group.season) === s) return true;
    const head = (group.head || '').toLowerCase();
    const sMatch = head.match(/season\s*0*(\d+)|\bs0*(\d+)\b/i);
    if (sMatch) {
        return Number(sMatch[1] || sMatch[2]) === s;
    }
    return false;
}

async function resolveOptionUrl(opt) {
    try {
        if (opt.k) {
            const goRes = await fetchWithTimeout(`${HICINE_BASE}/hapi/go?k=${encodeURIComponent(opt.k)}`, {
                headers: HEADERS,
                redirect: 'manual'
            }, 3000);
            const loc = goRes.headers.get('location');
            if (loc && loc.startsWith('http')) return loc;
        }
        if (opt.ks) {
            const st = await fetchJson(`${HICINE_BASE}/hapi/stream?k=${encodeURIComponent(opt.ks)}`, 3000);
            if (st && st.gw && st.t) {
                return `${st.gw.replace(/\/$/, '')}/?t=${encodeURIComponent(st.t)}`;
            }
        }
    } catch (e) {}
    return null;
}

async function getStreams(tmdbId, mediaType = 'movie', season = null, episode = null) {
    try {
        const info = await getTmdbInfo(tmdbId, mediaType);
        if (!info.title) return [];

        const searchRes = await fetchJson(`${HICINE_BASE}/hapi/search?q=${encodeURIComponent(info.title)}`, 4000);
        const items = searchRes.items || [];
        if (items.length === 0) return [];

        const targetKind = mediaType === 'tv' ? 'series' : 'movie';
        let match = null;
        if (info.imdbId) {
            match = items.find(it => it.imdb === info.imdbId && (!it.kind || it.kind === targetKind))
                || items.find(it => it.imdb === info.imdbId);
        }
        if (!match) {
            const normTitle = info.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            match = items.find(it => {
                const itNorm = (it.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                const kindOk = !it.kind || it.kind === targetKind;
                const yearOk = !info.year || !it.year || String(it.year) === String(info.year);
                return kindOk && yearOk && (itNorm === normTitle || itNorm.includes(normTitle));
            }) || items.find(it => !it.kind || it.kind === targetKind) || items[0];
        }
        if (!match || !match.id) return [];

        const titleData = await fetchJson(`${HICINE_BASE}/hapi/t?c=${encodeURIComponent(match.id)}`, 4000);
        let groups = titleData.groups || [];
        if (mediaType === 'tv' && season != null) {
            const seasonGroups = groups.filter(g => parseSeasonMatches(g, season));
            if (seasonGroups.length > 0) groups = seasonGroups;
        }
        if (groups.length === 0) return [];

        // Fetch top 4 quality groups concurrently
        const groupResults = await Promise.all(
            groups.slice(0, 4).map(async (group) => {
                try {
                    const gData = await fetchJson(`${HICINE_BASE}/hapi/g?k=${encodeURIComponent(group.k)}`, 3500);
                    const gItems = gData.items || [];
                    let targetItem = null;
                    if (mediaType === 'tv' && episode != null) {
                        targetItem = gItems.find(it => Number(it.ep) === Number(episode));
                    } else {
                        targetItem = gItems.find(it => it.ep === null) || gItems[0];
                    }
                    if (!targetItem || !targetItem.hosts) return [];

                    const hosts = targetItem.hosts.filter(h => h && h.k).slice(0, 2);
                    const hostStreams = await Promise.all(hosts.map(async (host) => {
                        try {
                            const dlData = await fetchJson(`${HICINE_BASE}/hapi/dl?k=${encodeURIComponent(host.k)}`, 3500);
                            const options = (dlData.options || []).slice(0, 2);
                            const resolved = await Promise.all(options.map(async (opt) => {
                                const url = await resolveOptionUrl(opt);
                                if (!url) return null;
                                const quality = group.quality || 'HD';
                                const sizeStr = dlData.size || group.size || '';
                                const serverLabel = opt.name || host.name || 'Direct';
                                const epTag = mediaType === 'tv' ? `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}` : '';
                                const formatted = formatEclipsiaStream({
                                    provider: 'HiCine',
                                    quality,
                                    server: serverLabel,
                                    size: sizeStr,
                                    rawText: `${group.title || ''} ${group.lang || ''} ${group.audio || ''} ${dlData.title || ''} ${opt.name || ''} ${match.title || ''}`,
                                    epTag,
                                    headerMode: 'size'
                                });
                                return {
                                    name: formatted.name,
                                    title: formatted.title,
                                    url,
                                    quality: formatted.quality,
                                    size: sizeStr || undefined,
                                    language: formatted.language || undefined,
                                    provider: 'hicine'
                                };
                            }));
                            return resolved.filter(Boolean);
                        } catch (e) {
                            return [];
                        }
                    }));
                    return hostStreams.flat();
                } catch (e) {
                    return [];
                }
            })
        );

        const seen = new Set();
        return groupResults.flat().filter(s => {
            if (!s.url || seen.has(s.url)) return false;
            seen.add(s.url);
            return true;
        });
    } catch (e) {
        console.error('[HiCine] Error:', e.message);
        return [];
    }
}

module.exports = { getStreams };
