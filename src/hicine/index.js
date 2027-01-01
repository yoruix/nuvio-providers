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

async function fetchJson(url, timeoutMs = 4500, retry429 = false) {
    const res = await fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
    if (res.status === 429 && retry429) {
        await new Promise(r => setTimeout(r, 700));
        const res2 = await fetchWithTimeout(url, { headers: HEADERS }, timeoutMs);
        if (!res2.ok) throw new Error(`HTTP ${res2.status}`);
        return await res2.json();
    }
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

function itemMatchesSeason(it, seasonNum) {
    const s = Number(seasonNum);
    if (!s || it.season == null) return false;
    const raw = String(it.season).trim();
    if (raw === String(s)) return true;
    const range = raw.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (range) return s >= Number(range[1]) && s <= Number(range[2]);
    return false;
}

function normalizeStreamUrl(url) {
    if (!url) return url;
    if (/pixeldrain\.[a-z]+\/u\//i.test(url)) {
        return url.replace(/\/u\//i, '/api/file/');
    }
    return url;
}

async function resolveOptionUrl(opt) {
    try {
        if (opt.k) {
            const goRes = await fetchWithTimeout(`${HICINE_BASE}/hapi/go?k=${encodeURIComponent(opt.k)}`, {
                headers: HEADERS,
                redirect: 'manual'
            }, 4500);
            const loc = goRes.headers.get('location');
            if (loc && loc.startsWith('http')) return normalizeStreamUrl(loc);
        }
        if (opt.ks) {
            const st = await fetchJson(`${HICINE_BASE}/hapi/stream?k=${encodeURIComponent(opt.ks)}`, 4500);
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

        const searchRes = await fetchJson(`${HICINE_BASE}/hapi/search?q=${encodeURIComponent(info.title)}`, 4500);
        const items = searchRes.items || [];
        if (items.length === 0) return [];

        const targetKind = mediaType === 'tv' ? 'series' : 'movie';
        const normTitle = info.title.toLowerCase().replace(/[^a-z0-9]/g, '');
        let match = null;

        if (mediaType === 'tv' && season != null) {
            const seriesItems = items.filter(it => (!it.kind || it.kind === 'series') && (
                (info.imdbId && it.imdb === info.imdbId) ||
                (it.title || '').toLowerCase().replace(/[^a-z0-9]/g, '').includes(normTitle)
            ));
            match = seriesItems.find(it => itemMatchesSeason(it, season) && info.imdbId && it.imdb === info.imdbId)
                || seriesItems.find(it => itemMatchesSeason(it, season))
                || seriesItems.find(it => info.imdbId && it.imdb === info.imdbId)
                || seriesItems[0];
        }
        if (!match && info.imdbId) {
            match = items.find(it => it.imdb === info.imdbId && (!it.kind || it.kind === targetKind))
                || items.find(it => it.imdb === info.imdbId);
        }
        if (!match) {
            match = items.find(it => {
                const itNorm = (it.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                const kindOk = !it.kind || it.kind === targetKind;
                const yearOk = !info.year || !it.year || String(it.year) === String(info.year);
                return kindOk && yearOk && (itNorm === normTitle || itNorm.includes(normTitle));
            }) || items.find(it => !it.kind || it.kind === targetKind) || items[0];
        }
        if (!match || !match.id) return [];

        const titleData = await fetchJson(`${HICINE_BASE}/hapi/t?c=${encodeURIComponent(match.id)}`, 4500);
        let groups = titleData.groups || [];
        if (mediaType === 'tv' && season != null) {
            const seasonGroups = groups.filter(g => parseSeasonMatches(g, season));
            if (seasonGroups.length > 0) groups = seasonGroups;
            const nonZip = groups.filter(g => !/\b(zip|pack)\b/i.test(g.head || ''));
            if (nonZip.length > 0) groups = nonZip;
        }
        if (groups.length === 0) return [];

        // Prefer distinct qualities (highest first, up to 3) to avoid /hapi/dl 429 rate limits
        const qRank = q => (/2160|4k/i.test(q) ? 4 : /1080/i.test(q) ? 3 : /720/i.test(q) ? 2 : /480/i.test(q) ? 1 : 0);
        const sortedGroups = [...groups].sort((a, b) => qRank(b.quality || '') - qRank(a.quality || ''));
        const seenQ = new Set();
        const pickedGroups = [];
        for (const g of sortedGroups) {
            const qKey = String(g.quality || '').toLowerCase();
            if (qKey && seenQ.has(qKey)) continue;
            seenQ.add(qKey);
            pickedGroups.push(g);
            if (pickedGroups.length >= 3) break;
        }
        if (pickedGroups.length === 0) pickedGroups.push(...sortedGroups.slice(0, 3));

        // Fetch /hapi/g in parallel, then /hapi/dl sequentially with gentle retry to prevent 429
        const groupDataList = await Promise.all(
            pickedGroups.map(async (group) => {
                try {
                    const gData = await fetchJson(`${HICINE_BASE}/hapi/g?k=${encodeURIComponent(group.k)}`, 4500, true);
                    const gItems = gData.items || [];
                    const targetItem = (mediaType === 'tv' && episode != null)
                        ? gItems.find(it => Number(it.ep) === Number(episode))
                        : (gItems.find(it => it.ep === null) || gItems[0]);
                    if (!targetItem || !targetItem.hosts) return null;
                    const validHosts = targetItem.hosts.filter(h => h && h.k);
                    const preferredHost = validHosts.find(h => /v-?cloud|hubcloud/i.test(`${h.id || ''} ${h.name || ''}`)) || validHosts[0];
                    return preferredHost ? { group, host: preferredHost } : null;
                } catch (e) {
                    return null;
                }
            })
        );

        const groupResults = [];
        for (const entry of groupDataList.filter(Boolean)) {
            const { group, host } = entry;
            try {
                const dlData = await fetchJson(`${HICINE_BASE}/hapi/dl?k=${encodeURIComponent(host.k)}`, 4500, true);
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
                        rawText: `${group.head || ''} ${group.title || ''} ${dlData.file || ''} ${dlData.title || ''} ${opt.name || ''} ${match.full || match.title || ''}`,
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
                groupResults.push(...resolved.filter(Boolean));
            } catch (e) {}
        }

        const seen = new Set();
        return groupResults.filter(s => {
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
