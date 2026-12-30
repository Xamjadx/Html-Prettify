/* ==========================================================================
   Multi-Language Sandboxed Runners & Output Renderers
   ========================================================================== */
window.AppRunners = (() => {
    let runCounter = 0;
    let activeRunId = 0;
    let onConsoleEvent = () => {};

    // Lazy-loaded external runtimes
    let pyodidePromise = null;
    let sqlJsPromise = null;
    let tsPromise = null;

    // Cached state for toggle views
    let lastMarkdownHtml = '';
    let lastCompiledTs = '';
    let svgZoom = 100;
    let svgBgModes = ['checker', 'dark', 'light'];
    let svgBgIndex = 0;

    // Hidden sandboxed runner iframe for pure JS/TS console execution
    let jsRunnerFrame = null;

    function init(consoleCallback) {
        onConsoleEvent = consoleCallback;
        window.addEventListener('message', (event) => {
            const data = event.data;
            if (!data || data.source !== 'prettify-sandbox') return;
            if (data.runId !== activeRunId) return;
            onConsoleEvent(data);
        });
    }

    function nextRunId() {
        runCounter += 1;
        activeRunId = runCounter;
        return activeRunId;
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function buildConsoleBridgeScript(runId) {
        return `<script>(function(){
var RID=${runId};
var t0=performance.now();
function fmt(v,depth){
  depth=depth||0;
  if(v===null)return 'null';
  if(v===undefined)return 'undefined';
  var tp=typeof v;
  if(tp==='string')return depth>0?JSON.stringify(v):v;
  if(tp==='number'||tp==='boolean'||tp==='bigint')return String(v);
  if(tp==='function')return '[Function'+(v.name?' '+v.name:'')+']';
  if(v instanceof Error)return v.stack||v.name+': '+v.message;
  if(depth>3)return '[Object]';
  try{
    var seen=new WeakSet();
    return JSON.stringify(v,function(k,val){
      if(typeof val==='object'&&val!==null){
        if(seen.has(val))return '[Circular]';
        seen.add(val);
      }
      if(typeof val==='function')return '[Function]';
      return val;
    },2);
  }catch(e){return String(v);}
}
function send(level,args){
  try{
    parent.postMessage({
      source:'prettify-sandbox',
      runId:RID,
      level:level,
      elapsed:Math.round((performance.now()-t0)*10)/10,
      text:Array.prototype.slice.call(args).map(function(a){return fmt(a,0);}).join(' ')
    },'*');
  }catch(e){}
}
['log','info','warn','error'].forEach(function(lvl){
  var orig=console[lvl];
  console[lvl]=function(){
    send(lvl,arguments);
    if(orig)try{orig.apply(console,arguments);}catch(e){}
  };
});
console.clear=function(){
  try{parent.postMessage({source:'prettify-sandbox',runId:RID,level:'clear'},'*');}catch(e){}
};
window.addEventListener('error',function(ev){
  var loc=ev.lineno?' (line '+ev.lineno+')':'';
  send('error',[(ev.message||'Runtime error')+loc]);
});
window.addEventListener('unhandledrejection',function(ev){
  var reason=ev.reason;
  send('error',['Unhandled Promise Rejection: '+fmt(reason,0)]);
});
})();<` + `/script>`;
    }

    function injectBridgeIntoHtml(html, runId) {
        const bridge = buildConsoleBridgeScript(runId);
        if (/<head(\s[^>]*)?>/i.test(html)) {
            return html.replace(/<head(\s[^>]*)?>/i, (m) => m + '\n' + bridge);
        }
        if (/<html(\s[^>]*)?>/i.test(html)) {
            return html.replace(/<html(\s[^>]*)?>/i, (m) => m + '\n<head>' + bridge + '</head>');
        }
        return bridge + '\n' + html;
    }

    function loadScriptOnce(url) {
        return new Promise((resolve, reject) => {
            const existing = document.querySelector(`script[src="${url}"]`);
            if (existing && existing.dataset.loaded === 'true') {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = url;
            script.async = true;
            script.onload = () => {
                script.dataset.loaded = 'true';
                resolve();
            };
            script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
            document.head.appendChild(script);
        });
    }

    // -----------------------------------------------------------------------
    // 1. HTML & Web Studio & CSS (Sandboxed Iframe)
    // -----------------------------------------------------------------------

    function runHtml(frame, htmlCode) {
        const runId = nextRunId();
        frame.srcdoc = injectBridgeIntoHtml(htmlCode, runId);
        return runId;
    }

    function runWebBundle(frame, files) {
        const safeJs = (files.js || '').replace(/<\/script>/gi, '<\\/script>');
        const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${files.css || ''}</style>
</head>
<body>
${files.html || ''}
<script>${safeJs}<` + `/script>
</body>
</html>`;
        return runHtml(frame, doc);
    }

    function runCssPlayground(frame, cssCode) {
        const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
* { box-sizing: border-box; }
body { margin: 0; }
${cssCode || ''}
</style>
</head>
<body>
<div class="stage-canvas">
    <article class="demo-card">
        <span class="demo-badge">CSS Playground</span>
        <h2>Live Style Preview</h2>
        <p>Edit the stylesheet on the left to restyle this card, typography, spacing, and interactive buttons in real time.</p>
        <div class="demo-actions">
            <button type="button" class="demo-btn demo-btn-primary">Primary Action</button>
            <button type="button" class="demo-btn demo-btn-secondary">Secondary</button>
        </div>
    </article>
</div>
</body>
</html>`;
        return runHtml(frame, doc);
    }

    // -----------------------------------------------------------------------
    // 2. JavaScript Isolated Sandboxed Runner
    // -----------------------------------------------------------------------

    function ensureJsRunnerFrame() {
        if (!jsRunnerFrame) {
            jsRunnerFrame = document.createElement('iframe');
            jsRunnerFrame.setAttribute('sandbox', 'allow-scripts');
            jsRunnerFrame.style.display = 'none';
            jsRunnerFrame.setAttribute('aria-hidden', 'true');
            document.body.appendChild(jsRunnerFrame);
        }
        return jsRunnerFrame;
    }

    function runJavaScript(code) {
        const runId = nextRunId();
        const frame = ensureJsRunnerFrame();
        const safeCode = (code || '').replace(/<\/script>/gi, '<\\/script>');
        const doc = `<!DOCTYPE html><html><head>${buildConsoleBridgeScript(runId)}</head><body>
<script>
try {
${safeCode}
} catch (err) {
    console.error(err && err.stack ? err.stack : String(err));
}
parent.postMessage({ source: 'prettify-sandbox', runId: ${runId}, level: 'done' }, '*');
<` + `/script></body></html>`;
        frame.srcdoc = doc;
        return runId;
    }

    // -----------------------------------------------------------------------
    // 3. TypeScript Transpiler & Runner
    // -----------------------------------------------------------------------

    async function ensureTypeScript(setStatus) {
        if (window.ts) return window.ts;
        if (!tsPromise) {
            setStatus('loading', window.AppI18n.t('loadingTs'));
            tsPromise = loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/typescript/5.5.4/typescript.min.js')
                .then(() => {
                    if (!window.ts) throw new Error('TypeScript compiler failed to initialize.');
                    return window.ts;
                })
                .catch((err) => {
                    tsPromise = null;
                    throw err;
                });
        }
        return tsPromise;
    }

    async function runTypeScript(code, setStatus) {
        const ts = await ensureTypeScript(setStatus);
        setStatus('ready', 'TypeScript ' + ts.version);

        const result = ts.transpileModule(code || '', {
            compilerOptions: {
                target: ts.ScriptTarget.ES2020,
                module: ts.ModuleKind.None,
                strict: false
            },
            reportDiagnostics: true
        });

        lastCompiledTs = result.outputText || '';

        const diagnostics = (result.diagnostics || []).map((d) => {
            const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
            return `TS${d.code}: ${msg}`;
        });

        const runId = runJavaScript(lastCompiledTs);
        return { runId, compiledJs: lastCompiledTs, diagnostics };
    }

    function getLastCompiledTs() {
        return lastCompiledTs;
    }

    // -----------------------------------------------------------------------
    // 4. Python 3 Runner (Pyodide WebAssembly)
    // -----------------------------------------------------------------------

    async function ensurePyodide(setStatus) {
        if (!pyodidePromise) {
            setStatus('loading', window.AppI18n.t('loadingPyodide'));
            pyodidePromise = loadScriptOnce('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js')
                .then(async () => {
                    if (typeof window.loadPyodide !== 'function') {
                        throw new Error('Pyodide loader not available.');
                    }
                    return window.loadPyodide({
                        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
                    });
                })
                .catch((err) => {
                    pyodidePromise = null;
                    throw err;
                });
        }
        return pyodidePromise;
    }

    async function runPython(code, setStatus, onLine) {
        const runId = nextRunId();
        const pyodide = await ensurePyodide(setStatus);
        setStatus('ready', 'Python 3 (Pyodide)');

        const t0 = performance.now();
        pyodide.setStdout({
            batched: (text) => {
                if (activeRunId === runId) onLine('log', text);
            }
        });
        pyodide.setStderr({
            batched: (text) => {
                if (activeRunId === runId) onLine('error', text);
            }
        });

        try {
            // Run inside an isolated fresh dict namespace per execution
            const globals = pyodide.globals.get('dict')();
            await pyodide.runPythonAsync(code || '', { globals });
            globals.destroy();
            const elapsed = Math.round((performance.now() - t0) * 10) / 10;
            return { ok: true, elapsed };
        } catch (err) {
            const elapsed = Math.round((performance.now() - t0) * 10) / 10;
            onLine('error', err && err.message ? err.message : String(err));
            return { ok: false, elapsed };
        }
    }

    // -----------------------------------------------------------------------
    // 5. SQL Runner (SQLite via sql.js WebAssembly)
    // -----------------------------------------------------------------------

    async function ensureSqlJs(setStatus) {
        if (!sqlJsPromise) {
            setStatus('loading', window.AppI18n.t('loadingSql'));
            sqlJsPromise = loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js')
                .then(async () => {
                    if (typeof window.initSqlJs !== 'function') {
                        throw new Error('sql.js failed to load.');
                    }
                    return window.initSqlJs({
                        locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
                    });
                })
                .catch((err) => {
                    sqlJsPromise = null;
                    throw err;
                });
        }
        return sqlJsPromise;
    }

    async function runSql(code, container, setStatus) {
        nextRunId();
        const SQL = await ensureSqlJs(setStatus);
        setStatus('ready', 'SQLite 3 (WASM)');

        const t0 = performance.now();
        const db = new SQL.Database();
        try {
            const results = db.exec(code || '');
            const elapsed = Math.round((performance.now() - t0) * 10) / 10;

            if (!results.length) {
                container.innerHTML = `<div class="terminal-banner"><span>${escapeHtml(window.AppI18n.t('sqlNoRows'))}</span><span class="exec-time">${elapsed} ms</span></div>`;
                return { ok: true, elapsed };
            }

            const html = results
                .map((res, idx) => {
                    const thead = res.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('');
                    const tbody = res.values
                        .map(
                            (row) =>
                                '<tr>' +
                                row
                                    .map((cell) =>
                                        cell === null
                                            ? '<td class="json-null">NULL</td>'
                                            : `<td>${escapeHtml(cell)}</td>`
                                    )
                                    .join('') +
                                '</tr>'
                        )
                        .join('');
                    return `<div class="sql-result-card">
                        <div class="sql-result-header">
                            <span>Result Set #${idx + 1}</span>
                            <span>${res.values.length} rows · ${res.columns.length} cols</span>
                        </div>
                        <div class="sql-table-wrap">
                            <table class="sql-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>
                        </div>
                    </div>`;
                })
                .join('');

            container.innerHTML = `<div class="terminal-banner"><span>SQLite executed ${results.length} result set(s)</span><span class="exec-time">${elapsed} ms</span></div><div class="sql-results">${html}</div>`;
            return { ok: true, elapsed };
        } catch (err) {
            container.innerHTML = `<div class="stage-error">${escapeHtml(err.message || String(err))}</div>`;
            setStatus('error', window.AppI18n.t('runtimeError'));
            return { ok: false, elapsed: 0 };
        } finally {
            db.close();
        }
    }

    // -----------------------------------------------------------------------
    // 6. Markdown Previewer (GFM + DOMPurify)
    // -----------------------------------------------------------------------

    function renderMarkdown(code, container, viewMode = 'rendered') {
        nextRunId();
        let rawHtml = '';
        if (window.marked && typeof window.marked.parse === 'function') {
            rawHtml = window.marked.parse(code || '', { gfm: true, breaks: false });
        } else {
            rawHtml = `<pre>${escapeHtml(code || '')}</pre>`;
        }

        const cleanHtml = window.DOMPurify ? window.DOMPurify.sanitize(rawHtml) : rawHtml;
        lastMarkdownHtml = cleanHtml;

        if (viewMode === 'html') {
            container.innerHTML = `<pre class="code-output-block">${escapeHtml(cleanHtml)}</pre>`;
        } else {
            container.innerHTML = `<article class="md-preview">${cleanHtml}</article>`;
            // Ensure rendered links open safely in a new tab
            container.querySelectorAll('a[href]').forEach((a) => {
                a.setAttribute('target', '_blank');
                a.setAttribute('rel', 'noopener noreferrer');
            });
        }
    }

    function getLastMarkdownHtml() {
        return lastMarkdownHtml;
    }

    // -----------------------------------------------------------------------
    // 7. JSON Validator & Interactive Collapsible Tree Inspector
    // -----------------------------------------------------------------------

    function measureJsonStats(val, depth = 1) {
        if (val === null || typeof val !== 'object') {
            return { nodes: 1, maxDepth: depth };
        }
        const entries = Array.isArray(val) ? val : Object.values(val);
        let nodes = 1;
        let maxDepth = depth;
        for (const item of entries) {
            const sub = measureJsonStats(item, depth + 1);
            nodes += sub.nodes;
            if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
        }
        return { nodes, maxDepth };
    }

    function buildJsonTreeNode(key, value, isRoot = false) {
        const wrapper = document.createElement('div');
        wrapper.className = isRoot ? 'json-node json-node-root' : 'json-node';

        const keyPrefix = key !== null ? `<span class="json-key">"${escapeHtml(key)}"</span>: ` : '';

        if (value === null) {
            wrapper.innerHTML = `${keyPrefix}<span class="json-null">null</span>`;
            return wrapper;
        }

        if (typeof value !== 'object') {
            let cls = 'json-string';
            let formatted = JSON.stringify(value);
            if (typeof value === 'number') cls = 'json-number';
            else if (typeof value === 'boolean') cls = 'json-bool';
            wrapper.innerHTML = `${keyPrefix}<span class="${cls}">${escapeHtml(formatted)}</span>`;
            return wrapper;
        }

        const isArr = Array.isArray(value);
        const entries = isArr ? value.map((v, i) => [i, v]) : Object.entries(value);
        const openBracket = isArr ? '[' : '{';
        const closeBracket = isArr ? ']' : '}';

        const header = document.createElement('div');
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'json-toggle';
        toggleBtn.textContent = '▾';
        toggleBtn.setAttribute('aria-expanded', 'true');

        const labelSpan = document.createElement('span');
        labelSpan.innerHTML = `${keyPrefix}${openBracket} <span class="json-meta">${entries.length} ${isArr ? 'items' : 'keys'}</span>`;

        header.appendChild(toggleBtn);
        header.appendChild(labelSpan);
        wrapper.appendChild(header);

        const childrenBox = document.createElement('div');
        entries.forEach(([k, v]) => {
            childrenBox.appendChild(buildJsonTreeNode(isArr ? null : k, v, false));
        });
        wrapper.appendChild(childrenBox);

        const closing = document.createElement('div');
        closing.textContent = closeBracket;
        wrapper.appendChild(closing);

        toggleBtn.addEventListener('click', () => {
            const collapsed = childrenBox.hidden;
            childrenBox.hidden = !collapsed;
            closing.hidden = !collapsed;
            toggleBtn.textContent = collapsed ? '▾' : '▸';
            toggleBtn.setAttribute('aria-expanded', String(collapsed));
        });

        return wrapper;
    }

    function renderJson(code, container) {
        nextRunId();
        if (!code || !code.trim()) {
            container.innerHTML = '';
            return { valid: true, message: '' };
        }
        try {
            const parsed = JSON.parse(code);
            const stats = measureJsonStats(parsed);
            const bytes = new Blob([code]).size;
            const rootType = Array.isArray(parsed) ? 'Array' : parsed === null ? 'null' : typeof parsed;

            container.innerHTML = '';
            const summary = document.createElement('div');
            summary.className = 'json-summary';
            summary.innerHTML = `
                <span class="stat-chip">Type: <strong>${rootType}</strong></span>
                <span class="stat-chip">Nodes: <strong>${stats.nodes}</strong></span>
                <span class="stat-chip">Max Depth: <strong>${stats.maxDepth}</strong></span>
                <span class="stat-chip">Size: <strong>${bytes} B</strong></span>
            `;

            const tree = document.createElement('div');
            tree.className = 'json-tree';
            tree.appendChild(buildJsonTreeNode(null, parsed, true));

            container.appendChild(summary);
            container.appendChild(tree);
            return { valid: true, message: window.AppI18n.t('validJson') };
        } catch (err) {
            container.innerHTML = `<div class="stage-error">${escapeHtml(err.message)}</div>`;
            return { valid: false, message: window.AppI18n.t('invalidJson') };
        }
    }

    // -----------------------------------------------------------------------
    // 8. SVG Vector Studio
    // -----------------------------------------------------------------------

    function renderSvg(code, container) {
        nextRunId();
        if (!code || !code.trim()) {
            container.innerHTML = '';
            return { valid: true, message: '' };
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(code, 'image/svg+xml');
        const parseErr = xmlDoc.querySelector('parsererror');
        const svgEl = xmlDoc.querySelector('svg');

        if (parseErr || !svgEl) {
            const errMsg = parseErr ? parseErr.textContent : 'Root <svg> element not found.';
            container.innerHTML = `<div class="stage-error">${escapeHtml(errMsg)}</div>`;
            return { valid: false, message: window.AppI18n.t('invalidSvg') };
        }

        const viewBox = svgEl.getAttribute('viewBox') || 'auto';
        const width = svgEl.getAttribute('width') || 'auto';
        const height = svgEl.getAttribute('height') || 'auto';
        const elements = svgEl.querySelectorAll('*').length;
        const cleanSvg = window.DOMPurify
            ? window.DOMPurify.sanitize(code, { USE_PROFILES: { svg: true, svgFilters: true } })
            : code;

        container.innerHTML = `
            <div class="svg-canvas-wrap">
                <div class="svg-meta-bar">
                    <span class="stat-chip">viewBox: <strong>${escapeHtml(viewBox)}</strong></span>
                    <span class="stat-chip">Size: <strong>${escapeHtml(width)} × ${escapeHtml(height)}</strong></span>
                    <span class="stat-chip">Nodes: <strong>${elements}</strong></span>
                </div>
                <div class="svg-stage-box" id="svgStageBox" data-bg="${svgBgModes[svgBgIndex]}">
                    <div class="svg-inner" id="svgInner" style="transform: scale(${svgZoom / 100})">${cleanSvg}</div>
                </div>
            </div>
        `;

        return { valid: true, message: window.AppI18n.t('validSvg') };
    }

    function adjustSvgZoom(delta) {
        svgZoom = Math.min(300, Math.max(25, svgZoom + delta));
        const inner = document.getElementById('svgInner');
        if (inner) inner.style.transform = `scale(${svgZoom / 100})`;
        return svgZoom;
    }

    function cycleSvgBg() {
        svgBgIndex = (svgBgIndex + 1) % svgBgModes.length;
        const box = document.getElementById('svgStageBox');
        if (box) box.setAttribute('data-bg', svgBgModes[svgBgIndex]);
        return svgBgModes[svgBgIndex];
    }

    return {
        init,
        runHtml,
        runWebBundle,
        runCssPlayground,
        runJavaScript,
        runTypeScript,
        runPython,
        runSql,
        renderMarkdown,
        renderJson,
        renderSvg,
        getLastMarkdownHtml,
        getLastCompiledTs,
        adjustSvgZoom,
        cycleSvgBg,
        escapeHtml
    };
})();
