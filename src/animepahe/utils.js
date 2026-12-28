import { MAIN_URL, PROXY_URL, HEADERS } from './constants.js';

export async function fetchText(url, options = {}) {
    const { useProxy = true, ...fetchOptions } = options;
    const finalUrl = url.startsWith('http') ? url : `${MAIN_URL}${url}`;
    
    // Use encodeURIComponent to ensure proper URL format
    const targetUrl = useProxy ? `${PROXY_URL}${encodeURIComponent(finalUrl)}` : finalUrl;
    
    const response = await fetch(targetUrl, {
        headers: HEADERS,
        ...fetchOptions
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} on ${finalUrl}`);
    return await response.text();
}

export async function fetchJson(url, options = {}) {
    const text = await fetchText(url, options);
    return JSON.parse(text);
}

export async function getImdbId(tmdbId, mediaType) {
    try {
        const url = `https://api.themoviedb.org/3/${mediaType === 'tv' ? 'tv' : 'movie'}/${tmdbId}/external_ids?api_key=1865f43a0549ca50d341dd9ab8b29f49`;
        const res = await fetch(url);
        const data = await res.json();
        return data.imdb_id;
    } catch (e) {
        return null;
    }
}

export async function resolveMapping(imdbId, season, episode) {
    try {
        const armRes = await fetch(`https://arm.haglund.dev/api/v2/imdb?id=${encodeURIComponent(imdbId)}`);
        if (armRes.ok) {
            const armData = await armRes.json();
            if (Array.isArray(armData) && armData.length > 0) {
                const withMal = armData.filter(item => item && item.myanimelist);
                const targetSeason = Number(season || 1);
                const match = withMal.find(item => Number(item['themoviedb-season']) === targetSeason)
                    || (targetSeason === 1 ? withMal[0] : null);
                if (match) {
                    return { mal_id: match.myanimelist, mal_episode: episode };
                }
            }
        }
    } catch (e) {}

    try {
        const zipRes = await fetch(`https://api.ani.zip/mappings?imdb_id=${encodeURIComponent(imdbId)}`);
        if (zipRes.ok) {
            const zipData = await zipRes.json();
            if (zipData && zipData.mappings && zipData.mappings.mal_id) {
                return { mal_id: zipData.mappings.mal_id, mal_episode: episode };
            }
        }
    } catch (e) {}

    return null;
}

export async function getMalTitle(malId) {
    try {
        const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.data.title;
    } catch (e) {
        return null;
    }
}

export async function searchAnime(query) {
    const url = `/api?m=search&l=8&q=${encodeURIComponent(query)}`;
    return await fetchJson(url);
}

export function extractQuality(text) {
    const match = text.match(/(\d{3,4}p)/);
    return match ? match[1] : "720p";
}
