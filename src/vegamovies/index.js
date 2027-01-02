import cheerio from 'cheerio-without-node-native';
import { formatEclipsiaStream } from '../utils/streamFormatter.js';

const DOMAINS_URL = 'https://raw.githubusercontent.com/phisher98/TVVVV/refs/heads/main/domains.json';
const FALLBACK_DOMAIN = 'https://vegamoviez.im';
const TMDB_API_KEY = '439c478a771f35c05022f9feabcca01c';

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
};

let cachedDomain = null;
let cachedAt = 0;

function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                reject(new Error('Timeout after ' + timeoutMs + 'ms'));
            }
        }, timeoutMs);
        fetch(url, options).then(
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

function decodeBase64(str) {
    try {
        if (typeof atob === 'function') return atob(str);
        return Buffer.from(str, 'base64').toString('binary');
    } catch (e) {
        return '';
    }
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
        year: ((mediaType === 'tv' ? data.first_air_date : data.release_date) || '').slice(0, 4),
        imdbId: data.external_ids?.imdb_id || null
    };
}

function detectQuality(text, fallback = '1080p') {
    if (!text) return fallback;
    if (/2160p|4k|uhd/i.test(text)) return '2160p';
    const m = text.match(/\b(1440|1080|720|480|360)p?\b/i);
    return m ? `${m[1]}p` : fallback;
}

function pixelDrainApiUrl(href) {
    try {
        const u = new URL(href);
        const id = u.pathname.replace(/\/+$/, '').split('/').pop();
        return id ? `${u.origin}/api/file/${id}` : href;
    } catch (e) {
        return href;
    }
}

async function resolveGpdl(url) {
    try {
        const res = await fetchWithTimeout(url, { headers: HEADERS }, 4000);
        const finalUrl = res.url || '';
        const m = /[?&]link=([^&]+)/.exec(finalUrl);
        if (m && m[1]) {
            return m[1].includes('%') ? decodeURIComponent(m[1]) : m[1];
        }
    } catch (e) {}
    return null;
}

async function parseButtonServers(html, qualityHint) {
    const $ = cheerio.load(html);
    const size = $('i#size').text().trim();
    const header = $('div.card-header').text().trim();
    const quality = detectQuality(header, qualityHint || '1080p');

    const candidates = [];
    $('a.btn, a[href]').each((i, el) => {
        const href = $(el).attr('href');
        const text = $(el).text().trim();
        if (!href || !href.startsWith('http')) return;
        if (/telegram|t\.me|whatsapp|facebook|twitter/i.test(href)) return;
        candidates.push({ href, text });
    });

    const pxlMatch = html.match(/var\s+pxl\s*=\s*["']([^"']+)["']/);
    if (pxlMatch && pxlMatch[1] && pxlMatch[1].includes('pixeldrain')) {
        candidates.push({ href: pxlMatch[1], text: 'PixelDrain' });
    }

    const out = [];
    const gpdlTasks = [];

    for (const { href, text } of candidates) {
        const lowText = text.toLowerCase();
        const lowHref = href.toLowerCase();

        if (/fslv2|fsl v2|fsl2/.test(lowText) || lowHref.includes('.r2.cloudflarestorage.com')) {
            out.push({ server: 'FSLv2', quality, url: href, size, fileName: header });
        } else if (/pixel ?server|pixeldrain/.test(lowText) || lowHref.includes('pixeldrain')) {
            out.push({ server: 'PixelDrain', quality, url: pixelDrainApiUrl(href), size, fileName: header });
        } else if (/10gbps/.test(lowText) || lowHref.includes('gpdl')) {
            gpdlTasks.push(
                resolveGpdl(href).then(direct => {
                    if (direct) out.push({ server: '10Gbps', quality, url: direct, size, fileName: header });
                })
            );
        } else if (/fsl/.test(lowText) && !/\.r2\.dev$/i.test(new URL(href).hostname)) {
            out.push({ server: 'FSL', quality, url: href, size, fileName: header });
        } else if (lowText.includes('download file') || lowText.includes('s3 server') || lowHref.includes('workers.dev')) {
            const srv = lowHref.includes('workers.dev') ? 'ZipDisk' : (lowText.includes('s3') ? 'S3' : 'VCloud');
            out.push({ server: srv, quality, url: href, size, fileName: header });
        }
    }

    if (gpdlTasks.length > 0) await Promise.all(gpdlTasks);
    return out;
}

