/* ==========================================================================
   HTML Prettify Studio — Main Workbench Controller
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const I18n = window.AppI18n;
    const Examples = window.AppExamples;
    const Formatters = window.AppFormatters;
    const Runners = window.AppRunners;

    // -----------------------------------------------------------------------
    // DOM References
    // -----------------------------------------------------------------------
    const el = {
        workbench: document.getElementById('workbench'),
        workspace: document.getElementById('workspace'),
        editorPane: document.getElementById('editorPane'),
        outputPane: document.getElementById('outputPane'),
        resizer: document.getElementById('resizer'),
        editorMount: document.getElementById('editorMount'),
        codeTextarea: document.getElementById('codeEditor'),
        languageSelect: document.getElementById('languageSelect'),
        templateSelect: document.getElementById('templateSelect'),
        webTabs: document.getElementById('webTabs'),
        singleFileBadge: document.getElementById('singleFileBadge'),
        singleFileDot: document.getElementById('singleFileDot'),
        singleFileName: document.getElementById('singleFileName'),
        dropOverlay: document.getElementById('dropOverlay'),
        // Primary Actions
        runBtn: document.getElementById('runBtn'),
        formatBtn: document.getElementById('formatBtn'),
        minifyBtn: document.getElementById('minifyBtn'),
        clearBtn: document.getElementById('clearBtn'),
        copyBtn: document.getElementById('copyBtn'),
        importBtn: document.getElementById('importBtn'),
        fileInput: document.getElementById('fileInput'),
        downloadBtn: document.getElementById('downloadBtn'),
        shareBtn: document.getElementById('shareBtn'),
        // Settings & UI Controls
        settingsBtn: document.getElementById('settingsBtn'),
        settingsPopover: document.getElementById('settingsPopover'),
        autoRunToggle: document.getElementById('autoRunToggle'),
        wordWrapToggle: document.getElementById('wordWrapToggle'),
        indentSelect: document.getElementById('indentSelect'),
        fontSizeSelect: document.getElementById('fontSizeSelect'),
        layoutSelect: document.getElementById('layoutSelect'),
        shortcutsBtn: document.getElementById('shortcutsBtn'),
        uiLocaleSelect: document.getElementById('uiLocaleSelect'),
        themeToggle: document.getElementById('themeToggle'),
        mobileSwitcher: document.getElementById('mobileSwitcher'),
        // Output Panel
        outputPanelTitle: document.getElementById('outputPanelTitle'),
        runtimeBadge: document.getElementById('runtimeBadge'),
        viewportControls: document.getElementById('viewportControls'),
        markdownControls: document.getElementById('markdownControls'),
        tsControls: document.getElementById('tsControls'),
        svgControls: document.getElementById('svgControls'),
        svgZoomIn: document.getElementById('svgZoomIn'),
        svgZoomOut: document.getElementById('svgZoomOut'),
        svgZoomLabel: document.getElementById('svgZoomLabel'),
        svgBgToggle: document.getElementById('svgBgToggle'),
        toggleConsoleBtn: document.getElementById('toggleConsoleBtn'),
        consoleCount: document.getElementById('consoleCount'),
        fullscreenBtn: document.getElementById('fullscreenBtn'),
        iframeStage: document.getElementById('iframeStage'),
        previewFrame: document.getElementById('previewFrame'),
        richStage: document.getElementById('richStage'),
        consoleDrawer: document.getElementById('consoleDrawer'),
        consoleLogs: document.getElementById('consoleLogs'),
        execTime: document.getElementById('execTime'),
        clearConsoleBtn: document.getElementById('clearConsoleBtn'),
        closeConsoleBtn: document.getElementById('closeConsoleBtn'),
        // Status Bar
        statusCursor: document.getElementById('statusCursor'),
        statusLines: document.getElementById('statusLines'),
        statusSize: document.getElementById('statusSize'),
        statusValidation: document.getElementById('statusValidation'),
        statusLang: document.getElementById('statusLang'),
        statusAutoRun: document.getElementById('statusAutoRun'),
        // Modals & Toasts
        shortcutsModal: document.getElementById('shortcutsModal'),
        closeShortcutsBtn: document.getElementById('closeShortcutsBtn'),
        confirmModal: document.getElementById('confirmModal'),
        cancelConfirmX: document.getElementById('cancelConfirmX'),
        cancelConfirmBtn: document.getElementById('cancelConfirmBtn'),
        confirmClearBtn: document.getElementById('confirmClearBtn'),
        toastContainer: document.getElementById('toastContainer')
    };

    // -----------------------------------------------------------------------
    // Application State
    // -----------------------------------------------------------------------
    const STORAGE_KEY = 'html_prettify_studio_v2';

    const state = {
        lang: 'web',
        webTab: 'html',
        webFiles: { html: '', css: '', js: '' },
        buffers: {},
        markdownView: 'rendered',
        tsView: 'console',
        viewport: 'desktop',
        consoleOpen: false,
        consoleEntries: [],
        consoleErrors: 0,
        settings: {
            theme: 'dark',
            locale: 'en',
            autoRun: true,
            wordWrap: false,
            indentSize: 4,
            fontSize: 14,
            layout: 'horizontal'
        }
    };

    let editor = null; // CodeMirror instance (or null fallback)
    let suppressEditorChange = false;
    let debounceTimer = null;
    let saveTimer = null;

    // -----------------------------------------------------------------------
    // Editor Abstraction (CodeMirror 5 with clean Textarea fallback)
    // -----------------------------------------------------------------------
    function initEditor() {
        if (typeof window.CodeMirror === 'function') {
            editor = window.CodeMirror.fromTextArea(el.codeTextarea, {
                mode: 'htmlmixed',
                theme: 'prettify',
                lineNumbers: true,
                styleActiveLine: true,
                matchBrackets: true,
                autoCloseBrackets: true,
                autoCloseTags: true,
                foldGutter: true,
                gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
                indentUnit: state.settings.indentSize,
                tabSize: state.settings.indentSize,
                indentWithTabs: false,
                lineWrapping: state.settings.wordWrap,
                extraKeys: {
                    'Ctrl-Enter': () => runActiveCode(true),
                    'Cmd-Enter': () => runActiveCode(true),
                    'Shift-Ctrl-F': () => formatActiveCode(),
                    'Shift-Cmd-F': () => formatActiveCode(),
                    'Shift-Ctrl-M': () => minifyActiveCode(),
                    'Shift-Cmd-M': () => minifyActiveCode(),
                    'Ctrl-S': () => downloadActiveCode(),
                    'Cmd-S': () => downloadActiveCode(),
                    'Ctrl-/': 'toggleComment',
                    'Cmd-/': 'toggleComment',
                    Tab: (cm) => {
                        if (cm.somethingSelected()) {
                            cm.indentSelection('add');
                        } else {
                            cm.replaceSelection(' '.repeat(state.settings.indentSize), 'end');
                        }
                    },
                    'Shift-Tab': (cm) => cm.indentSelection('subtract')
                }
            });

            editor.on('change', handleEditorInput);
            editor.on('cursorActivity', updateStatusBar);
        } else {
            el.codeTextarea.addEventListener('input', handleEditorInput);
            el.codeTextarea.addEventListener('keyup', updateStatusBar);
            el.codeTextarea.addEventListener('click', updateStatusBar);
            el.codeTextarea.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    e.preventDefault();
                    const start = el.codeTextarea.selectionStart;
                    const end = el.codeTextarea.selectionEnd;
                    const pad = ' '.repeat(state.settings.indentSize);
                    el.codeTextarea.value =
                        el.codeTextarea.value.slice(0, start) + pad + el.codeTextarea.value.slice(end);
                    el.codeTextarea.selectionStart = el.codeTextarea.selectionEnd = start + pad.length;
                    handleEditorInput();
                }
            });
        }
    }

    function getEditorValue() {
        return editor ? editor.getValue() : el.codeTextarea.value;
    }

    function setEditorValue(val, preserveHistory = false) {
        suppressEditorChange = true;
        if (editor) {
            if (preserveHistory) {
                const cursor = editor.getCursor();
                const lastLine = editor.lastLine();
                const lastCh = editor.getLine(lastLine).length;
                editor.replaceRange(val, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh });
                editor.setCursor(cursor);
            } else {
                editor.setValue(val);
                editor.clearHistory();
            }
        } else {
            el.codeTextarea.value = val;
        }
        suppressEditorChange = false;
        updateStatusBar();
    }

    function setEditorMode(cmMode) {
        if (editor) {
            editor.setOption('mode', cmMode);
        }
    }

    function getActiveBufferLang() {
        if (state.lang === 'web') {
            return state.webTab === 'js' ? 'javascript' : state.webTab;
        }
        return state.lang;
    }

    function saveActiveBufferFromEditor() {
        const val = getEditorValue();
        if (state.lang === 'web') {
            state.webFiles[state.webTab] = val;
        } else {
            state.buffers[state.lang] = val;
        }
    }

    function loadActiveBufferToEditor() {
        if (state.lang === 'web') {
            const modeMap = { html: 'htmlmixed', css: 'css', js: 'javascript' };
            setEditorMode(modeMap[state.webTab]);
            setEditorValue(state.webFiles[state.webTab] || '');
        } else {
            const meta = Examples.getMeta(state.lang);
            setEditorMode(meta.cmMode);
            setEditorValue(state.buffers[state.lang] || '');
        }
    }

    // -----------------------------------------------------------------------
    // Persistence & URL Sharing
    // -----------------------------------------------------------------------
    function loadSavedState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed.settings) {
                Object.assign(state.settings, parsed.settings);
            }
            if (parsed.lang && Examples.LANG_META[parsed.lang]) {
                state.lang = parsed.lang;
            }
            if (parsed.webFiles) {
                state.webFiles = { ...state.webFiles, ...parsed.webFiles };
            }
            if (parsed.buffers) {
                state.buffers = { ...state.buffers, ...parsed.buffers };
            }
        } catch (err) {
            // Ignore malformed storage
        }
    }

    function schedulePersist() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify({
                        lang: state.lang,
                        webFiles: state.webFiles,
                        buffers: state.buffers,
                        settings: state.settings
                    })
                );
            } catch (err) {
                // Storage quota exceeded — ignore quietly
            }
        }, 400);
    }

    function loadFromShareHash() {
        const hash = window.location.hash || '';
        if (!hash.startsWith('#share=')) return false;
        try {
            const b64 = hash.slice('#share='.length);
            const jsonStr = decodeURIComponent(escape(atob(b64)));
            const payload = JSON.parse(jsonStr);
            if (payload && payload.lang && Examples.LANG_META[payload.lang]) {
                state.lang = payload.lang;
                if (payload.lang === 'web' && payload.webFiles) {
                    state.webFiles = {
                        html: payload.webFiles.html || '',
                        css: payload.webFiles.css || '',
                        js: payload.webFiles.js || ''
                    };
                } else if (typeof payload.code === 'string') {
                    state.buffers[payload.lang] = payload.code;
                }
                return true;
            }
        } catch (err) {
            // Invalid share hash
        }
        return false;
    }

    function ensureInitialCodeForLang(lang) {
        const templates = Examples.getTemplates(lang);
        if (!templates.length) return;
        const first = templates[0];
        if (lang === 'web') {
            if (!state.webFiles.html && !state.webFiles.css && !state.webFiles.js) {
                state.webFiles = { ...first.files };
            }
        } else if (typeof state.buffers[lang] !== 'string') {
            state.buffers[lang] = first.code;
        }
    }

    // -----------------------------------------------------------------------
    // UI Helpers (Toasts, Runtime Badge, Status Bar, Console)
    // -----------------------------------------------------------------------
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        el.toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.2s';
            setTimeout(() => toast.remove(), 220);
        }, 2600);
    }

    function setRuntimeBadge(status, text) {
        if (!text) {
            el.runtimeBadge.hidden = true;
            return;
        }
        el.runtimeBadge.hidden = false;
        el.runtimeBadge.className = `runtime-badge ${status || ''}`;
        el.runtimeBadge.textContent = text;
    }

    function formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    function updateStatusBar() {
        const val = getEditorValue();
        const lines = val ? val.split('\n').length : 1;
        const bytes = new Blob([val]).size;

        let lineNum = 1;
        let colNum = 1;
        if (editor) {
            const cur = editor.getCursor();
            lineNum = cur.line + 1;
            colNum = cur.ch + 1;
        }

        el.statusCursor.textContent = `Ln ${lineNum}, Col ${colNum}`;
        el.statusLines.textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}`;
        el.statusSize.textContent = formatBytes(bytes);

        const meta = Examples.getMeta(state.lang);
        el.statusLang.textContent = meta.label;
    }

    function clearConsole() {
        state.consoleEntries = [];
        state.consoleErrors = 0;
        el.execTime.textContent = '';
        renderConsoleDrawer();
    }

    function appendConsoleEntry(level, text, elapsed) {
        if (level === 'clear') {
            clearConsole();
            return;
        }
        if (level === 'done') {
            if (typeof elapsed === 'number') {
                el.execTime.textContent = `${elapsed} ms`;
            }
            return;
        }
        if (level === 'error') {
            state.consoleErrors += 1;
        }
        state.consoleEntries.push({ level, text: String(text) });
        if (typeof elapsed === 'number') {
            el.execTime.textContent = `${elapsed} ms`;
        }
        renderConsoleDrawer();

        // If terminal mode is active (JS / TS console / Python), mirror directly into richStage
        if (
            state.lang === 'javascript' ||
            state.lang === 'python' ||
            (state.lang === 'typescript' && state.tsView === 'console')
        ) {
            renderFullTerminal();
        }
    }

    function renderConsoleDrawer() {
        const count = state.consoleEntries.length;
        el.consoleCount.hidden = count === 0;
        el.consoleCount.textContent = String(count);
        el.consoleCount.classList.toggle('has-errors', state.consoleErrors > 0);

        if (!count) {
            el.consoleLogs.innerHTML = `<div class="log-empty">${Runners.escapeHtml(I18n.t('consoleEmpty'))}</div>`;
            return;
        }

        el.consoleLogs.innerHTML = state.consoleEntries
            .map(
                (entry) =>
                    `<div class="log-entry log-${Runners.escapeHtml(entry.level)}">
                        <span class="log-badge">${Runners.escapeHtml(entry.level)}</span>
                        <span>${Runners.escapeHtml(entry.text)}</span>
                    </div>`
            )
            .join('');
        el.consoleLogs.scrollTop = el.consoleLogs.scrollHeight;
    }

    function renderFullTerminal(bannerText = '', elapsed = null) {
        const banner = bannerText
            ? `<div class="terminal-banner"><span>${Runners.escapeHtml(bannerText)}</span>${
                  elapsed !== null ? `<span class="exec-time">${elapsed} ms</span>` : ''
              }</div>`
            : '';

        const body = state.consoleEntries.length
            ? state.consoleEntries
                  .map(
                      (entry) =>
                          `<div class="log-entry log-${Runners.escapeHtml(entry.level)}">
                              <span class="log-badge">${Runners.escapeHtml(entry.level)}</span>
                              <span>${Runners.escapeHtml(entry.text)}</span>
                          </div>`
                  )
                  .join('')
            : `<div class="log-empty">${Runners.escapeHtml(I18n.t('consoleEmpty'))}</div>`;

        el.richStage.innerHTML = `<div class="terminal-output">${banner}${body}</div>`;
    }

    // -----------------------------------------------------------------------
    // Language Switching & Contextual Toolbars
    // -----------------------------------------------------------------------
    function populateTemplates(lang) {
        const templates = Examples.getTemplates(lang);
        el.templateSelect.innerHTML = '';
        templates.forEach((tpl) => {
            const opt = document.createElement('option');
            opt.value = tpl.id;
            opt.textContent = tpl.name;
            el.templateSelect.appendChild(opt);
        });
    }

    function updateOutputPanelChrome() {
        const lang = state.lang;
        const meta = Examples.getMeta(lang);

        // Editor header: Web Studio tabs vs single file badge
        el.webTabs.hidden = lang !== 'web';
        el.singleFileBadge.hidden = lang === 'web';
        if (lang !== 'web') {
            el.singleFileDot.className = `dot ${meta.dotClass}`;
            el.singleFileName.textContent = meta.filename;
        }

        // Output panel title
        const titleKeys = {
            web: 'titleWeb',
            html: 'titleHtml',
            css: 'titleCss',
            javascript: 'titleJs',
            typescript: 'titleTs',
            python: 'titlePython',
            sql: 'titleSql',
            markdown: 'titleMarkdown',
            json: 'titleJson',
            svg: 'titleSvg'
        };
        el.outputPanelTitle.textContent = I18n.t(titleKeys[lang] || 'livePreview');

        // Contextual controls
        const isIframe = meta.outputMode === 'iframe';
        el.viewportControls.hidden = !isIframe;
        el.markdownControls.hidden = lang !== 'markdown';
        el.tsControls.hidden = lang !== 'typescript';
        el.svgControls.hidden = lang !== 'svg';
        el.toggleConsoleBtn.hidden = !isIframe;

        // Stage visibility
        el.iframeStage.hidden = !isIframe;
        el.richStage.hidden = isIframe;
        el.consoleDrawer.hidden = !(isIframe && state.consoleOpen);

        el.statusValidation.textContent = '';
        setRuntimeBadge('', '');
    }

    function switchLanguage(lang, runImmediately = true, isInitialBoot = false) {
        if (!Examples.LANG_META[lang]) return;
        if (!isInitialBoot) {
            saveActiveBufferFromEditor();
        }
        state.lang = lang;
        el.languageSelect.value = lang;
        ensureInitialCodeForLang(lang);
        populateTemplates(lang);
        updateOutputPanelChrome();
        loadActiveBufferToEditor();
        clearConsole();
        schedulePersist();

        const meta = Examples.getMeta(lang);
        if (runImmediately) {
            if (meta.autoRunDefault) {
                runActiveCode(false);
            } else {
                // Show clean ready prompt for on-demand runtimes (Python, SQL, TS)
                showOnDemandPrompt(lang);
            }
        }
    }

    function showOnDemandPrompt(lang) {
        const labels = {
            python: 'Python 3 (Pyodide WebAssembly)',
            sql: 'SQLite 3 (sql.js WebAssembly)',
            typescript: 'TypeScript 5 Compiler + Sandboxed JS'
        };
        setRuntimeBadge('', I18n.t('runtimeReady'));
        el.richStage.innerHTML = `
            <div class="terminal-banner">
                <span>${Runners.escapeHtml(labels[lang] || lang)} — ${Runners.escapeHtml(I18n.t('pyManualHint'))}</span>
                <button type="button" class="action-btn action-run" id="inlineRunNow">${Runners.escapeHtml(I18n.t('run'))}</button>
            </div>
        `;
        const btn = document.getElementById('inlineRunNow');
        if (btn) btn.addEventListener('click', () => runActiveCode(true));
    }

    // -----------------------------------------------------------------------
    // Core Execution Engine
    // -----------------------------------------------------------------------
    async function runActiveCode(isManual = false) {
        saveActiveBufferFromEditor();
        const lang = state.lang;
        el.statusValidation.textContent = '';

        if (lang === 'web') {
            clearConsole();
            Runners.runWebBundle(el.previewFrame, state.webFiles);
            return;
        }

        if (lang === 'html') {
            clearConsole();
            Runners.runHtml(el.previewFrame, state.buffers.html || '');
            return;
        }

        if (lang === 'css') {
            clearConsole();
            Runners.runCssPlayground(el.previewFrame, state.buffers.css || '');
            return;
        }

        if (lang === 'javascript') {
            clearConsole();
            setRuntimeBadge('ready', 'ES6+ Sandbox');
            renderFullTerminal('Running JavaScript in isolated sandbox...');
            Runners.runJavaScript(state.buffers.javascript || '');
            return;
        }

        if (lang === 'typescript') {
            clearConsole();
            try {
                const { compiledJs, diagnostics } = await Runners.runTypeScript(
                    state.buffers.typescript || '',
                    setRuntimeBadge
                );
                if (diagnostics.length) {
                    diagnostics.forEach((d) => appendConsoleEntry('warn', d));
                }
                if (state.tsView === 'compiled') {
                    el.richStage.innerHTML = `<pre class="code-output-block">${Runners.escapeHtml(compiledJs)}</pre>`;
                } else {
                    renderFullTerminal('TypeScript transpiled and running...');
                }
            } catch (err) {
                setRuntimeBadge('error', I18n.t('runtimeError'));
                el.richStage.innerHTML = `<div class="stage-error">${Runners.escapeHtml(err.message)}</div>`;
            }
            return;
        }

        if (lang === 'python') {
            if (!isManual) return;
            clearConsole();
            renderFullTerminal(I18n.t('loadingPyodide'));
            try {
                const res = await Runners.runPython(
                    state.buffers.python || '',
                    setRuntimeBadge,
                    (lvl, txt) => appendConsoleEntry(lvl, txt)
                );
                renderFullTerminal(
                    res.ok ? 'Python 3 finished' : 'Python 3 exited with error',
                    res.elapsed
                );
                if (!res.ok) setRuntimeBadge('error', I18n.t('runtimeError'));
            } catch (err) {
                setRuntimeBadge('error', I18n.t('runtimeError'));
                el.richStage.innerHTML = `<div class="stage-error">${Runners.escapeHtml(err.message)}</div>`;
            }
            return;
        }

        if (lang === 'sql') {
            if (!isManual) return;
            el.richStage.innerHTML = `<div class="terminal-banner"><span>${Runners.escapeHtml(I18n.t('loadingSql'))}</span></div>`;
            try {
                await Runners.runSql(state.buffers.sql || '', el.richStage, setRuntimeBadge);
            } catch (err) {
                setRuntimeBadge('error', I18n.t('runtimeError'));
                el.richStage.innerHTML = `<div class="stage-error">${Runners.escapeHtml(err.message)}</div>`;
            }
            return;
        }

        if (lang === 'markdown') {
            Runners.renderMarkdown(state.buffers.markdown || '', el.richStage, state.markdownView);
            return;
        }

        if (lang === 'json') {
            const res = Runners.renderJson(state.buffers.json || '', el.richStage);
            el.statusValidation.textContent = res.message;
            setRuntimeBadge(res.valid ? 'ready' : 'error', res.message);
            return;
        }

        if (lang === 'svg') {
            const res = Runners.renderSvg(state.buffers.svg || '', el.richStage);
            el.statusValidation.textContent = res.message;
            setRuntimeBadge(res.valid ? 'ready' : 'error', res.message);
        }
    }

    function handleEditorInput() {
        if (suppressEditorChange) return;
        saveActiveBufferFromEditor();
        updateStatusBar();
        schedulePersist();

        const meta = Examples.getMeta(state.lang);
        if (state.settings.autoRun && meta.autoRunDefault) {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => runActiveCode(false), 320);
        }
    }

    // -----------------------------------------------------------------------
    // Prettify, Minify, Copy, Download, Import, Share
    // -----------------------------------------------------------------------
    function formatActiveCode() {
        const raw = getEditorValue();
        if (!raw.trim()) {
            showToast(I18n.t('toastEmpty'), 'info');
            return;
        }
        const activeLang = getActiveBufferLang();
        try {
            const formatted = Formatters.prettify(raw, activeLang, state.settings.indentSize);
            setEditorValue(formatted, true);
            saveActiveBufferFromEditor();
            schedulePersist();
            if (Examples.getMeta(state.lang).autoRunDefault) {
                runActiveCode(false);
            }
            showToast(I18n.t('toastFormatted'), 'success');
        } catch (err) {
            showToast(`${I18n.t('toastFormatError')}: ${err.message}`, 'error');
        }
    }

    function minifyActiveCode() {
        const raw = getEditorValue();
        if (!raw.trim()) {
            showToast(I18n.t('toastEmpty'), 'info');
            return;
        }
        const activeLang = getActiveBufferLang();
        try {
            const { code, note } = Formatters.minify(raw, activeLang);
            setEditorValue(code, true);
            saveActiveBufferFromEditor();
            schedulePersist();
            if (Examples.getMeta(state.lang).autoRunDefault) {
                runActiveCode(false);
            }
            showToast(
                note === 'indentationPreserved' ? I18n.t('toastMinifyNote') : I18n.t('toastMinified'),
                'success'
            );
        } catch (err) {
            showToast(`${I18n.t('toastFormatError')}: ${err.message}`, 'error');
        }
    }

    async function copyActiveCode() {
        const val = getEditorValue();
        if (!val.trim()) {
            showToast(I18n.t('toastEmpty'), 'info');
            return;
        }
        try {
            await navigator.clipboard.writeText(val);
            showToast(I18n.t('toastCopied'), 'success');
        } catch (err) {
            const temp = document.createElement('textarea');
            temp.value = val;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
            showToast(I18n.t('toastCopied'), 'success');
        }
    }

    function downloadActiveCode() {
        saveActiveBufferFromEditor();
        let content = '';
        let filename = 'code.txt';

        if (state.lang === 'web') {
            filename = 'prettify-project.html';
            content = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HTML Prettify Studio Export</title>
    <style>
${state.webFiles.css || ''}
    </style>
</head>
<body>
${state.webFiles.html || ''}
    <script>
${state.webFiles.js || ''}
    <` + `/script>
</body>
</html>`;
        } else {
            const meta = Examples.getMeta(state.lang);
            filename = meta.filename;
            content = state.buffers[state.lang] || '';
        }

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast(`${I18n.t('toastDownloaded')}: ${filename}`, 'success');
    }

    async function shareActiveCode() {
        saveActiveBufferFromEditor();
        const payload =
            state.lang === 'web'
                ? { lang: 'web', webFiles: state.webFiles }
                : { lang: state.lang, code: state.buffers[state.lang] || '' };

        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
        if (encoded.length > 14000) {
            showToast(I18n.t('toastShareTooLarge'), 'error');
            return;
        }
        const shareUrl = `${window.location.origin}${window.location.pathname}#share=${encoded}`;
        window.history.replaceState(null, '', `#share=${encoded}`);

        try {
            await navigator.clipboard.writeText(shareUrl);
            showToast(I18n.t('toastShareCopied'), 'success');
        } catch (err) {
            showToast(I18n.t('toastShareCopied'), 'success');
        }
    }

    function loadImportedFile(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result || '');
            const detected = Examples.detectLanguageByFilename(file.name);
            if (detected) {
                state.buffers[detected] = text;
                switchLanguage(detected, true);
            } else {
                setEditorValue(text, true);
                saveActiveBufferFromEditor();
                runActiveCode(true);
            }
            showToast(`${I18n.t('toastImported')}: ${file.name}`, 'success');
        };
        reader.readAsText(file);
    }

    // -----------------------------------------------------------------------
    // Settings Application
    // -----------------------------------------------------------------------
    function applySettings() {
        const s = state.settings;
        document.documentElement.setAttribute('data-theme', s.theme);
        document.documentElement.style.setProperty('--editor-font-size', `${s.fontSize}px`);
        I18n.setLocale(s.locale);

        el.autoRunToggle.checked = s.autoRun;
        el.wordWrapToggle.checked = s.wordWrap;
        el.indentSelect.value = String(s.indentSize);
        el.fontSizeSelect.value = String(s.fontSize);
        el.layoutSelect.value = s.layout;
        el.workspace.setAttribute('data-layout', s.layout);

        el.statusAutoRun.textContent = I18n.t(s.autoRun ? 'autoRunOn' : 'autoRunOff');
        el.statusAutoRun.classList.toggle('off', !s.autoRun);

        if (editor) {
            editor.setOption('lineWrapping', s.wordWrap);
            editor.setOption('indentUnit', s.indentSize);
            editor.setOption('tabSize', s.indentSize);
            editor.refresh();
        }
        updateOutputPanelChrome();
    }

    // -----------------------------------------------------------------------
    // Split-Pane Resizer (Mouse, Touch & Keyboard)
    // -----------------------------------------------------------------------
    function initResizer() {
        let dragging = false;

        const startDrag = (e) => {
            dragging = true;
            el.resizer.classList.add('dragging');
            el.previewFrame.style.pointerEvents = 'none';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        };

        const onMove = (clientX, clientY) => {
            if (!dragging) return;
            const rect = el.workspace.getBoundingClientRect();
            const isVertical = el.workspace.getAttribute('data-layout') === 'vertical';
            const isRtl = document.documentElement.dir === 'rtl';

            if (isVertical) {
                const pct = ((clientY - rect.top) / rect.height) * 100;
                const clamped = Math.min(80, Math.max(20, pct));
                el.editorPane.style.flexBasis = `${clamped}%`;
            } else {
                let pct = ((clientX - rect.left) / rect.width) * 100;
                if (isRtl) pct = 100 - pct;
                const clamped = Math.min(80, Math.max(20, pct));
                el.editorPane.style.flexBasis = `${clamped}%`;
            }
            if (editor) editor.refresh();
        };

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            el.resizer.classList.remove('dragging');
            el.previewFrame.style.pointerEvents = '';
            document.body.style.userSelect = '';
        };

        el.resizer.addEventListener('mousedown', startDrag);
        window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', endDrag);

        el.resizer.addEventListener('touchstart', startDrag, { passive: false });
        window.addEventListener('touchmove', (e) => {
            if (dragging && e.touches[0]) {
                onMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        });
        window.addEventListener('touchend', endDrag);

        // Double-click resizer to reset 50/50 split
        el.resizer.addEventListener('dblclick', () => {
            el.editorPane.style.flexBasis = '50%';
            if (editor) editor.refresh();
        });
    }

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    function bindEvents() {
        el.languageSelect.addEventListener('change', (e) => {
            switchLanguage(e.target.value, true);
        });

        el.templateSelect.addEventListener('change', (e) => {
            const templates = Examples.getTemplates(state.lang);
            const selected = templates.find((t) => t.id === e.target.value);
            if (!selected) return;
            if (state.lang === 'web') {
                state.webFiles = { ...selected.files };
            } else {
                state.buffers[state.lang] = selected.code;
            }
            loadActiveBufferToEditor();
            schedulePersist();
            runActiveCode(Examples.getMeta(state.lang).autoRunDefault);
        });

        // Web Studio file tabs
        el.webTabs.querySelectorAll('.file-tab').forEach((tab) => {
            tab.addEventListener('click', () => {
                saveActiveBufferFromEditor();
                state.webTab = tab.dataset.file;
                el.webTabs.querySelectorAll('.file-tab').forEach((t) => {
                    const active = t === tab;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-selected', String(active));
                });
                loadActiveBufferToEditor();
            });
        });

        // Primary toolbar buttons
        el.runBtn.addEventListener('click', () => runActiveCode(true));
        el.formatBtn.addEventListener('click', formatActiveCode);
        el.minifyBtn.addEventListener('click', minifyActiveCode);
        el.copyBtn.addEventListener('click', copyActiveCode);
        el.downloadBtn.addEventListener('click', downloadActiveCode);
        el.shareBtn.addEventListener('click', shareActiveCode);

        // File Import & Drag-and-drop
        el.importBtn.addEventListener('click', () => el.fileInput.click());
        el.fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                loadImportedFile(e.target.files[0]);
                e.target.value = '';
            }
        });

        let dragDepth = 0;
        el.editorPane.addEventListener('dragenter', (e) => {
            e.preventDefault();
            dragDepth++;
            el.dropOverlay.hidden = false;
        });
        el.editorPane.addEventListener('dragover', (e) => e.preventDefault());
        el.editorPane.addEventListener('dragleave', () => {
            dragDepth = Math.max(0, dragDepth - 1);
            if (dragDepth === 0) el.dropOverlay.hidden = true;
        });
        el.editorPane.addEventListener('drop', (e) => {
            e.preventDefault();
            dragDepth = 0;
            el.dropOverlay.hidden = true;
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                loadImportedFile(e.dataTransfer.files[0]);
            }
        });

        // Clear with non-blocking confirmation modal
        el.clearBtn.addEventListener('click', () => {
            el.confirmModal.hidden = false;
        });
        const closeConfirm = () => {
            el.confirmModal.hidden = true;
        };
        el.cancelConfirmBtn.addEventListener('click', closeConfirm);
        el.cancelConfirmX.addEventListener('click', closeConfirm);
        el.confirmModal.addEventListener('click', (e) => {
            if (e.target === el.confirmModal) closeConfirm();
        });
        el.confirmClearBtn.addEventListener('click', () => {
            setEditorValue('', true);
            saveActiveBufferFromEditor();
            schedulePersist();
            runActiveCode(false);
            closeConfirm();
            showToast(I18n.t('toastCleared'), 'info');
        });

        // Settings popover
        el.settingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !el.settingsPopover.hidden;
            el.settingsPopover.hidden = isOpen;
            el.settingsBtn.setAttribute('aria-expanded', String(!isOpen));
        });
        document.addEventListener('click', (e) => {
            if (!el.settingsPopover.hidden && !el.settingsPopover.contains(e.target) && e.target !== el.settingsBtn) {
                el.settingsPopover.hidden = true;
                el.settingsBtn.setAttribute('aria-expanded', 'false');
            }
        });

        el.autoRunToggle.addEventListener('change', () => {
            state.settings.autoRun = el.autoRunToggle.checked;
            applySettings();
            schedulePersist();
        });
        el.wordWrapToggle.addEventListener('change', () => {
            state.settings.wordWrap = el.wordWrapToggle.checked;
            applySettings();
            schedulePersist();
        });
        el.indentSelect.addEventListener('change', () => {
            state.settings.indentSize = Number(el.indentSelect.value) || 4;
            applySettings();
            schedulePersist();
        });
        el.fontSizeSelect.addEventListener('change', () => {
            state.settings.fontSize = Number(el.fontSizeSelect.value) || 14;
            applySettings();
            schedulePersist();
        });
        el.layoutSelect.addEventListener('change', () => {
            state.settings.layout = el.layoutSelect.value;
            el.editorPane.style.flexBasis = '50%';
            applySettings();
            schedulePersist();
        });

        // 7-Language UI Selector & Theme Toggle
        if (el.uiLocaleSelect) {
            el.uiLocaleSelect.addEventListener('change', (e) => {
                state.settings.locale = e.target.value || 'en';
                applySettings();
                schedulePersist();
            });
        }
        el.themeToggle.addEventListener('click', () => {
            state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
            applySettings();
            schedulePersist();
        });

        // Shortcuts Modal
        el.shortcutsBtn.addEventListener('click', () => {
            el.settingsPopover.hidden = true;
            el.shortcutsModal.hidden = false;
        });
        el.closeShortcutsBtn.addEventListener('click', () => {
            el.shortcutsModal.hidden = true;
        });
        el.shortcutsModal.addEventListener('click', (e) => {
            if (e.target === el.shortcutsModal) el.shortcutsModal.hidden = true;
        });

        // Viewport Switcher
        el.viewportControls.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.viewport = btn.dataset.viewport;
                el.iframeStage.setAttribute('data-viewport', state.viewport);
                el.viewportControls.querySelectorAll('.seg-btn').forEach((b) =>
                    b.classList.toggle('active', b === btn)
                );
            });
        });

        // Markdown View Switcher
        el.markdownControls.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.markdownView = btn.dataset.mdView;
                el.markdownControls.querySelectorAll('.seg-btn').forEach((b) =>
                    b.classList.toggle('active', b === btn)
                );
                Runners.renderMarkdown(state.buffers.markdown || '', el.richStage, state.markdownView);
            });
        });

        // TypeScript View Switcher
        el.tsControls.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.tsView = btn.dataset.tsView;
                el.tsControls.querySelectorAll('.seg-btn').forEach((b) =>
                    b.classList.toggle('active', b === btn)
                );
                if (state.tsView === 'compiled') {
                    const js = Runners.getLastCompiledTs() || '// Press Run (Ctrl+Enter) to transpile TypeScript';
                    el.richStage.innerHTML = `<pre class="code-output-block">${Runners.escapeHtml(js)}</pre>`;
                } else {
                    renderFullTerminal();
                }
            });
        });

        // SVG Zoom & Backdrop
        el.svgZoomIn.addEventListener('click', () => {
            const z = Runners.adjustSvgZoom(25);
            el.svgZoomLabel.textContent = `${z}%`;
        });
        el.svgZoomOut.addEventListener('click', () => {
            const z = Runners.adjustSvgZoom(-25);
            el.svgZoomLabel.textContent = `${z}%`;
        });
        el.svgBgToggle.addEventListener('click', () => {
            Runners.cycleSvgBg();
        });

        // Console Drawer Toggle
        el.toggleConsoleBtn.addEventListener('click', () => {
            state.consoleOpen = !state.consoleOpen;
            el.consoleDrawer.hidden = !state.consoleOpen;
            el.toggleConsoleBtn.classList.toggle('active', state.consoleOpen);
        });
        el.closeConsoleBtn.addEventListener('click', () => {
            state.consoleOpen = false;
            el.consoleDrawer.hidden = true;
            el.toggleConsoleBtn.classList.remove('active');
        });
        el.clearConsoleBtn.addEventListener('click', clearConsole);

        // Fullscreen Preview
        el.fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                el.outputPane.requestFullscreen().catch((err) => {
                    showToast(err.message, 'error');
                });
            } else {
                document.exitFullscreen();
            }
        });

        // Mobile Tab Switcher
        el.workspace.setAttribute('data-mobile-pane', 'editor');
        el.mobileSwitcher.querySelectorAll('.mobile-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.pane;
                el.workspace.setAttribute('data-mobile-pane', target);
                el.mobileSwitcher.querySelectorAll('.mobile-tab').forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', String(active));
                });
                if (target === 'editor' && editor) editor.refresh();
            });
        });

        // Global Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                el.shortcutsModal.hidden = true;
                el.confirmModal.hidden = true;
                el.settingsPopover.hidden = true;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                downloadActiveCode();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                runActiveCode(true);
            }
        });
    }

    // -----------------------------------------------------------------------
    // Boot Sequence
    // -----------------------------------------------------------------------
    loadSavedState();
    loadFromShareHash();
    initEditor();
    Runners.init((msg) => appendConsoleEntry(msg.level, msg.text, msg.elapsed));
    initResizer();
    bindEvents();
    applySettings();
    switchLanguage(state.lang, true, true);
    if (window.AppAdSense) {
        window.AppAdSense.init();
    }
});
