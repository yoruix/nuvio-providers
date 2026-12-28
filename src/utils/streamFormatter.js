/**
 * Shared Eclipsia-style stream metadata parser and formatter.
 * Produces clean, structured `name` and `title` fields for Nuvio stream cards.
 */

export function normalizeServerName(raw) {
    if (!raw) return '';
    let s = String(raw).trim();
    // Strip bracketed extras like [1080p] [2.1 GB]
    s = s.replace(/\[[^\]]*\]/g, '').trim();
    // Common prefix cleanup
    s = s.replace(/^HubCloud\s*[-–—]?\s*/i, '').trim();
    s = s.replace(/^Hblinks\s*/i, '').trim();
    s = s.replace(/\s+Hblinks$/i, '').trim();

    if (/^direct\s*r2$/i.test(s) || /^r2$/i.test(s)) return 'Direct';
    if (/^pixeldrain$/i.test(s)) return 'PixelDrain';
    if (/^zipdisk(\s*server)?$/i.test(s)) return 'ZipDisk';
    if (/^fslv2$/i.test(s)) return 'FSLv2';
    if (/^fsl(\s*server)?$/i.test(s)) return 'FSL';
    if (/^mega(\s*server)?$/i.test(s)) return 'Mega';
    if (/^s3(\s*server)?$/i.test(s)) return 'S3';
    if (/^10gbps$/i.test(s)) return '10Gbps';
    if (/^buzzserver$/i.test(s)) return 'BuzzServer';
    if (/^google\s*drive$/i.test(s) || /^gdrive$/i.test(s)) return 'GDrive';
    if (/^vidstack\s*hubstream$/i.test(s)) return 'Hubstream';
    if (/^gdflix$/i.test(s)) return 'GDFlix';
    if (/^vcloud$/i.test(s)) return 'VCloud';
    if (!s) return 'HubCloud';
    return s;
}

export function normalizeQuality(q, rawText = '') {
    const str = String(q || '').trim();
    if (/2160|4k|uhd/i.test(str)) return '2160p';
    if (/1080/i.test(str)) return '1080p';
    if (/720/i.test(str)) return '720p';
    if (/480/i.test(str)) return '480p';
    if (/360/i.test(str)) return '360p';
    if (rawText) {
        if (/\b2160p\b|\b4k\b|\buhd\b/i.test(rawText)) return '2160p';
        if (/\b1080p\b/i.test(rawText)) return '1080p';
        if (/\b720p\b/i.test(rawText)) return '720p';
        if (/\b480p\b/i.test(rawText)) return '480p';
    }
    if (/^\d{3,4}$/.test(str)) return `${str}p`;
    return str || 'HD';
}