function extractVcloudTokenTarget(html) {
    const dbl = html.match(/var\s+url\s*=\s*atob\s*\(\s*atob\s*\(\s*['"]([^'"]+)['"]/);
    if (dbl && dbl[1]) {
        const decoded = decodeBase64(decodeBase64(dbl[1])).trim();
        if (/^https?:\/\//i.test(decoded)) return decoded;
    }
    const plain = html.match(/var\s+url\s*=\s*['"](http[^'"]+)['"]/);
    return plain ? plain[1] : '';
}

async function extractVcloud(url, referer, qualityHint) {
    try {
        const cookieHeaders = { ...HEADERS, Cookie: 'xla=s4t' };
        const res1 = await fetchWithTimeout(url, { headers: { ...cookieHeaders, Referer: referer } }, 4500);
        if (res1.status === 403 || !res1.ok) return [];
        const html1 = await res1.text();
        if (html1.includes('Just a moment...')) return [];

        let target = extractVcloudTokenTarget(html1);
        if (!target) {
            const $1 = cheerio.load(html1);
            const hopHref = $1('div.main h4 a[href]').attr('href') || $1('#download').attr('href');
            if (hopHref) {
                const absHop = hopHref.startsWith('http') ? hopHref : new URL(hopHref, res1.url || url).href;
                const resHop = await fetchWithTimeout(absHop, { headers: { ...cookieHeaders, Referer: res1.url || url } }, 4500);
                if (resHop.ok) {
                    const htmlHop = await resHop.text();
                    target = extractVcloudTokenTarget(htmlHop);
                }
            }
        }

        if (!target || !/^https?:\/\//i.test(target)) return [];
        const origin = new URL(target).origin;
        const res2 = await fetchWithTimeout(target, { headers: { ...cookieHeaders, Referer: origin + '/' } }, 4500);
        if (!res2.ok) return [];
        const html2 = await res2.text();
        return await parseButtonServers(html2, qualityHint);
    } catch (e) {
        return [];
    }
}

async function extractHubCloud(url, referer, qualityHint) {
    try {
        let currentUrl = url.replace('hubcloud.ink', 'hubcloud.dad');
        const res = await fetchWithTimeout(currentUrl, { headers: { ...HEADERS, Referer: referer } }, 4500);
        if (res.status === 403 || !res.ok) return [];
        let html = await res.text();
        if (html.includes('Just a moment...')) return [];

        if (!currentUrl.includes('hubcloud.php')) {
            const $first = cheerio.load(html);
            let nextHref = $first('#download').attr('href');
            if (!nextHref) {
                const m = html.match(/var url = '([^']*)'/);
                if (m) nextHref = m[1];
            }
            if (!nextHref) {
                nextHref = $first('a[href*="hubcloud.php"]').attr('href');
            }
            if (nextHref) {
                const absNext = nextHref.startsWith('http') ? nextHref : new URL(nextHref, res.url || currentUrl).href;
                const res2 = await fetchWithTimeout(absNext, { headers: { ...HEADERS, Referer: currentUrl } }, 4500);
                if (res2.status === 403 || !res2.ok) return [];
                html = await res2.text();
            }
        }
        return await parseButtonServers(html, qualityHint);
    } catch (e) {
        return [];
    }
}

async function extractVegadrive(url, referer, qualityHint) {
    try {
        const token = url.split('?')[0].split('#')[0].split(/\/(?:s|d)\//).pop().split('/')[0];
        if (!token || token === url) return [];

        const jar = {};
        const call = async (target, ref, accept) => {
            const h = { ...HEADERS, Referer: ref };
            if (accept) h.Accept = accept;
            const cookie = Object.keys(jar).map(k => `${k}=${jar[k]}`).join('; ');
            if (cookie) h.Cookie = cookie;
            const res = await fetchWithTimeout(target, { headers: h }, 4000);
            const rawCookie = res.headers.get('set-cookie') || '';
            const re = /(?:^|,\s*)([^=;,\s]+)=([^;,]*)/g;
            let m;
            while ((m = re.exec(rawCookie)) !== null) jar[m[1]] = m[2];
            const text = await res.text();
            let data = null;
            try { data = JSON.parse(text); } catch (e) {}
            return { status: res.status, text, data, url: res.url || target };
        };

        const page = await call(url, referer);
        if (page.status === 403) return [];
        const base = new URL(page.url).origin;
        const gateRef = `${base}/d/${token}/skydrop`;
        const gate = await call(gateRef, `${base}/s/${token}`);
        if (gate.status !== 200) return [];

        const prepMatch = gate.text.match(/["']([^"']*__vega_bridge(?:\\?\/)prepare(?:\\?\/)[^"']+)["']/);
        if (!prepMatch) return [];
        const prepUrl = new URL(prepMatch[1].replace(/\\\//g, '/'), base).href;

        for (let i = 0; i < 3; i++) {
            const prep = await call(prepUrl, gateRef, 'application/json');
            if (prep.status < 200 || prep.status > 299) return [];
            if (prep.data && prep.data.ready === true) break;
            await new Promise(r => setTimeout(r, Math.min(prep.data?.retry_after_ms || 500, 600)));
        }

        for (let i = 0; i < 3; i++) {
            const dl = await call(`${base}/download-link/${token}/skydrop`, gateRef, 'application/json');
            const link = dl.data?.download_url || '';
            if (dl.status === 200 && /^https?:\/\//i.test(link)) {
                return [{ server: 'V-Drive', quality: qualityHint || '1080p', url: link, size: '' }];
            }
            if (dl.status !== 202) break;
            await new Promise(r => setTimeout(r, Math.min(dl.data?.retry_after_ms || 500, 600)));
        }
        return [];
    } catch (e) {
        return [];
    }
}

async function extractFastdl(url, referer, qualityHint) {
    try {
        const res = await fetchWithTimeout(url, { headers: { ...HEADERS, Referer: referer } }, 8000);
        if (!res.ok) return [];
        const html = await res.text();
        if (/file is deleted|unavailable/i.test(html)) return [];

        let target = '';
        const reMatch = html.match(/var\s+reurl\s*=\s*["'](https?:\/\/[^"']+)["']/i);
        if (reMatch && reMatch[1]) {
            target = reMatch[1];
        } else if (res.url && res.url.includes('link=')) {
            target = res.url;
        }
        if (!target) return [];

        const linkMatch = /[?&]link=(https?[^"'&\s]+)/i.exec(target);
        let directUrl = linkMatch ? linkMatch[1] : target;
        if (directUrl.includes('%')) {
            try { directUrl = decodeURIComponent(directUrl); } catch (e) {}
        }
        if (!/^https?:\/\//i.test(directUrl)) return [];
        return [{ server: 'G-Direct', quality: qualityHint || '1080p', url: directUrl, size: '' }];
    } catch (e) {
        return [];
    }
}

async function resolveTarget(href, referer, qualityHint) {
    const low = href.toLowerCase();
    if (low.includes('fastdl')) return extractFastdl(href, referer, qualityHint);
    if (low.includes('vcloud')) return extractVcloud(href, referer, qualityHint);
    if (low.includes('hubcloud')) return extractHubCloud(href, referer, qualityHint);
    if (low.includes('vegadrive')) return extractVegadrive(href, referer, qualityHint);
    if (low.includes('pixeldrain')) return [{ server: 'PixelDrain', quality: qualityHint || '1080p', url: pixelDrainApiUrl(href), size: '' }];
    if (low.includes('gpdl')) {
        const direct = await resolveGpdl(href);
        return direct ? [{ server: '10Gbps', quality: qualityHint || '1080p', url: direct, size: '' }] : [];
    }
    if (low.includes('gdflix') || low.includes('gdlink')) {
        return [{ server: 'GDFlix', quality: qualityHint || '1080p', url: href, size: '' }];
    }
    return [];
}

async function resolveNexdrive(url, referer, mediaType, episode, qualityHint) {
    try {
        const res = await fetchWithTimeout(url, { headers: { ...HEADERS, Referer: referer } }, 7000);
        if (!res.ok) return [];
        const html = await res.text();

        const hostRe = /fastdl|vcloud|hubcloud|vegadrive|pixeldrain|gpdl|gdflix|gdlink/i;
        let targets = [];
        if (mediaType === 'tv' && episode != null) {
            const epNum = Number(episode);
            const epRe = new RegExp(`(?:Episodes?|Ep)\\s*:?\\s*0?${epNum}(?!\\d)`, 'i');
            const headingRe = /<(h[1-6]|strong|b)[^>]*>([\s\S]*?)<\/\1>/gi;
            const headings = [];
            let hm;
            while ((hm = headingRe.exec(html)) !== null) {
                const txt = hm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                headings.push({ txt, start: hm.index, end: hm.index + hm[0].length, isH: hm[1].toLowerCase().startsWith('h') });
            }
            for (let i = 0; i < headings.length; i++) {
                if (!epRe.test(headings[i].txt)) continue;
                let sliceEnd = html.length;
                for (let j = i + 1; j < headings.length; j++) {
                    if (headings[j].isH || /(?:Episodes?|Ep)\s*:?\s*\d+/i.test(headings[j].txt)) {
                        sliceEnd = headings[j].start;
                        break;
                    }
                }
                const block = html.slice(headings[i].end, Math.min(sliceEnd, headings[i].end + 4000));
                const aRe = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
                let am;
                while ((am = aRe.exec(block)) !== null) {
                    if (hostRe.test(am[1])) targets.push(am[1]);
                }
            }
        }

        if (targets.length === 0) {
            const aRe = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
            let am;
            while ((am = aRe.exec(html)) !== null) {
                if (hostRe.test(am[1])) targets.push(am[1]);
            }
        }

        const uniqueTargets = [...new Set(targets)].slice(0, 5);
        const extracted = await Promise.all(uniqueTargets.map(t => resolveTarget(t, url, qualityHint)));
        return extracted.flat();
    } catch (e) {
        return [];
    }
}

async function getStreams(tmdbId, mediaType = 'movie', season = null, episode = null) {
    try {
        const [domain, info] = await Promise.all([getDomain(), getTmdbInfo(tmdbId, mediaType)]);
        if (!info.title) return [];

        const query = info.imdbId || info.title;
        let searchRes = await fetchWithTimeout(
            `${domain}/ts-search.php?q=${encodeURIComponent(query)}&query_by=post_title,category&per_page=15`,
            { headers: { ...HEADERS, Referer: `${domain}/` } },
            6000
        );
        let searchData = searchRes.ok ? await searchRes.json() : { hits: [] };

        const findMatch = (list) => {
            if (info.imdbId) {
                const imdbMatches = list.filter(d => d.imdb_id === info.imdbId);
                if (mediaType === 'tv' && season != null && imdbMatches.length > 1) {
                    const sRe = new RegExp(`(?:Season\\s*0?${season}\\b|\\bS0?${season}\\b)`, 'i');
                    const sHit = imdbMatches.find(d => sRe.test(d.post_title || '') || sRe.test(d.permalink || ''));
                    if (sHit) return sHit;
                }
                if (imdbMatches.length > 0) return imdbMatches[0];
            }
            const norm = info.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            return list.find(d => (d.post_title || '').toLowerCase().replace(/[^a-z0-9]/g, '').includes(norm)) || null;
        };

        let docs = (searchData.hits || []).map(h => h.document).filter(Boolean);
        let match = findMatch(docs);

        if (!match && info.imdbId) {
            searchRes = await fetchWithTimeout(
                `${domain}/ts-search.php?q=${encodeURIComponent(info.title)}&query_by=post_title,category&per_page=15`,
                { headers: { ...HEADERS, Referer: `${domain}/` } },
                6000
            );
            searchData = searchRes.ok ? await searchRes.json() : { hits: [] };
            docs = (searchData.hits || []).map(h => h.document).filter(Boolean);
            match = findMatch(docs);
        }
        if (!match || !match.permalink) return [];

        const postUrl = match.permalink.startsWith('http') ? match.permalink : `${domain}${match.permalink}`;
        const postRes = await fetchWithTimeout(postUrl, { headers: { ...HEADERS, Referer: `${domain}/` } }, 7000);
        if (!postRes.ok) return [];
        const postHtml = await postRes.text();

        const hostRe = /nexdrive|fastdl|vcloud|hubcloud|vegadrive|pixeldrain|gpdl|gdflix|gdlink/i;
        const linkItems = [];
        const aRe = /<a\b[^>]*href\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let am;
        while ((am = aRe.exec(postHtml)) !== null) {
            const href = am[1];
            if (!href || !hostRe.test(href)) continue;
            const text = am[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            if (/batch|zip/i.test(text)) continue;
            const prevSlice = postHtml.slice(Math.max(0, am.index - 450), am.index);
            const prevText = prevSlice.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const ctx = prevText.slice(-220) + ' ' + text;
            const quality = detectQuality(ctx, '1080p');
            linkItems.push({ href, quality, ctx });
        }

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

        const collected = [];
        await new Promise((resolve) => {
            let remaining = uniqueItems.length;
            if (!remaining) return resolve();
            let done = false;
            const finish = () => {
                if (!done) {
                    done = true;
                    clearTimeout(timer);
                    resolve();
                }
            };
            const timer = setTimeout(finish, 8500);
            uniqueItems.forEach((it) => {
                const task = /nexdrive/i.test(it.href)
                    ? resolveNexdrive(it.href, postUrl, mediaType, episode, it.quality)
                    : resolveTarget(it.href, postUrl, it.quality);
                task.then(
                    (items) => {
                        if (!done && Array.isArray(items)) {
                            for (let k = 0; k < items.length; k++) {
                                collected.push({ ...items[k], ctx: it.ctx });
                            }
                        }
                    },
                    () => {}
                ).then(() => {
                    remaining--;
                    if (remaining <= 0) finish();
                });
            });
        });

        const epTag = mediaType === 'tv' && season != null && episode != null
            ? `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
            : '';

        const seen = new Set();
        return collected.filter(r => {
            if (!r || !r.url || seen.has(r.url)) return false;
            seen.add(r.url);
            return true;
        }).map(r => {
            const formatted = formatEclipsiaStream({
                provider: 'VegaMovies',
                quality: r.quality,
                server: r.server,
                size: r.size || '',
                rawText: `${r.fileName || ''} ${r.ctx || ''} ${match.post_title || ''}`,
                epTag,
                headerMode: 'server'
            });
            return {
                name: formatted.name,
                title: formatted.title,
                url: r.url,
                quality: formatted.quality,
                size: r.size || undefined,
                language: formatted.language || undefined,
                provider: 'vegamovies'
            };
        });
    } catch (e) {
        console.error('[VegaMovies] Error:', e.message);
        return [];
    }
}

module.exports = { getStreams };
