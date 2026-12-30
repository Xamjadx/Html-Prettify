/* ==========================================================================
   Internationalization (English & Arabic)
   ========================================================================== */
window.AppI18n = (() => {
    const dict = {
        en: {
            selectLanguage: 'Language',
            templates: 'Templates',
            run: 'Run',
            prettify: 'Prettify',
            minify: 'Minify',
            clear: 'Clear',
            cancel: 'Cancel',
            editorTab: 'Editor',
            previewTab: 'Preview & Output',
            livePreview: 'Live Preview',
            rendered: 'Preview',
            console: 'Console',
            consoleOutput: 'Console Output',
            editorSettings: 'Editor Settings',
            autoRun: 'Auto-Run on Edit',
            wordWrap: 'Word Wrap',
            indentSize: 'Indent Size',
            fontSize: 'Font Size',
            layout: 'Layout',
            layoutSplit: 'Split',
            layoutStacked: 'Stacked',
            keyboardShortcuts: 'Keyboard Shortcuts',
            shortcutRun: 'Run / Execute Code',
            shortcutPrettify: 'Prettify / Format Code',
            shortcutMinify: 'Minify Code',
            shortcutSave: 'Download Current File',
            shortcutSearch: 'Find / Replace in Editor',
            shortcutIndent: 'Indent / Outdent Line',
            shortcutComment: 'Toggle Line Comment',
            confirmClearTitle: 'Clear Editor?',
            confirmClearDesc: 'This will erase the current code in the active editor tab. You can still press Ctrl+Z to undo.',
            dropFileHint: 'Drop any code file here to load it',
            autoRunOn: 'Auto-Run: ON',
            autoRunOff: 'Auto-Run: OFF',
            toggleLocaleLabel: 'عربي',
            // Output Panel Titles
            titleWeb: 'Live Preview',
            titleHtml: 'Live HTML Preview',
            titleCss: 'CSS Playground Stage',
            titleJs: 'JavaScript Console',
            titleTs: 'TypeScript Runner',
            titlePython: 'Python 3 Output',
            titleSql: 'SQLite Query Results',
            titleMarkdown: 'Markdown Preview',
            titleJson: 'JSON Tree Inspector',
            titleSvg: 'SVG Vector Canvas',
            // Toasts & Messages
            toastFormatted: 'Code formatted cleanly',
            toastMinified: 'Code minified',
            toastCopied: 'Code copied to clipboard',
            toastShareCopied: 'Shareable link copied to clipboard',
            toastShareTooLarge: 'Code is too large for a URL link — try Download instead',
            toastDownloaded: 'File downloaded',
            toastImported: 'Loaded file',
            toastCleared: 'Editor cleared',
            toastEmpty: 'Nothing to process',
            toastFormatError: 'Format error',
            toastMinifyNote: 'Cleaned whitespace safely (indentation preserved)',
            loadingPyodide: 'Loading Python (Pyodide WASM)... first run takes a few seconds',
            loadingSql: 'Loading SQLite (sql.js WASM)...',
            loadingTs: 'Loading TypeScript compiler...',
            runtimeReady: 'Ready',
            runtimeRunning: 'Running...',
            runtimeError: 'Error',
            consoleEmpty: 'No console output yet. Run your code to see logs here.',
            validJson: 'Valid JSON',
            invalidJson: 'Invalid JSON',
            validSvg: 'Valid SVG',
            invalidSvg: 'Invalid SVG markup',
            sqlNoRows: 'Query executed successfully (no rows returned).',
            pyManualHint: 'Press Run (Ctrl+Enter) to execute Python code'
        },
        ar: {
            selectLanguage: 'اللغة',
            templates: 'القوالب',
            run: 'تشغيل',
            prettify: 'تنسيق',
            minify: 'ضغط',
            clear: 'مسح',
            cancel: 'إلغاء',
            editorTab: 'المحرر',
            previewTab: 'المعاينة والمخرجات',
            livePreview: 'المعاينة المباشرة',
            rendered: 'معاينة',
            console: 'وحدة التحكم',
            consoleOutput: 'مخرجات وحدة التحكم',
            editorSettings: 'إعدادات المحرر',
            autoRun: 'التشغيل التلقائي',
            wordWrap: 'التفاف الأسطر',
            indentSize: 'حجم المسافة البادئة',
            fontSize: 'حجم الخط',
            layout: 'تخطيط الشاشة',
            layoutSplit: 'جنباً إلى جنب',
            layoutStacked: 'فوق بعض',
            keyboardShortcuts: 'اختصارات لوحة المفاتيح',
            shortcutRun: 'تشغيل الكود',
            shortcutPrettify: 'تنسيق الكود',
            shortcutMinify: 'ضغط الكود',
            shortcutSave: 'تنزيل الملف الحالي',
            shortcutSearch: 'البحث والاستبدال',
            shortcutIndent: 'زيادة / تقليل المسافة البادئة',
            shortcutComment: 'تعليق / إلغاء تعليق السطر',
            confirmClearTitle: 'مسح المحرر؟',
            confirmClearDesc: 'سيتم مسح الكود الموجود في التبويب الحالي. يمكنك التراجع بضغط Ctrl+Z.',
            dropFileHint: 'اسحب وأفلت أي ملف برمجي هنا لفتحه',
            autoRunOn: 'تشغيل تلقائي: مفعّل',
            autoRunOff: 'تشغيل تلقائي: متوقف',
            toggleLocaleLabel: 'EN',
            // Output Panel Titles
            titleWeb: 'المعاينة المباشرة',
            titleHtml: 'معاينة HTML المباشرة',
            titleCss: 'منصة معاينة CSS',
            titleJs: 'مخرجات JavaScript',
            titleTs: 'محاكي TypeScript',
            titlePython: 'مخرجات Python 3',
            titleSql: 'نتائج استعلام SQLite',
            titleMarkdown: 'معاينة Markdown',
            titleJson: 'فاحص شجرة JSON',
            titleSvg: 'معاينة رسوم SVG',
            // Toasts & Messages
            toastFormatted: 'تم تنسيق الكود بنجاح',
            toastMinified: 'تم ضغط الكود بنجاح',
            toastCopied: 'تم نسخ الكود للحافظة',
            toastShareCopied: 'تم نسخ رابط المشاركة',
            toastShareTooLarge: 'الكود كبير جداً لرابط مباشر — استخدم التنزيل بدلاً من ذلك',
            toastDownloaded: 'تم تنزيل الملف',
            toastImported: 'تم فتح الملف',
            toastCleared: 'تم مسح المحرر',
            toastEmpty: 'لا يوجد كود للمعالجة',
            toastFormatError: 'خطأ في التنسيق',
            toastMinifyNote: 'تم تنظيف المسافات مع الحفاظ على بنية المسافات البادئة',
            loadingPyodide: 'جاري تحميل بيئة بايثون (Pyodide)... قد يستغرق التشغيل الأول بضع ثوانٍ',
            loadingSql: 'جاري تحميل محرك SQLite...',
            loadingTs: 'جاري تحميل مترجم TypeScript...',
            runtimeReady: 'جاهز',
            runtimeRunning: 'قيد التشغيل...',
            runtimeError: 'خطأ',
            consoleEmpty: 'لا توجد مخرجات بعد. اضغط تشغيل لرؤية النتائج هنا.',
            validJson: 'JSON صالح',
            invalidJson: 'خطأ في صيغة JSON',
            validSvg: 'SVG صالح',
            invalidSvg: 'كود SVG غير صالح',
            sqlNoRows: 'تم تنفيذ الاستعلام بنجاح (لا توجد صفوف للعرض).',
            pyManualHint: 'اضغط تشغيل (Ctrl+Enter) لتنفيذ كود بايثون'
        }
    };

    let currentLocale = 'en';

    function setLocale(locale) {
        currentLocale = dict[locale] ? locale : 'en';
        document.documentElement.lang = currentLocale;
        document.documentElement.dir = currentLocale === 'ar' ? 'rtl' : 'ltr';
        applyTranslations();
        return currentLocale;
    }

    function getLocale() {
        return currentLocale;
    }

    function t(key) {
        return (dict[currentLocale] && dict[currentLocale][key]) || dict.en[key] || key;
    }

    function applyTranslations() {
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (key) {
                el.textContent = t(key);
            }
        });
        const toggleBtn = document.getElementById('localeToggle');
        if (toggleBtn) {
            toggleBtn.textContent = t('toggleLocaleLabel');
        }
    }

    return { setLocale, getLocale, t, applyTranslations };
})();