export function parseReleaseMetadata(rawText = '') {
    const text = String(rawText || '')
        .replace(/_/g, ' ')
        .replace(/(?<!\d)\./g, ' ')
        .replace(/\.(?!\d)/g, ' ');

    // Languages
    const langPatterns = [
        ['English', /\b(eng|english)\b/i],
        ['Hindi', /\b(hin|hindi)\b/i],
        ['Tamil', /\b(tam|tamil)\b/i],
        ['Telugu', /\b(tel|telugu)\b/i],
        ['Malayalam', /\b(mal|malayalam)\b/i],
        ['Kannada', /\b(kan|kannada)\b/i],
        ['Punjabi', /\b(pun|punjabi)\b/i],
        ['Bengali', /\b(ben|bengali)\b/i],
        ['Marathi', /\b(mar|marathi)\b/i],
        ['Japanese', /\b(jap|jpn|japanese)\b/i],
        ['Korean', /\b(kor|korean)\b/i],
        ['Chinese', /\b(chi|zho|chinese)\b/i],
        ['Spanish', /\b(spa|spanish)\b/i],
        ['French', /\b(fre|fra|french)\b/i],
        ['German', /\b(ger|deu|german)\b/i],
        ['Italian', /\b(ita|italian)\b/i],
        ['Russian', /\b(rus|russian)\b/i]
    ];
    const languages = [];
    for (const [label, re] of langPatterns) {
        if (re.test(text)) languages.push(label);
    }

    let audioType = '';
    if (/\bmulti[\s-]?audio\b/i.test(text)) audioType = 'Multi Audio';
    else if (/\bdual[\s-]?audio\b/i.test(text)) audioType = 'Dual Audio';

    if (languages.length === 0 && audioType === 'Dual Audio') {
        languages.push('English', 'Hindi');
    }

    // Source / Rip
    let source = '';
    if (/\bblu[\s-]?ray\b|\bbdrip\b|\bbrrip\b/i.test(text)) source = 'Blu-ray';
    else if (/\bweb[\s-]?dl\b/i.test(text)) source = 'WEB-DL';
    else if (/\bweb[\s-]?rip\b/i.test(text)) source = 'WEBRip';
    else if (/\bhd[\s-]?rip\b/i.test(text)) source = 'HDRip';
    else if (/\bhdtv\b/i.test(text)) source = 'HDTV';
    else if (/\bdvdrip\b/i.test(text)) source = 'DVDRip';
    else if (/\bhdcam\b|\bcamrip\b|\bcam\b/i.test(text)) source = 'CAM';
    else if (/\bhdts\b|\btelesync\b/i.test(text)) source = 'TS';

    const remux = /\bremux\b/i.test(text);

    // Bitrate
    const bitrateMatch = text.match(/\b(\d+(?:\.\d+)?\s*Mbps)\b/i);
    const bitrate = bitrateMatch ? bitrateMatch[1].replace(/\s+/g, ' ') : '';

    // Bit depth
    let bitDepth = '';
    if (/\b10[\s-]?bit\b/i.test(text)) bitDepth = '10Bit';
    else if (/\b8[\s-]?bit\b/i.test(text)) bitDepth = '8Bit';

    // HDR / DV
    const hdr = [];
    if (/\b(dv|dolby\s*vision|dovi)\b/i.test(text)) hdr.push('DV');
    if (/\bhdr10\+/i.test(text)) hdr.push('HDR10+');
    else if (/\bhdr10\b/i.test(text)) hdr.push('HDR10');
    else if (/\bhdr\b/i.test(text)) hdr.push('HDR');
    if (/\bhlg\b/i.test(text)) hdr.push('HLG');

    // Video Codec
    let videoCodec = '';
    if (/\b(h\s*265|x265|hevc)\b/i.test(text)) videoCodec = 'H.265';
    else if (/\b(h\s*264|x264|avc)\b/i.test(text)) videoCodec = 'H.264';
    else if (/\bav1\b/i.test(text)) videoCodec = 'AV1';
    else if (/\bvp9\b/i.test(text)) videoCodec = 'VP9';

    // Audio Codec
    const audioParts = [];
    const hasAtmos = /\batmos\b/i.test(text);
    if (/\btruehd\s*7\s*1\b/i.test(text)) audioParts.push('TrueHD 7.1');
    else if (/\btruehd\b/i.test(text)) audioParts.push('TrueHD');

    if (/\b(ddp|dd\+|eac3)\s*5\s*1\b/i.test(text)) audioParts.unshift('DDP 5.1');
    else if (/\b(ddp|dd\+|eac3)\b/i.test(text)) audioParts.unshift('DDP');
    else if (/\b(dd|ac3)\s*5\s*1\b/i.test(text)) audioParts.unshift('DD 5.1');
    else if (/\b(dd|ac3)\b/i.test(text)) audioParts.unshift('DD');

    if (/\bdts[\s-]?hd\s*ma\b/i.test(text)) audioParts.push('DTS-HD MA');
    else if (/\bdts[\s:]?x\b/i.test(text)) audioParts.push('DTS:X');
    else if (/\bdts\b/i.test(text)) audioParts.push('DTS');

    if (audioParts.length === 0) {
        if (/\baac\b/i.test(text)) audioParts.push('AAC');
        else if (/\bflac\b/i.test(text)) audioParts.push('FLAC');
        else if (/\bopus\b/i.test(text)) audioParts.push('Opus');
        else if (/\bmp3\b/i.test(text)) audioParts.push('MP3');
    }

    let audioCodec = audioParts.join(' + ');
    if (hasAtmos) {
        audioCodec = audioCodec ? `${audioCodec} Atmos` : 'Atmos';
    }

    return {
        languages,
        audioType,
        source,
        remux,
        bitrate,
        bitDepth,
        hdr,
        videoCodec,
        audioCodec
    };
}

