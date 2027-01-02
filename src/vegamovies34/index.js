/**
 * VegaMovies34 Provider for Nuvio
 * Site: https://vegamovies34.co.in/
 *
 * Uses GET search (DLE), NexDrive links, and fast-dl.in direct extractors:
 *   1. Download 10 G -> go.fast-dl.one -> Cloudflare R2 Presigned S3 MKV
 *   2. Pixeldrain    -> pixeldrain.dev/api/file/<id>?download
 *   3. HubCloud box  -> hubcloud.mov/box/<id>?t=... -> Pixeldrain direct stream
 *
 * Skips vgmlinks.live (Cloudflare Turnstile gated) and cyberlockers.
 * Fully compatible with Nuvio Android QuickJS & Hermes.
 */

import { formatEclipsiaStream } from '../utils/streamFormatter.js';

const BASE_URL = 'https://vegamovies34.co.in';
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';
const USER_AGENT =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const DEFAULT_HEADERS = {
    'User-Agent': USER_AGENT,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9'
};

function fetchWithTimeout(url, options, timeoutMs) {
    const ms = timeoutMs || 10000;
    const opts = options || {};
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                reject(new Error('Timeout after ' + ms + 'ms'));
            }
        }, ms);
        fetch(url, opts).then(
            (res) => {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    resolve(res);
                }
            },
            (err) => {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    reject(err);
                }
            }
        );
    });
}

