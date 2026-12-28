import { DEFAULT_HEADERS, TMDB_API_KEY } from './constants.js';

export async function fetchText(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            ...DEFAULT_HEADERS,
            ...options.headers
        },
        ...options
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} on ${url}`);
    return await response.text();
}

export async function fetchJson(url, options = {}) {
    const text = await fetchText(url, options);
    return JSON.parse(text);
}

export async function getImdbId(tmdbId, mediaType) {
    try {
        const url = `https://api.themoviedb.org/3/${mediaType === 'tv' ? 'tv' : 'movie'}/${tmdbId}/external_ids?api_key=${TMDB_API_KEY}`;
        const data = await fetchJson(url);
        return data.imdb_id || null;
    } catch (e) {
        return null;
    }
}

export async function getTmdbShowTitle(tmdbId, mediaType) {
    try {
        const url = `https://api.themoviedb.org/3/${mediaType === 'tv' ? 'tv' : 'movie'}/${tmdbId}?api_key=${TMDB_API_KEY}`;
        const data = await fetchJson(url);
        return data.name || data.title || data.original_title || null;
    } catch (e) {
        return null;
    }
}

export async function resolveMapping(imdbId, season, episode) {
    try {
        const armUrl = `https://arm.haglund.dev/api/v2/imdb?id=${encodeURIComponent(imdbId)}`;
        const armData = await fetchJson(armUrl);
        if (Array.isArray(armData) && armData.length > 0) {
            const withMal = armData.filter(item => item && item.myanimelist);
            const targetSeason = Number(season || 1);
            const match = withMal.find(item => Number(item['themoviedb-season']) === targetSeason)
                || (targetSeason === 1 ? withMal[0] : null);
            if (match) {
                return { mal_id: match.myanimelist, mal_episode: episode };
            }
        }
    } catch (e) {}

    try {
        const zipUrl = `https://api.ani.zip/mappings?imdb_id=${encodeURIComponent(imdbId)}`;
        const zipData = await fetchJson(zipUrl);
        if (zipData && zipData.mappings && zipData.mappings.mal_id) {
            return { mal_id: zipData.mappings.mal_id, mal_episode: episode };
        }
    } catch (e) {}

    return null;
}

export async function searchMalId(title, mediaType) {
    try {
        const type = mediaType === 'movie' ? 'movie' : 'tv';
        const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&type=${type}&limit=1`;
        const data = await fetchJson(url);
        if (data.data && data.data.length > 0) {
            return data.data[0].mal_id;
        }
        return null;
    } catch (e) {
        return null;
    }
}
