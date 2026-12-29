import cheerio from 'cheerio-without-node-native';
import { HEADERS } from './constants.js';
import { getMainUrl, loadExtractor, fetchWithTimeout } from './utils.js';
import { formatEclipsiaStream } from '../utils/streamFormatter.js';

async function getStreams(tmdbId, mediaType, seasonNum = 1, episodeNum = 1) {
    console.log(`[MoviesDrive] Querying streams for TMDB: ${tmdbId}, Type: ${mediaType}`);
    
    // 1. Get IMDB ID from TMDB and Main URL in parallel
    const tmdbApiKey = "1865f43a0549ca50d341dd9ab8b29f49";
    const tmdbUrl = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${tmdbApiKey}&append_to_response=external_ids`;
    const [tmdbRes, mainUrl] = await Promise.all([
        fetchWithTimeout(tmdbUrl, { 
            headers: { 
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Connection': 'keep-alive'
            } 
        }, 4500),
        getMainUrl()
    ]);
    const tmdbData = await tmdbRes.json();
    const imdbId = tmdbData.external_ids?.imdb_id;
    
    if (!imdbId) {
        console.error("[MoviesDrive] Failed to get IMDB ID");
        return [];
    }

    const searchUrl = `${mainUrl}/search.php?q=${imdbId}`;
    
    try {
        console.log(`[MoviesDrive] Searching at: ${searchUrl}`);
        const searchRes = await fetchWithTimeout(searchUrl, { headers: HEADERS }, 4500);
        if (!searchRes.ok) {
            console.error(`[MoviesDrive] Search request failed: ${searchRes.status}`);
            return [];
        }
        const searchData = await searchRes.json();
        
        if (!searchData.hits || searchData.hits.length === 0) {
            console.log("[MoviesDrive] No hits found");
            return [];
        }

        let matches = (searchData.hits || [])
            .map(h => h.document)
            .filter(d => d && d.imdb_id === imdbId);

        const mediaTitle = tmdbData.title || tmdbData.name || "";
        if (matches.length === 0 && mediaTitle) {
            const titleSearchUrl = `${mainUrl}/search.php?q=${encodeURIComponent(mediaTitle)}`;
            console.log(`[MoviesDrive] Fallback title search: ${titleSearchUrl}`);
            const tRes = await fetchWithTimeout(titleSearchUrl, { headers: HEADERS }, 4500);
            if (tRes.ok) {
                const tData = await tRes.json();
                const normTarget = mediaTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
                const docs = (tData.hits || []).map(h => h.document).filter(Boolean);
                matches = docs.filter(d => {
                    if (d.imdb_id && d.imdb_id === imdbId) return true;
                    const normDoc = (d.post_title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (!normDoc.includes(normTarget)) return false;
                    if (mediaType === 'tv') {
                        return /season|complete|series|\bs0?\d/i.test(d.post_title || '');
                    }
                    const year = (tmdbData.release_date || '').slice(0, 4);
                    return !year || !/\b(19|20)\d{2}\b/.test(d.post_title || '') || (d.post_title || '').includes(year);
                });
            }
        }

        let match = null;
        if (mediaType === 'tv' && seasonNum != null) {
            const sRegex = new RegExp(`(?:Season\\s*0?${seasonNum}(?!\\d)|\\bS0?${seasonNum}(?!\\d))`, 'i');
            match = matches.find(d => sRegex.test(d.post_title || '') || sRegex.test(d.permalink || ''));
            if (!match) {
                match = matches.find(d => {
                    const m = (d.post_title || '').match(/season\s*0?(\d+)\s*[-–to]+\s*0?(\d+)/i);
                    return m && Number(seasonNum) >= Number(m[1]) && Number(seasonNum) <= Number(m[2]);
                });
            }
        }
        if (!match) {
            match = matches[0];
        }

        if (!match) {
            console.log("[MoviesDrive] No exact IMDB or title match found");
            return [];
        }

        const permalink = match.permalink;
        const href = permalink.startsWith("http") ? permalink : `${mainUrl}${permalink}`;
        
        const pageRes = await fetchWithTimeout(href, { headers: HEADERS }, 4500);
        const pageHtml = await pageRes.text();
        const $ = cheerio.load(pageHtml);
        
        const allLinks = [];
        
        const postMetaText = `${match.post_title || ""} ${$("h1, .entry-title").first().text().trim()}`;

        if (mediaType === 'movie') {
            const downloadLinks = [...new Set($("h5 > a").map((i, el) => $(el).attr("href")).get())];
            const extractedBatches = await Promise.all(downloadLinks.map(async (dLink) => {
                const extracted = await extractMdrive(dLink);
                const streamBatches = await Promise.all(extracted.map(server => loadExtractor(server, href)));
                return streamBatches.flat().map(s => {
                    const formatted = formatEclipsiaStream({
                        provider: "MoviesDrive",
                        quality: `${s.quality}p`,
                        server: s.name,
                        size: s.size || "",
                        rawText: `${s.fileName || ""} ${postMetaText}`,
                        headerMode: "server-first"
                    });
                    return {
                        ...s,
                        name: formatted.name,
                        title: formatted.title,
                        quality: formatted.quality,
                        language: formatted.language || undefined,
                        provider: "moviesdrive"
                    };
                });
            }));
            allLinks.push(...extractedBatches.flat());
        } else {
            // TV Series - parallelized
            const stag = `\\bSeason\\s*0?${seasonNum}(?!\\d)`;
            const sep = `(?:Ep(?:isode)?\\s*0?${episodeNum}|E0?${episodeNum})(?!\\d)`;
            const epTag = `S${String(seasonNum).padStart(2, '0')}E${String(episodeNum).padStart(2, '0')}`;
            const entries = $("h5").filter((i, el) => new RegExp(stag, "i").test($(el).text()));
            const nextHrefs = [...new Set(entries.get().map(entry => $(entry).next().find("a").attr("href")).filter(Boolean))];
            
            const tvBatches = await Promise.all(nextHrefs.map(async (nextHref) => {
                try {
                    const epPageRes = await fetchWithTimeout(nextHref, { headers: HEADERS }, 4500);
                    const epPageHtml = await epPageRes.text();
                    const $ep = cheerio.load(epPageHtml);
                    const epEntries = $ep("h5").filter((i, el) => new RegExp(sep, "i").test($ep(el).text()));
                    const epLinks = [];
                    for (const epEntry of epEntries.get()) {
                        const link1 = $ep(epEntry).next().find("a").attr("href");
                        const link2 = $ep(epEntry).next().next().find("a").attr("href");
                        if (link1) epLinks.push(link1);
                        if (link2) epLinks.push(link2);
                    }
                    const streamBatches = await Promise.all([...new Set(epLinks)].map(epLink => loadExtractor(epLink, nextHref)));
                    return streamBatches.flat().map(s => {
                        const formatted = formatEclipsiaStream({
                            provider: "MoviesDrive",
                            quality: `${s.quality}p`,
                            server: s.name,
                            size: s.size || "",
                            rawText: `${s.fileName || ""} ${postMetaText}`,
                            epTag,
                            headerMode: "server-first"
                        });
                        return {
                            ...s,
                            name: formatted.name,
                            title: formatted.title,
                            quality: formatted.quality,
                            language: formatted.language || undefined,
                            provider: "moviesdrive"
                        };
                    });
                } catch (e) {
                    return [];
                }
            }));
            allLinks.push(...tvBatches.flat());
        }
        
        return allLinks;
    } catch (e) {
        console.error("[MoviesDrive] Error:", e.message);
        return [];
    }
}

async function extractMdrive(url) {
    try {
        const res = await fetch(url, { headers: { ...HEADERS, 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
        const html = await res.text();
        
        if (url.includes("search-recover.php")) {
            const qMatch = html.match(/const Q_INITIAL\s*=\s*"([^"]+)"/);
            const tokenMatch = html.match(/const FROM_AC_TOKEN\s*=\s*"([^"]+)"/);
            
            if (qMatch && tokenMatch) {
                const apiBase = url.split('?')[0];
                const searchParams = new URLSearchParams({
                    api: 'search',
                    q: qMatch[1],
                    page: '1',
                    from_ac: tokenMatch[1]
                });
                
                const apiRes = await fetch(`${apiBase}?${searchParams.toString()}`, { 
                    headers: { ...HEADERS, 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } 
                });
                const data = await apiRes.json();
                if (data.hits) {
                    return data.hits.map(h => h.url).filter(u => !!u);
                }
            }
        }

        const $ = cheerio.load(html);
        const regex = /hubcloud|gdflix|gdlink/i;
        
        return $("a[href]")
            .map((i, el) => $(el).attr("href"))
            .get()
            .filter(href => regex.test(href));
    } catch (e) {
        return [];
    }
}

module.exports = { getStreams };