/**
 * Formats a stream's `name` (bold card header) and `title` (multiline details)
 * in Eclipsia style.
 *
 * @param {object} opts
 * @param {string} opts.provider - Display name e.g. 'HdHub4u', 'VegaMovies', 'MoviesDrive'
 * @param {string} [opts.quality] - e.g. '2160p', '1080p', '720p'
 * @param {string} [opts.server] - e.g. 'FSL', 'FSLv2', 'PixelDrain', 'Direct'
 * @param {string} [opts.size] - e.g. '3 GB', '23.03 GB'
 * @param {string} [opts.rawText] - Filename / card header / post context to parse metadata from
 * @param {string[]} [opts.languages] - Explicit languages if already known
 * @param {string} [opts.epTag] - e.g. 'S01E05' for TV episodes
 * @param {'size'|'server'|'server-first'} [opts.headerMode='size']
 */
export function formatEclipsiaStream(opts) {
    const provider = opts.provider || 'Stream';
    const quality = normalizeQuality(opts.quality, opts.rawText);
    const server = normalizeServerName(opts.server);
    const size = opts.size && !/^unknown$/i.test(String(opts.size).trim()) ? String(opts.size).trim() : '';
    const headerMode = opts.headerMode || 'size';

    const meta = parseReleaseMetadata(opts.rawText || '');
    const languages = (opts.languages && opts.languages.length > 0)
        ? opts.languages
        : meta.languages;

    // 1. Build bold `name`
    let nameParts;
    if (headerMode === 'server-first') {
        nameParts = [provider, server || 'Direct', quality];
    } else if (headerMode === 'server') {
        nameParts = [provider, quality, server || size];
    } else {
        // 'size' mode (4kHdHub, HdHub4u, etc.)
        nameParts = [provider, quality, size || server];
    }
    const name = nameParts.filter(Boolean).join(' • ');

    // 2. Build multiline `title`
    const resDisplay = headerMode === 'size' ? quality.toUpperCase() : quality;
    const sizeInBody = headerMode !== 'size' || !size ? size : '';
    const serverInBody = headerMode === 'size' ? server : '';

    const line1Parts = [resDisplay, ...languages];
    if (sizeInBody && headerMode !== 'size') line1Parts.push(sizeInBody);
    if (opts.epTag) line1Parts.push(opts.epTag.trim());

    const line2Parts = [];
    if (meta.source) line2Parts.push(meta.source);
    if (meta.remux) line2Parts.push('REMUX');
    if (serverInBody) line2Parts.push(serverInBody);
    if (meta.bitrate) line2Parts.push(meta.bitrate);

    const line3Parts = [];
    if (meta.bitDepth) line3Parts.push(meta.bitDepth);
    if (meta.hdr.length > 0) line3Parts.push(...meta.hdr);
    if (meta.videoCodec) line3Parts.push(meta.videoCodec);
    if (meta.audioCodec) line3Parts.push(meta.audioCodec);
    if (meta.audioType) line3Parts.push(meta.audioType);

    const lines = [
        line1Parts.filter(Boolean).join(' • '),
        line2Parts.filter(Boolean).join(' • '),
        line3Parts.filter(Boolean).join(' • ')
    ].filter(Boolean);

    const language = languages.length > 0
        ? languages.join(', ')
        : (meta.audioType || '');

    return {
        name,
        title: lines.join('\n'),
        quality,
        language
    };
}
