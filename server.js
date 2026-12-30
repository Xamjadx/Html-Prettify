const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;

const ADSENSE_CLIENT_ID = (process.env.ADSENSE_CLIENT_ID || '').trim();
const ADSENSE_SLOT_TOP = (process.env.ADSENSE_SLOT_TOP || '').trim();
const ADSENSE_SLOT_MID = (process.env.ADSENSE_SLOT_MID || '').trim();
const ADSENSE_SLOT_BOTTOM = (process.env.ADSENSE_SLOT_BOTTOM || '').trim();

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8'
};

const CLEAN_ROUTES = {
    '/': 'index.html',
    '/about': 'about.html',
    '/privacy': 'privacy.html',
    '/terms': 'terms.html',
    '/contact': 'contact.html'
};

const ALLOWED_STATIC_PREFIXES = ['/css/', '/js/'];
const ALLOWED_ROOT_FILES = new Set([
    'index.html',
    'about.html',
    'privacy.html',
    'terms.html',
    'contact.html'
]);

function getBaseUrl(req) {
    const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
    const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost:8080').split(',')[0].trim();
    return `${proto}://${host}`;
}

function buildAdSenseHeadSnippet() {
    const cfg = {
        clientId: ADSENSE_CLIENT_ID,
        slotTop: ADSENSE_SLOT_TOP,
        slotMid: ADSENSE_SLOT_MID,
        slotBottom: ADSENSE_SLOT_BOTTOM
    };
    const parts = [`<script>window.__ADSENSE_CONFIG__=${JSON.stringify(cfg)};</script>`];
    if (ADSENSE_CLIENT_ID.startsWith('ca-pub-')) {
        const safeId = ADSENSE_CLIENT_ID.replace(/[^a-zA-Z0-9-]/g, '');
        parts.unshift(
            `<meta name="google-adsense-account" content="${safeId}">`,
            `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${safeId}" crossorigin="anonymous" data-adsense-loader="true"></script>`
        );
    }
    return parts.join('\n    ');
}

function sendResponse(req, res, statusCode, contentType, bodyBuffer, cacheControl) {
    const headers = {
        'Content-Type': contentType,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Cache-Control': cacheControl || 'public, max-age=300'
    };

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (bodyBuffer.length > 1024 && /\bgzip\b/.test(acceptEncoding)) {
        zlib.gzip(bodyBuffer, (err, zipped) => {
            if (err) {
                res.writeHead(statusCode, headers);
                res.end(bodyBuffer);
                return;
            }
            headers['Content-Encoding'] = 'gzip';
            headers['Vary'] = 'Accept-Encoding';
            res.writeHead(statusCode, headers);
            res.end(zipped);
        });
    } else {
        res.writeHead(statusCode, headers);
        res.end(bodyBuffer);
    }
}

const server = http.createServer((req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
    }

    const urlObj = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(urlObj.pathname);

    if (pathname === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('ok');
        return;
    }

    if (pathname === '/favicon.ico') {
        const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#161b22"/><path d="M11 10L5 16l6 6M21 10l6 6-6 6M18 8l-4 16" stroke="#2f81f7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
        sendResponse(req, res, 200, 'image/svg+xml', Buffer.from(svgIcon, 'utf8'), 'public, max-age=86400');
        return;
    }

    // Dynamic /ads.txt
    if (pathname === '/ads.txt') {
        let content;
        if (ADSENSE_CLIENT_ID.startsWith('ca-pub-')) {
            const pubId = ADSENSE_CLIENT_ID.replace(/^ca-/, '').replace(/[^a-zA-Z0-9-]/g, '');
            content = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;
        } else {
            try {
                content = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8');
            } catch {
                content = '# Configure ADSENSE_CLIENT_ID (ca-pub-XXXXXXXXXXXXXXXX) to publish your Google AdSense ads.txt record.\n';
            }
        }
        sendResponse(req, res, 200, 'text/plain; charset=utf-8', Buffer.from(content, 'utf8'), 'public, max-age=300');
        return;
    }

    // Dynamic /robots.txt (explicitly welcomes Mediapartners-Google for AdSense)
    if (pathname === '/robots.txt') {
        const base = getBaseUrl(req);
        const content = [
            'User-agent: Mediapartners-Google',
            'Allow: /',
            '',
            'User-agent: *',
            'Allow: /',
            '',
            `Sitemap: ${base}/sitemap.xml`,
            ''
        ].join('\n');
        sendResponse(req, res, 200, 'text/plain; charset=utf-8', Buffer.from(content, 'utf8'), 'public, max-age=3600');
        return;
    }

    // Dynamic /sitemap.xml
    if (pathname === '/sitemap.xml') {
        const base = getBaseUrl(req);
        const pages = [
            { loc: '/', priority: '1.0', freq: 'weekly' },
            { loc: '/about.html', priority: '0.7', freq: 'monthly' },
            { loc: '/privacy.html', priority: '0.6', freq: 'monthly' },
            { loc: '/terms.html', priority: '0.5', freq: 'monthly' },
            { loc: '/contact.html', priority: '0.6', freq: 'monthly' }
        ];
        const xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...pages.map(
                (p) =>
                    `  <url><loc>${base}${p.loc}</loc><changefreq>${p.freq}</changefreq><priority>${p.priority}</priority></url>`
            ),
            '</urlset>'
        ].join('\n');
        sendResponse(req, res, 200, 'application/xml; charset=utf-8', Buffer.from(xml, 'utf8'), 'public, max-age=3600');
        return;
    }

    // Resolve static file safely
    let relPath = CLEAN_ROUTES[pathname] || pathname.replace(/^\/+/, '');
    const normalized = path.posix.normalize('/' + relPath);
    const isAllowedAsset =
        ALLOWED_ROOT_FILES.has(normalized.slice(1)) ||
        ALLOWED_STATIC_PREFIXES.some((prefix) => normalized.startsWith(prefix));

    if (!isAllowedAsset) {
        sendResponse(req, res, 404, 'text/plain; charset=utf-8', Buffer.from('Not Found'), 'no-cache');
        return;
    }

    const fullPath = path.join(ROOT, normalized);
    fs.readFile(fullPath, (err, data) => {
        if (err) {
            sendResponse(req, res, 404, 'text/plain; charset=utf-8', Buffer.from('Not Found'), 'no-cache');
            return;
        }

        const ext = path.extname(fullPath).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';

        if (ext === '.html') {
            const html = data.toString('utf8').replace('<!-- ADSENSE_HEAD_PLACEHOLDER -->', buildAdSenseHeadSnippet());
            sendResponse(req, res, 200, mime, Buffer.from(html, 'utf8'), 'public, max-age=120');
            return;
        }

        sendResponse(req, res, 200, mime, data, 'public, max-age=86400');
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`HTML Prettify Studio listening on http://0.0.0.0:${PORT}`);
});
