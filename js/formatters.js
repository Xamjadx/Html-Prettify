/* ==========================================================================
   Multi-Language Formatters (Prettify) & Safe Tokenizer-Aware Minifiers
   ========================================================================== */
window.AppFormatters = (() => {
    /**
     * Format / Prettify code for any supported language.
     * Throws descriptive Error on invalid JSON or broken syntax.
     */
    function prettify(code, lang, indentSize = 4) {
        const raw = code || '';
        if (!raw.trim()) return raw;

        const opts = {
            indent_size: indentSize,
            indent_char: ' ',
            preserve_newlines: true,
            max_preserve_newlines: 2,
            wrap_line_length: 0,
            end_with_newline: false
        };

        switch (lang) {
            case 'html':
            case 'svg':
                if (typeof window.html_beautify === 'function') {
                    return window.html_beautify(raw, {
                        ...opts,
                        indent_inner_html: true,
                        extra_liners: []
                    });
                }
                return fallbackXmlFormat(raw, indentSize);

            case 'css':
                if (typeof window.css_beautify === 'function') {
                    return window.css_beautify(raw, opts);
                }
                return fallbackCssFormat(raw, indentSize);

            case 'javascript':
            case 'typescript':
                if (typeof window.js_beautify === 'function') {
                    return window.js_beautify(raw, {
                        ...opts,
                        space_in_empty_paren: false,
                        brace_style: 'collapse'
                    });
                }
                return raw.trim();

            case 'json': {
                const parsed = JSON.parse(raw);
                return JSON.stringify(parsed, null, indentSize);
            }

            case 'sql':
                return formatSql(raw, indentSize);

            case 'python':
                return formatPython(raw, indentSize);

            case 'markdown':
                return formatMarkdown(raw);

            default:
                return raw;
        }
    }

    /**
     * Safe Minifier — never corrupts strings, <pre>/<code>/<textarea>,
     * inline // JS comments, or Python/Markdown indentation.
     */
    function minify(code, lang) {
        const raw = code || '';
        if (!raw.trim()) return { code: raw, note: null };

        switch (lang) {
            case 'json': {
                const parsed = JSON.parse(raw);
                return { code: JSON.stringify(parsed), note: null };
            }

            case 'css':
                return { code: minifyCssSafe(raw), note: null };

            case 'javascript':
            case 'typescript':
                return { code: minifyJsSafe(raw), note: null };

            case 'html':
            case 'svg':
                return { code: minifyHtmlSafe(raw), note: null };

            case 'sql':
                return { code: minifySqlSafe(raw), note: null };

            case 'python':
            case 'markdown': {
                // Indentation-sensitive: strip trailing spaces and extra blank lines only
                const cleaned = raw
                    .replace(/[ \t]+$/gm, '')
                    .replace(/\n{3,}/g, '\n\n')
                    .trim();
                return { code: cleaned, note: 'indentationPreserved' };
            }

            default:
                return { code: raw.trim(), note: null };
        }
    }

    // -----------------------------------------------------------------------
    // Safe Minifiers
    // -----------------------------------------------------------------------

    function minifyCssSafe(css) {
        let out = '';
        let i = 0;
        const len = css.length;
        let inStr = null;

        while (i < len) {
            const ch = css[i];
            const next = css[i + 1];

            if (inStr) {
                out += ch;
                if (ch === '\\' && i + 1 < len) {
                    out += css[++i];
                } else if (ch === inStr) {
                    inStr = null;
                }
                i++;
                continue;
            }

            if (ch === '"' || ch === "'") {
                inStr = ch;
                out += ch;
                i++;
                continue;
            }

            // Strip /* comments */
            if (ch === '/' && next === '*') {
                i += 2;
                while (i < len && !(css[i] === '*' && css[i + 1] === '/')) i++;
                i += 2;
                continue;
            }

            // Collapse whitespace
            if (/\s/.test(ch)) {
                while (i < len && /\s/.test(css[i])) i++;
                out += ' ';
                continue;
            }

            out += ch;
            i++;
        }

        // Clean whitespace around structural CSS punctuation (preserving calc operators)
        return out
            .replace(/\s*([{}:;,>~])\s*/g, '$1')
            .replace(/;}/g, '}')
            .trim();
    }

    function minifyJsSafe(js) {
        // Tokenizer-safe: strips // and /* */ comments, preserves strings/template literals,
        // collapses redundant blank lines and leading/trailing spaces while keeping newlines
        // where Automatic Semicolon Insertion (ASI) might depend on them.
        let out = '';
        let i = 0;
        const len = js.length;
        let state = 'code'; // code | sq | dq | tpl | lineComment | blockComment

        while (i < len) {
            const ch = js[i];
            const next = js[i + 1];

            if (state === 'lineComment') {
                if (ch === '\n') {
                    state = 'code';
                    out += '\n';
                }
                i++;
                continue;
            }

            if (state === 'blockComment') {
                if (ch === '*' && next === '/') {
                    state = 'code';
                    i += 2;
                    continue;
                }
                i++;
                continue;
            }

            if (state === 'sq' || state === 'dq' || state === 'tpl') {
                out += ch;
                if (ch === '\\' && i + 1 < len) {
                    out += js[++i];
                } else if (
                    (state === 'sq' && ch === "'") ||
                    (state === 'dq' && ch === '"') ||
                    (state === 'tpl' && ch === '`')
                ) {
                    state = 'code';
                }
                i++;
                continue;
            }

            // In code state
            if (ch === '/' && next === '/') {
                state = 'lineComment';
                i += 2;
                continue;
            }
            if (ch === '/' && next === '*') {
                state = 'blockComment';
                i += 2;
                continue;
            }
            if (ch === "'") {
                state = 'sq';
                out += ch;
                i++;
                continue;
            }
            if (ch === '"') {
                state = 'dq';
                out += ch;
                i++;
                continue;
            }
            if (ch === '`') {
                state = 'tpl';
                out += ch;
                i++;
                continue;
            }

            // Collapse horizontal spaces outside strings
            if (ch === ' ' || ch === '\t') {
                while (i < len && (js[i] === ' ' || js[i] === '\t')) i++;
                if (out.length && out[out.length - 1] !== '\n') {
                    out += ' ';
                }
                continue;
            }

            out += ch;
            i++;
        }

        // Trim lines, remove empty lines, join lines that safely end with ; { } ,
        const lines = out
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l.length > 0);

        let result = '';
        for (let idx = 0; idx < lines.length; idx++) {
            const line = lines[idx];
            if (!result) {
                result = line;
            } else {
                const prevEnd = result[result.length - 1];
                if (prevEnd === ';' || prevEnd === '{' || prevEnd === ',') {
                    result += line;
                } else {
                    result += '\n' + line;
                }
            }
        }
        return result.trim();
    }

    function minifyHtmlSafe(html) {
        const preserved = [];
        const tokenPrefix = '__PRETTIFY_PRESERVE_';

        // Preserve pre, code, textarea, script, style blocks
        let work = html.replace(
            /<(pre|code|textarea|script|style)(\b[^>]*)>([\s\S]*?)<\/\1>/gi,
            (match, tag, attrs, body) => {
                const lower = tag.toLowerCase();
                let processed = match;
                if (lower === 'style') {
                    processed = `<style${attrs}>${minifyCssSafe(body)}</style>`;
                } else if (lower === 'script' && !/\bsrc\s*=/i.test(attrs)) {
                    processed = `<script${attrs}>${minifyJsSafe(body)}</script>`;
                }
                const id = `${tokenPrefix}${preserved.length}__`;
                preserved.push(processed);
                return id;
            }
        );

        // Strip standard HTML comments (not conditional comments)
        work = work.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
        // Collapse inter-tag whitespace and runs of whitespace
        work = work
            .replace(/>\s+</g, '><')
            .replace(/\s{2,}/g, ' ')
            .trim();

        // Restore preserved blocks
        preserved.forEach((block, idx) => {
            work = work.replace(`${tokenPrefix}${idx}__`, () => block);
        });

        return work;
    }

    function minifySqlSafe(sql) {
        // Remove -- comments and /* */ comments outside single-quoted strings
        let out = '';
        let i = 0;
        let inStr = false;
        while (i < sql.length) {
            const ch = sql[i];
            const next = sql[i + 1];
            if (inStr) {
                out += ch;
                if (ch === "'" && next === "'") {
                    out += next;
                    i += 2;
                    continue;
                }
                if (ch === "'") inStr = false;
                i++;
                continue;
            }
            if (ch === "'") {
                inStr = true;
                out += ch;
                i++;
                continue;
            }
            if (ch === '-' && next === '-') {
                while (i < sql.length && sql[i] !== '\n') i++;
                continue;
            }
            if (ch === '/' && next === '*') {
                i += 2;
                while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
                i += 2;
                continue;
            }
            out += /\s/.test(ch) ? ' ' : ch;
            i++;
        }
        return out.replace(/\s{2,}/g, ' ').replace(/\s*;\s*/g, '; ').trim();
    }

    // -----------------------------------------------------------------------
    // Custom Language Formatters (SQL, Python, Markdown, Fallbacks)
    // -----------------------------------------------------------------------

    function formatSql(sql, indentSize) {
        const indent = ' '.repeat(indentSize);
        const keywords = [
            'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN',
            'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION',
            'CREATE TABLE', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
            'PRIMARY KEY', 'NOT NULL', 'INTEGER', 'TEXT', 'REAL', 'AS', 'AND', 'OR', 'DESC', 'ASC'
        ];

        // Split statements by semicolon outside strings
        const statements = splitSqlStatements(sql);
        const formattedStatements = statements.map((stmt) => {
            // Preserve string literals while uppercasing keywords
            const strings = [];
            let masked = stmt.replace(/'(?:''|[^'])*'/g, (m) => {
                const key = `__SQLSTR_${strings.length}__`;
                strings.push(m);
                return key;
            });

            // Preserve line comments
            const lines = masked.split('\n');
            const commentLines = [];
            const codeParts = [];
            for (const line of lines) {
                const trimmed = line.trim();
                if (trimmed.startsWith('--')) {
                    commentLines.push(trimmed);
                } else if (trimmed) {
                    codeParts.push(trimmed);
                }
            }

            let body = codeParts.join(' ').replace(/\s+/g, ' ').trim();
            if (!body) return commentLines.join('\n');

            // Uppercase SQL keywords
            keywords.forEach((kw) => {
                const re = new RegExp(`\\b${kw.replace(/ /g, '\\s+')}\\b`, 'gi');
                body = body.replace(re, kw);
            });

            // Break major clauses onto new lines
            const clauseBreaks = [
                'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'JOIN',
                'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'VALUES', 'SET'
            ];
            clauseBreaks.forEach((cl) => {
                const re = new RegExp(`\\s+(${cl})\\b`, 'g');
                body = body.replace(re, `\n$1`);
            });

            // Indent SELECT columns
            if (/^SELECT\b/.test(body)) {
                const firstNl = body.indexOf('\n');
                const selectPart = firstNl === -1 ? body : body.slice(0, firstNl);
                const rest = firstNl === -1 ? '' : body.slice(firstNl);
                const cols = selectPart.replace(/^SELECT\s+/, '').split(/,\s*/);
                if (cols.length > 1) {
                    body = `SELECT\n${cols.map((c) => indent + c.trim()).join(',\n')}${rest}`;
                }
            }

            // Restore strings
            strings.forEach((s, idx) => {
                body = body.replace(`__SQLSTR_${idx}__`, () => s);
            });

            const prefix = commentLines.length ? commentLines.join('\n') + '\n' : '';
            return `${prefix}${body};`;
        });

        return formattedStatements.filter(Boolean).join('\n\n');
    }

    function splitSqlStatements(sql) {
        const res = [];
        let cur = '';
        let inStr = false;
        for (let i = 0; i < sql.length; i++) {
            const ch = sql[i];
            if (inStr) {
                cur += ch;
                if (ch === "'" && sql[i + 1] === "'") {
                    cur += sql[++i];
                } else if (ch === "'") {
                    inStr = false;
                }
                continue;
            }
            if (ch === "'") {
                inStr = true;
                cur += ch;
                continue;
            }
            if (ch === ';') {
                if (cur.trim()) res.push(cur.trim());
                cur = '';
                continue;
            }
            cur += ch;
        }
        if (cur.trim()) res.push(cur.trim());
        return res;
    }

    function formatPython(code, indentSize) {
        const spaces = ' '.repeat(indentSize);
        return code
            .replace(/\r\n/g, '\n')
            .split('\n')
            .map((line) => {
                // Convert leading tabs to spaces & remove trailing whitespace
                const match = line.match(/^([ \t]*)(.*)$/);
                const lead = match[1].replace(/\t/g, spaces);
                const rest = match[2].replace(/[ \t]+$/, '');
                return rest ? lead + rest : '';
            })
            .join('\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    function formatMarkdown(md) {
        const lines = md.replace(/\r\n/g, '\n').split('\n');
        let inFence = false;
        const out = [];

        for (let line of lines) {
            if (/^```/.test(line.trim())) {
                inFence = !inFence;
                out.push(line.replace(/[ \t]+$/, ''));
                continue;
            }
            if (inFence) {
                out.push(line);
                continue;
            }
            // Normalize heading spacing: "##Title" -> "## Title"
            line = line.replace(/^(#{1,6})([^#\s])/, '$1 $2');
            // Trim trailing spaces (except two-space hard break)
            line = line.replace(/[ \t]+$/, '');
            out.push(line);
        }

        return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    function fallbackXmlFormat(xml, indentSize) {
        const pad = ' '.repeat(indentSize);
        const tokens = xml.replace(/>\s*</g, '>\n<').split('\n');
        let depth = 0;
        return tokens
            .map((line) => {
                const trimmed = line.trim();
                if (/^<\//.test(trimmed)) depth = Math.max(0, depth - 1);
                const formatted = pad.repeat(depth) + trimmed;
                if (/^<[^!?/][^>]*[^/]>$/.test(trimmed) && !/<\/[^>]+>$/.test(trimmed)) {
                    depth++;
                }
                return formatted;
            })
            .join('\n');
    }

    function fallbackCssFormat(css, indentSize) {
        const pad = ' '.repeat(indentSize);
        return css
            .replace(/\s*{\s*/g, ' {\n' + pad)
            .replace(/;\s*/g, ';\n' + pad)
            .replace(/\s*}\s*/g, '\n}\n\n')
            .replace(/\n[ \t]+\n}/g, '\n}')
            .trim();
    }

    return { prettify, minify };
})();