function decodeHtml(str) {
    return String(str || '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#039;|&#39;/g, "'")
        .replace(/&#x27;/gi, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10) || 32));
}

function stripTags(html) {
    return decodeHtml(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
}

function normTitle(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/['’`]/g, '')
        .replace(/\bspider[\s-]+man\b/g, 'spiderman')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function resolveUrl(base, href) {
    const h = decodeHtml(String(href || '').trim());
    if (!h) return '';
    if (/^https?:\/\//i.test(h)) return h;
    if (h.indexOf('//') === 0) return 'https:' + h;
    const m = String(base || BASE_URL).match(/^(https?:\/\/[^/]+)/i);
    const origin = m ? m[1] : BASE_URL;
    if (h.charAt(0) === '/') return origin + h;
    const dir = String(base || origin).replace(/[?#].*$/, '').replace(/\/[^/]*$/, '/');
    return dir + h;
}

function detectQuality(text) {
    const t = String(text || '');
    if (/\b(?:2160p|4k|uhd)\b/i.test(t) && !/\bds4k\b/i.test(t)) return '2160p';
    if (/\b1080p\b/i.test(t)) return '1080p';
    if (/\b720p\b/i.test(t)) return '720p';
    if (/\b480p\b/i.test(t)) return '480p';
    if (/\b360p\b/i.test(t)) return '360p';
    return '720p';
}

function qualityRank(q) {
    const s = String(q || '').toLowerCase();
    if (s.indexOf('2160') >= 0 || s.indexOf('4k') >= 0) return 4;
    if (s.indexOf('1080') >= 0) return 3;
    if (s.indexOf('720') >= 0) return 2;
    if (s.indexOf('480') >= 0) return 1;
    return 0;
}

function extractSize(text) {
    const m = String(text || '').match(/(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
    return m ? m[1].toUpperCase().replace(/\s+/g, ' ') : '';
}

function extractPixeldrainId(url) {
    const m = String(url || '').match(/pixeldrain\.(?:com|dev|net)\/(?:u|api\/file)\/([A-Za-z0-9_-]+)/i);
    return m ? m[1] : '';
}

function toPixeldrainDirect(id) {
    return 'https://pixeldrain.dev/api/file/' + id + '?download';
}

function getHeaderCI(res, name) {
    if (!res || !res.headers) return '';
    try {
        if (typeof res.headers.get === 'function') {
            return res.headers.get(name) || res.headers.get(name.toLowerCase()) || '';
        }
    } catch (_) {}
    return '';
}

async function fetchText(url, referer, timeoutMs) {
    const headers = Object.assign({}, DEFAULT_HEADERS);
    if (referer) headers.Referer = referer;
    const res = await fetchWithTimeout(url, { method: 'GET', headers }, timeoutMs || 10000);
    if (!res.ok) return '';
    return await res.text();
}

async function getRedirectLocation(url, referer, timeoutMs, addRange) {
    const headers = Object.assign({}, DEFAULT_HEADERS);
    if (referer) headers.Referer = referer;
    if (addRange) headers.Range = 'bytes=0-0';
    try {
        const res = await fetchWithTimeout(
            url,
            { method: 'GET', headers, redirect: 'manual' },
            timeoutMs || 8000
        );
        const loc = getHeaderCI(res, 'location');
        if (loc) return resolveUrl(url, loc);
        if (res.url && res.url !== url) return res.url;
        return '';
    } catch (_) {
        return '';
    }
}

async function getTmdbMeta(tmdbId, mediaType) {
    const isTv = mediaType === 'tv' || mediaType === 'series';
    const endpoint = isTv ? 'tv' : 'movie';
    const url =
        'https://api.themoviedb.org/3/' +
        endpoint +
        '/' +
        encodeURIComponent(String(tmdbId)) +
        '?api_key=' +
        TMDB_API_KEY +
        '&language=en-US';
    const res = await fetchWithTimeout(url, { method: 'GET', headers: { 'User-Agent': USER_AGENT } }, 8000);
    if (!res.ok) throw new Error('TMDB HTTP ' + res.status);
    const data = await res.json();
    const title = isTv ? data.name || data.original_name : data.title || data.original_title;
    const origTitle = isTv ? data.original_name : data.original_title;
    const dateStr = isTv ? data.first_air_date : data.release_date;
    const year = dateStr ? parseInt(String(dateStr).slice(0, 4), 10) : 0;
    return {
        title: String(title || '').trim(),
        originalTitle: String(origTitle || '').trim(),
        year: isNaN(year) ? 0 : year,
        isTv
    };
}

async function searchSite(query) {
    const url =
        BASE_URL +
        '/index.php?do=search&subaction=search&story=' +
        encodeURIComponent(String(query || '').trim());
    const html = await fetchText(url, BASE_URL + '/', 10000);
    if (!html || /Just a moment\.\.\./i.test(html)) return [];

    const seen = Object.create(null);
    const results = [];
    const re = /<a[^>]+href="(https?:\/\/vegamovies34\.co\.in\/\d+-[^"]+\.html)"[^>]*title="([^"]+)"/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        const href = decodeHtml(m[1]);
        const title = decodeHtml(m[2]).trim();
        if (!href || !title || seen[href]) continue;
        seen[href] = 1;
        results.push({ url: href, title });
    }
    if (!results.length) {
        const re2 = /<a[^>]+href="(https?:\/\/vegamovies34\.co\.in\/\d+-[^"]+\.html)"[^>]*>([^<]+)<\/a>/gi;
        while ((m = re2.exec(html)) !== null) {
            const href = decodeHtml(m[1]);
            const title = stripTags(m[2]);
            if (!href || !title || seen[href]) continue;
            seen[href] = 1;
            results.push({ url: href, title });
        }
    }
    return results;
}

function scorePost(item, meta, targetSeason) {
    const raw = String(item.title || '');
    const low = raw.toLowerCase();

    // Never pick trailers or teasers
    if (/\b(?:official\s+trailer|trailer|teaser|promo|songs?\s+jukebox)\b/i.test(raw)) {
        return -1000;
    }

    const cand = normTitle(raw);
    const target = normTitle(meta.title);
    const orig = normTitle(meta.originalTitle);
    if (!cand || !target) return -1000;

    let score = 0;

    if (cand.indexOf(target) === 0 || (orig && cand.indexOf(orig) === 0)) {
        score += 120;
    } else if (cand.indexOf(target) >= 0 || (orig && cand.indexOf(orig) >= 0)) {
        score += 90;
    } else {
        const words = target.split(' ').filter((w) => w.length > 1);
        if (!words.length) return -1000;
        const hits = words.filter((w) => (' ' + cand + ' ').indexOf(' ' + w + ' ') >= 0).length;
        const ratio = hits / words.length;
        if (ratio < 0.7) return -500;
        score += Math.round(ratio * 70);
    }

    const yearMatch = raw.match(/\b(19\d\d|20\d\d)\b/);
    const postYear = yearMatch ? parseInt(yearMatch[1], 10) : 0;
    if (meta.year && postYear) {
        if (postYear === meta.year) score += 35;
        else if (Math.abs(postYear - meta.year) <= 1 && !meta.isTv) score += 10;
        else if (!meta.isTv) score -= 40;
    }

    const looksTv = /\b(?:season\s*\d+|s0?\d+|all\s+episodes|complete|ep\s*\d+)\b/i.test(raw);
    if (meta.isTv) {
        if (looksTv) score += 45;
        else score -= 80;
        const sRe = new RegExp('(?:season\\s*0?' + targetSeason + '|\\bs0?' + targetSeason + ')\\b', 'i');
        if (sRe.test(raw)) score += 60;
        else if (/\b(?:season\s*\d+|s0?\d+)\b/i.test(raw)) score -= 60;
    } else {
        if (looksTv) score -= 80;
    }

    // Prefer clean WEB-DL / WEBRip / BluRay over CAM/HDTC/HDTS
    if (/\b(?:web-?dl|webrip|bluray|brrip|hdrip)\b/i.test(raw)) score += 25;
    else if (/\b(?:hdts|hdtc|hdcam|camrip|predvd)\b/i.test(raw)) score -= 20;

    // Slight preference for Hindi/Multi audio releases
    if (/\b(?:hindi|dual\s*audio|multi\s*audio)\b/i.test(low)) score += 10;

    return score;
}

function parseNexdriveLinksFromPost(html, postTitle) {
    const out = [];
    const seen = Object.create(null);

    // Track nearest preceding quality heading within download-links-div
    const startIdx = html.indexOf('download-links-div');
    const section = startIdx >= 0 ? html.slice(startIdx) : html;
    const endIdx = section.indexOf('class="post-tags"');
    const body = endIdx > 0 ? section.slice(0, endIdx) : section.slice(0, 35000);

    const tokenRe = /<h3[^>]*>([\s\S]*?)<\/h3>/gi;
    let lastQualityLabel = '';
    let m;
    while ((m = tokenRe.exec(body)) !== null) {
        const inner = m[1];
        const linkMatch = inner.match(/href="(https?:\/\/[^"]*(?:nexdrive|fast-dl\.[a-z]+)[^"]*)"/i);
        if (linkMatch) {
            const url = decodeHtml(linkMatch[1]);
            if (seen[url]) continue;
            seen[url] = 1;
            const btnText = stripTags(inner);
            const combined = (lastQualityLabel + ' ' + btnText + ' ' + postTitle).trim();
            out.push({
                url,
                quality: detectQuality(lastQualityLabel || btnText || postTitle),
                size: extractSize(btnText || lastQualityLabel),
                rawText: combined
            });
        } else {
            const label = stripTags(inner);
            if (label && /\b(?:2160p|4k|1080p|720p|480p|360p)\b/i.test(label)) {
                lastQualityLabel = label;
            }
        }
    }

    // Fallback regex if page doesn't wrap buttons in <h3>
    if (!out.length) {
        const fbRe = /href="(https?:\/\/[^"]*(?:nexdrive\.[a-z]+|fast-dl\.[a-z]+)\/[^"]+)"/gi;
        while ((m = fbRe.exec(body)) !== null) {
            const url = decodeHtml(m[1]);
            if (seen[url]) continue;
            seen[url] = 1;
            out.push({
                url,
                quality: detectQuality(postTitle),
                size: '',
                rawText: postTitle
            });
        }
    }

    return out;
}

function parseFastDlLinksFromNexdrive(html, isTv, targetEpisode) {
    const out = [];
    const seen = Object.create(null);

    const add = (url) => {
        const clean = decodeHtml(url);
        if (!clean || seen[clean]) return;
        if (!/fast-dl\.[a-z]+\/dl\//i.test(clean)) return;
        seen[clean] = 1;
        out.push(clean);
    };

    if (isTv) {
        // Primary layout: <section class="episode"><h2 class="ep-title">-:Episodes: 1:-</h2>...
        const secRe = /<section[^>]*class="[^"]*episode[^"]*"[^>]*>([\s\S]*?)<\/section>/gi;
        let sm;
        while ((sm = secRe.exec(html)) !== null) {
            const block = sm[1];
            const epMatch = block.match(/ep(?:isode)?s?\s*[:\-]?\s*0*(\d+)\b/i);
            if (epMatch && parseInt(epMatch[1], 10) === targetEpisode) {
                const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
                let lm;
                while ((lm = lr.exec(block)) !== null) add(lm[1]);
            }
        }

        // Fallback: split by Episode headings
        if (!out.length) {
            const epRe = new RegExp(
                '(?:episode|episodes?|ep)\\s*[:\\-]?\\s*0*' + targetEpisode + '\\b([\\s\\S]{0,1200})',
                'i'
            );
            const em = html.match(epRe);
            if (em) {
                const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
                let lm;
                while ((lm = lr.exec(em[1])) !== null) add(lm[1]);
            }
        }
    } else {
        const lr = /href="(https?:\/\/fast-dl\.[a-z]+\/dl\/[^"]+)"/gi;
        let lm;
        while ((lm = lr.exec(html)) !== null) add(lm[1]);
    }

    return out;
}

async function resolveHubCloudBox(boxUrl, metaInfo) {
    const out = [];
    try {
        const step1 = await fetchText(boxUrl, 'https://fast-dl.in/', 9000);
        if (!step1) return out;

        let step2 = step1;
        const tokenMatch = step1.match(/href="(https?:\/\/hubcloud\.[^/]+\/box\/[^"?]+\?t=[A-Za-z0-9_-]+)"/i);
        if (tokenMatch) {
            const tUrl = decodeHtml(tokenMatch[1]);
            const html2 = await fetchText(tUrl, boxUrl, 9000);
            if (html2) step2 = html2;
        }

        const pdMatch = step2.match(/href="(https?:\/\/pixeldrain\.(?:com|dev|net)\/u\/[A-Za-z0-9_-]+)"/i);
        if (pdMatch) {
            const pdId = extractPixeldrainId(pdMatch[1]);
            if (pdId) {
                out.push({
                    url: toPixeldrainDirect(pdId),
                    server: 'HubCloud PD',
                    dedupKey: 'pd:' + pdId,
                    quality: metaInfo.quality,
                    size: metaInfo.size,
                    rawText: metaInfo.rawText,
                    epTag: metaInfo.epTag
                });
            }
        }
    } catch (_) {}
    return out;
}

async function resolveFastDlPage(fastDlUrl, metaInfo) {
    const streams = [];
    try {
        const html = await fetchText(fastDlUrl, 'https://nexdrive.you/', 9000);
        if (!html) return streams;

        const choices = [];
        const re = /<a[^>]*class="[^"]*fd-choice[^"]*"[^>]*href="([^"]*\/dl\/view\.php[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
        let m;
        while ((m = re.exec(html)) !== null) {
            const href = resolveUrl(fastDlUrl, m[1]);
            const label = stripTags(m[2]);
            const idMatch = href.match(/[?&]id=(\d+)/);
            const id = idMatch ? idMatch[1] : '';
            const size = extractSize(label) || metaInfo.size;
            choices.push({ href, label, id, size });
        }

        const tasks = [];

        // Priority 1: Download 10 G (id=15) -> go.fast-dl.one -> Cloudflare R2 MKV
        const dl10g = choices.find((c) => c.id === '15' || /download\s*10\s*g/i.test(c.label));
        if (dl10g) {
            tasks.push(
                (async () => {
                    const hop1 = await getRedirectLocation(dl10g.href, fastDlUrl, 8000, false);
                    if (!hop1) return;
                    if (/\.r2\.cloudflarestorage\.com\//i.test(hop1)) {
                        streams.push({
                            url: hop1,
                            server: 'FastDL R2',
                            dedupKey: hop1,
                            quality: metaInfo.quality,
                            size: dl10g.size,
                            rawText: metaInfo.rawText,
                            epTag: metaInfo.epTag
                        });
                        return;
                    }
                    const hop2 = await getRedirectLocation(hop1, fastDlUrl, 8000, true);
                    if (hop2 && /^https?:\/\//i.test(hop2)) {
                        streams.push({
                            url: hop2,
                            server: 'FastDL R2',
                            dedupKey: hop2,
                            quality: metaInfo.quality,
                            size: dl10g.size,
                            rawText: metaInfo.rawText,
                            epTag: metaInfo.epTag
                        });
                    }
                })()
            );
        }

        // Priority 2: Pixeldrain (id=6)
        const pd = choices.find((c) => c.id === '6' || /pixeldrain/i.test(c.label));
        if (pd) {
            tasks.push(
                (async () => {
                    const loc = await getRedirectLocation(pd.href, fastDlUrl, 8000, false);
                    const pdId = extractPixeldrainId(loc);
                    if (pdId) {
                        streams.push({
                            url: toPixeldrainDirect(pdId),
                            server: 'PixelDrain',
                            dedupKey: 'pd:' + pdId,
                            quality: metaInfo.quality,
                            size: pd.size,
                            rawText: metaInfo.rawText,
                            epTag: metaInfo.epTag
                        });
                    }
                })()
            );
        }

        // Priority 3: HubCloud box (id=1) -> Pixeldrain fallback (essential for TV episodes)
        const hc = choices.find((c) => c.id === '1' || /hubcloud/i.test(c.label));
        if (hc) {
            tasks.push(
                (async () => {
                    const loc = await getRedirectLocation(hc.href, fastDlUrl, 8000, false);
                    if (loc && /hubcloud\.[^/]+\/box\//i.test(loc)) {
                        const found = await resolveHubCloudBox(loc, {
                            quality: metaInfo.quality,
                            size: hc.size,
                            rawText: metaInfo.rawText,
                            epTag: metaInfo.epTag
                        });
                        for (let i = 0; i < found.length; i++) streams.push(found[i]);
                    }
                })()
            );
        }

        await Promise.all(tasks);
    } catch (_) {}
    return streams;
}

function toStreamObject(item) {
    const formatted = formatEclipsiaStream({
        provider: 'VegaMovies34',
        quality: item.quality,
        server: item.server,
        size: item.size,
        rawText: item.rawText,
        epTag: item.epTag,
        headerMode: 'size'
    });
    const isMkv = /\.mkv(?:[?#]|$)/i.test(item.url) || /pixeldrain\./i.test(item.url);
    return {
        name: formatted.name,
        title: formatted.title,
        url: item.url,
        quality: formatted.quality,
        size: item.size || undefined,
        language: formatted.language || undefined,
        type: isMkv ? 'mkv' : 'mp4',
        provider: 'vegamovies34',
        headers: {
            'User-Agent': USER_AGENT
        }
    };
}

async function getStreams(tmdbId, mediaType = 'movie', season = 1, episode = 1) {
    try {
        const meta = await getTmdbMeta(tmdbId, mediaType);
        if (!meta.title) return [];

        const targetSeason = parseInt(season, 10) || 1;
        const targetEpisode = parseInt(episode, 10) || 1;
        const epTag = meta.isTv
            ? 'S' + String(targetSeason).padStart(2, '0') + 'E' + String(targetEpisode).padStart(2, '0')
            : '';

        const queries = [meta.title];
        const cleanTitle = meta.title.replace(/[:–—-]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (cleanTitle && cleanTitle !== meta.title) queries.push(cleanTitle);
        if (meta.originalTitle && queries.indexOf(meta.originalTitle) < 0) {
            queries.push(meta.originalTitle);
        }

        let results = [];
        for (let q = 0; q < queries.length; q++) {
            const batch = await searchSite(queries[q]);
            for (let i = 0; i < batch.length; i++) results.push(batch[i]);
            if (results.length >= 3) break;
        }
        if (!results.length) return [];

        const seenPosts = Object.create(null);
        const ranked = results
            .filter((it) => {
                if (!it || !it.url || seenPosts[it.url]) return false;
                seenPosts[it.url] = 1;
                return true;
            })
            .map((it) => ({ item: it, score: scorePost(it, meta, targetSeason) }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 2);

        if (!ranked.length) return [];

        const rawStreams = [];
        for (let p = 0; p < ranked.length; p++) {
            const post = ranked[p].item;
            const postHtml = await fetchText(post.url, BASE_URL + '/', 10000);
            if (!postHtml) continue;

            const ndLinks = parseNexdriveLinksFromPost(postHtml, post.title);
            if (!ndLinks.length) continue;

            // Keep top quality options (max 4 tiers) to stay super fast on Android
            const chosenTiers = ndLinks
                .sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality))
                .slice(0, 4);

            const tierResults = await Promise.all(
                chosenTiers.map(async (tier) => {
                    const metaInfo = {
                        quality: tier.quality,
                        size: tier.size,
                        rawText: tier.rawText,
                        epTag
                    };
                    if (/fast-dl\.[a-z]+\/dl\//i.test(tier.url)) {
                        return await resolveFastDlPage(tier.url, metaInfo);
                    }
                    const ndHtml = await fetchText(tier.url, post.url, 9000);
                    if (!ndHtml) return [];
                    const fastDlUrls = parseFastDlLinksFromNexdrive(ndHtml, meta.isTv, targetEpisode);
                    if (!fastDlUrls.length) return [];
                    const nested = await Promise.all(
                        fastDlUrls.slice(0, 2).map((fd) => resolveFastDlPage(fd, metaInfo))
                    );
                    const flat = [];
                    for (let i = 0; i < nested.length; i++) {
                        for (let j = 0; j < nested[i].length; j++) flat.push(nested[i][j]);
                    }
                    return flat;
                })
            );

            for (let i = 0; i < tierResults.length; i++) {
                for (let j = 0; j < tierResults[i].length; j++) {
                    rawStreams.push(tierResults[i][j]);
                }
            }

            if (rawStreams.length > 0) break;
        }

        if (!rawStreams.length) return [];

        // Deduplicate (prefer FastDL R2 over PixelDrain over HubCloud PD)
        const serverRank = (s) => {
            if (s === 'FastDL R2') return 3;
            if (s === 'PixelDrain') return 2;
            return 1;
        };
        rawStreams.sort((a, b) => {
            const qDiff = qualityRank(b.quality) - qualityRank(a.quality);
            if (qDiff !== 0) return qDiff;
            return serverRank(b.server) - serverRank(a.server);
        });

        const seenKeys = Object.create(null);
        const finalStreams = [];
        for (let i = 0; i < rawStreams.length; i++) {
            const s = rawStreams[i];
            if (!s || !s.url || seenKeys[s.dedupKey] || seenKeys[s.url]) continue;
            seenKeys[s.dedupKey] = 1;
            seenKeys[s.url] = 1;
            finalStreams.push(toStreamObject(s));
        }

        return finalStreams;
    } catch (err) {
        console.error('[VegaMovies34] Error:', err && err.message ? err.message : err);
        return [];
    }
}

module.exports = { getStreams };
