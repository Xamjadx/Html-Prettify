/* ==========================================================================
   Starter Examples & Templates per Language
   ========================================================================== */
window.AppExamples = (() => {
    const LANG_META = {
        web: {
            label: 'Web Studio (HTML + CSS + JS)',
            ext: 'html',
            filename: 'index.html',
            dotClass: 'dot-html',
            cmMode: 'htmlmixed',
            outputMode: 'iframe',
            autoRunDefault: true
        },
        html: {
            label: 'HTML',
            ext: 'html',
            filename: 'index.html',
            dotClass: 'dot-html',
            cmMode: 'htmlmixed',
            outputMode: 'iframe',
            autoRunDefault: true
        },
        javascript: {
            label: 'JavaScript',
            ext: 'js',
            filename: 'main.js',
            dotClass: 'dot-js',
            cmMode: 'javascript',
            outputMode: 'terminal',
            autoRunDefault: true
        },
        typescript: {
            label: 'TypeScript',
            ext: 'ts',
            filename: 'main.ts',
            dotClass: 'dot-ts',
            cmMode: 'text/typescript',
            outputMode: 'ts',
            autoRunDefault: false
        },
        css: {
            label: 'CSS',
            ext: 'css',
            filename: 'styles.css',
            dotClass: 'dot-css',
            cmMode: 'css',
            outputMode: 'iframe',
            autoRunDefault: true
        },
        python: {
            label: 'Python 3',
            ext: 'py',
            filename: 'main.py',
            dotClass: 'dot-py',
            cmMode: 'python',
            outputMode: 'terminal',
            autoRunDefault: false
        },
        sql: {
            label: 'SQL (SQLite)',
            ext: 'sql',
            filename: 'query.sql',
            dotClass: 'dot-sql',
            cmMode: 'text/x-sql',
            outputMode: 'sql',
            autoRunDefault: false
        },
        markdown: {
            label: 'Markdown',
            ext: 'md',
            filename: 'README.md',
            dotClass: 'dot-md',
            cmMode: 'markdown',
            outputMode: 'markdown',
            autoRunDefault: true
        },
        json: {
            label: 'JSON',
            ext: 'json',
            filename: 'data.json',
            dotClass: 'dot-json',
            cmMode: { name: 'javascript', json: true },
            outputMode: 'json',
            autoRunDefault: true
        },
        svg: {
            label: 'SVG',
            ext: 'svg',
            filename: 'graphic.svg',
            dotClass: 'dot-svg',
            cmMode: 'xml',
            outputMode: 'svg',
            autoRunDefault: true
        }
    };

    const TEMPLATES = {
        web: [
            {
                id: 'interactive-counter',
                name: 'Interactive Task Studio',
                files: {
                    html: `<main class="card">
    <header class="card-head">
        <span class="badge">Live Sandbox</span>
        <h1>Quick Task Tracker</h1>
        <p>Edit HTML, CSS, or JS tabs to see instant updates and console logs.</p>
    </header>

    <form id="taskForm" class="task-form">
        <input id="taskInput" type="text" placeholder="Add a new task..." autocomplete="off" required>
        <button type="submit">Add</button>
    </form>

    <ul id="taskList" class="task-list"></ul>

    <footer class="card-foot">
        <span id="summary">0 tasks</span>
        <button type="button" id="clearDone" class="link-btn">Clear completed</button>
    </footer>
</main>`,
                    css: `* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f4f6f9;
    color: #111827;
}

.card {
    width: 100%;
    max-width: 440px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    padding: 24px;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
}

.badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #0969da;
    background: #ddf4ff;
    padding: 3px 8px;
    border-radius: 99px;
    margin-bottom: 10px;
}

.card-head h1 {
    font-size: 1.35rem;
    letter-spacing: -0.02em;
    margin-bottom: 6px;
}

.card-head p {
    font-size: 0.9rem;
    color: #6b7280;
    margin-bottom: 18px;
}

.task-form {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
}

.task-form input {
    flex: 1;
    height: 38px;
    padding: 0 12px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.92rem;
    outline: none;
}

.task-form input:focus {
    border-color: #0969da;
}

.task-form button {
    height: 38px;
    padding: 0 16px;
    border: none;
    border-radius: 8px;
    background: #111827;
    color: #fff;
    font-weight: 600;
    cursor: pointer;
}

.task-form button:hover {
    background: #1f2937;
}

.task-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 16px;
}

.task-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #eef0f3;
    background: #fafbfc;
    cursor: pointer;
}

.task-item.done span {
    text-decoration: line-through;
    color: #9ca3af;
}

.card-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    color: #6b7280;
    border-top: 1px solid #f0f2f5;
    padding-top: 12px;
}

.link-btn {
    border: none;
    background: none;
    color: #0969da;
    font-weight: 600;
    cursor: pointer;
}`,
                    js: `const tasks = [
    { id: 1, text: 'Format messy HTML with one click', done: true },
    { id: 2, text: 'Try Python, SQL, or TypeScript modes', done: false },
    { id: 3, text: 'Inspect live logs in the Console drawer', done: false }
];

const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const summary = document.getElementById('summary');
const clearDone = document.getElementById('clearDone');

function render() {
    list.innerHTML = '';
    tasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');
        li.innerHTML = \`<input type="checkbox" \${task.done ? 'checked' : ''}><span></span>\`;
        li.querySelector('span').textContent = task.text;
        li.addEventListener('click', () => {
            task.done = !task.done;
            console.log('Toggled task:', task.text, '-> done:', task.done);
            render();
        });
        list.appendChild(li);
    });
    const remaining = tasks.filter((t) => !t.done).length;
    summary.textContent = \`\${remaining} remaining of \${tasks.length}\`;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ id: Date.now(), text, done: false });
    console.info('Added task:', text);
    input.value = '';
    render();
});

clearDone.addEventListener('click', () => {
    for (let i = tasks.length - 1; i >= 0; i--) {
        if (tasks[i].done) tasks.splice(i, 1);
    }
    console.log('Cleared completed tasks');
    render();
});

console.log('Task Studio initialized with', tasks.length, 'tasks');
render();`
                }
            },
            {
                id: 'palette-generator',
                name: 'Color Palette Generator',
                files: {
                    html: `<section class="wrap">
    <div class="header">
        <h1>HSL Palette Studio</h1>
        <button id="shuffleBtn">Generate Palette</button>
    </div>
    <div id="swatches" class="swatches"></div>
</section>`,
                    css: `body {
    margin: 0;
    min-height: 100vh;
    font-family: Inter, system-ui, sans-serif;
    background: #0f172a;
    color: #f8fafc;
    display: grid;
    place-items: center;
    padding: 24px;
}
.wrap { width: 100%; max-width: 640px; }
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
}
.header h1 { font-size: 1.25rem; margin: 0; }
button {
    padding: 9px 16px;
    border: none;
    border-radius: 8px;
    background: #2f81f7;
    color: #fff;
    font-weight: 600;
    cursor: pointer;
}
.swatches {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
}
.swatch {
    height: 160px;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    align-items: flex-end;
    font-family: monospace;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    text-shadow: 0 1px 3px rgba(0,0,0,0.5);
}`,
                    js: `const container = document.getElementById('swatches');

function generate() {
    const baseHue = Math.floor(Math.random() * 360);
    const colors = Array.from({ length: 5 }, (_, i) => {
        const h = (baseHue + i * 28) % 360;
        const l = 34 + i * 9;
        return \`hsl(\${h}, 68%, \${l}%)\`;
    });
    container.innerHTML = colors
        .map((c) => \`<div class="swatch" style="background:\${c}">\${c}</div>\`)
        .join('');
    console.log('Generated palette:', colors);
}

document.getElementById('shuffleBtn').addEventListener('click', generate);
generate();`
                }
            }
        ],

        html: [
            {
                id: 'clean-landing-card',
                name: 'Responsive Profile Card',
                code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Developer Card</title>
    <style>
        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #f3f5f8;
            font-family: system-ui, -apple-system, sans-serif;
            color: #1f2328;
        }
        .card {
            background: #ffffff;
            width: min(92vw, 380px);
            border-radius: 14px;
            padding: 28px;
            border: 1px solid #d0d7de;
            box-shadow: 0 10px 30px rgba(31, 35, 40, 0.08);
        }
        h1 { margin: 0 0 8px; font-size: 1.4rem; }
        p { margin: 0 0 20px; color: #59636e; line-height: 1.6; }
        .stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            margin-bottom: 20px;
            text-align: center;
        }
        .stat {
            padding: 10px;
            background: #f6f8fa;
            border-radius: 8px;
        }
        .stat strong { display: block; font-size: 1.15rem; color: #0969da; }
        .stat span { font-size: 0.78rem; color: #59636e; }
        button {
            width: 100%;
            padding: 11px;
            border: none;
            border-radius: 8px;
            background: #1f883d;
            color: white;
            font-weight: 600;
            cursor: pointer;
        }
    </style>
</head>
<body>
    <article class="card">
        <h1>HTML Prettify Studio</h1>
        <p>Write clean HTML, test mobile and desktop viewports, and minify safely without breaking inline scripts.</p>
        <div class="stats">
            <div class="stat"><strong>10</strong><span>Modes</span></div>
            <div class="stat"><strong>100%</strong><span>Client</span></div>
            <div class="stat"><strong>0ms</strong><span>Server Lag</span></div>
        </div>
        <button onclick="console.log('Clicked at', new Date().toLocaleTimeString())">Log Timestamp</button>
    </article>
</body>
</html>`
            },
            {
                id: 'messy-html-test',
                name: 'Messy HTML (Test Prettify)',
                code: `<!DOCTYPE html><html><head><title>Messy Demo</title><style>body{font-family:sans-serif;padding:30px;background:#fff}h1{color:#0969da}.box{padding:16px;border:1px solid #ddd;border-radius:8px}</style></head><body><div class="box"><h1>Click Prettify!</h1><p>This single-line HTML is intentionally messy so you can test the formatter.</p><ul><li>Item One</li><li>Item Two</li><li>Item Three</li></ul></div><script>// Inline comment that naive minifiers break!\nconsole.log('Script ran safely!');</script></body></html>`
            }
        ],

        javascript: [
            {
                id: 'js-analytics',
                name: 'Data Pipeline & Stats',
                code: `// JavaScript ES6+ Sandboxed Runner
const orders = [
    { id: 'ORD-101', item: 'Mechanical Keyboard', category: 'Hardware', price: 149, qty: 2 },
    { id: 'ORD-102', item: 'USB-C Dock', category: 'Hardware', price: 89, qty: 1 },
    { id: 'ORD-103', item: 'Cloud Hosting', category: 'Services', price: 45, qty: 4 },
    { id: 'ORD-104', item: 'Domain Renewal', category: 'Services', price: 18, qty: 3 }
];

const totalsByCategory = orders.reduce((acc, order) => {
    const lineTotal = order.price * order.qty;
    acc[order.category] = (acc[order.category] || 0) + lineTotal;
    return acc;
}, {});

const grandTotal = Object.values(totalsByCategory).reduce((a, b) => a + b, 0);

console.info('Revenue by Category:', totalsByCategory);
console.log('Total Orders:', orders.length);
console.log('Grand Total: $' + grandTotal.toFixed(2));

const topOrder = [...orders].sort((a, b) => (b.price * b.qty) - (a.price * a.qty))[0];
console.log('Highest Value Order:', topOrder.id, '-', topOrder.item);`
            },
            {
                id: 'js-async',
                name: 'Async / Promise Demo',
                code: `const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runPipeline() {
    console.info('Starting async pipeline...');
    const steps = ['Parse AST', 'Validate Schema', 'Optimize Output'];

    for (const step of steps) {
        await delay(180);
        console.log('Completed step:', step);
    }

    console.info('Pipeline finished cleanly!');
}

runPipeline();`
            }
        ],

        typescript: [
            {
                id: 'ts-generics',
                name: 'Typed Inventory (Generics)',
                code: `interface Product {
    id: number;
    name: string;
    price: number;
    inStock: boolean;
}

class Repository<T extends { id: number }> {
    private items: T[] = [];

    add(item: T): void {
        this.items.push(item);
    }

    findById(id: number): T | undefined {
        return this.items.find((item) => item.id === id);
    }

    filter(predicate: (item: T) => boolean): T[] {
        return this.items.filter(predicate);
    }
}

const store = new Repository<Product>();
store.add({ id: 1, name: 'Studio Monitor', price: 420, inStock: true });
store.add({ id: 2, name: 'Desk Lamp', price: 65, inStock: false });
store.add({ id: 3, name: 'Ergonomic Stand', price: 110, inStock: true });

const available = store.filter((p) => p.inStock);
console.info('Available products:', available);
console.log('Lookup #3:', store.findById(3));`
            }
        ],

        css: [
            {
                id: 'css-cards',
                name: 'UI Component Showcase',
                code: `/* Edit CSS here — preview updates live on the demo components! */
.stage-canvas {
    font-family: 'Inter', system-ui, sans-serif;
    background: #f4f6f9;
    color: #1f2328;
    padding: 32px;
    min-height: 100vh;
}

.demo-card {
    max-width: 460px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #d8dee4;
    border-radius: 14px;
    padding: 26px;
    box-shadow: 0 12px 30px rgba(31, 35, 40, 0.08);
}

.demo-badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 99px;
    background: #ddf4ff;
    color: #0969da;
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 12px;
}

.demo-card h2 {
    margin: 0 0 8px;
    font-size: 1.45rem;
    letter-spacing: -0.02em;
}

.demo-card p {
    margin: 0 0 20px;
    color: #59636e;
    line-height: 1.6;
}

.demo-actions {
    display: flex;
    gap: 10px;
}

.demo-btn {
    padding: 10px 18px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s ease, background 0.15s ease;
}

.demo-btn:hover {
    transform: translateY(-1px);
}

.demo-btn-primary {
    background: #0969da;
    color: #ffffff;
}

.demo-btn-secondary {
    background: #f6f8fa;
    border-color: #d0d7de;
    color: #1f2328;
}`
            }
        ],

        python: [
            {
                id: 'py-data-chart',
                name: 'Data Analysis & ASCII Chart',
                code: `# Real Python 3 running in your browser via Pyodide WebAssembly
import math

languages = [
    ("HTML/CSS", 95),
    ("JavaScript", 92),
    ("Python", 88),
    ("TypeScript", 84),
    ("SQL", 79),
]

print("=== Developer Skill Index ===")
for name, score in languages:
    bar = "█" * (score // 5)
    print(f"{name:<12} | {bar:<20} {score}%")

scores = [s for _, s in languages]
avg = sum(scores) / len(scores)
std_dev = math.sqrt(sum((x - avg) ** 2 for x in scores) / len(scores))

print(f"\\nAverage: {avg:.2f}% | Std Dev: {std_dev:.2f}")`
            },
            {
                id: 'py-primes',
                name: 'Sieve of Eratosthenes',
                code: `def sieve_primes(limit: int) -> list[int]:
    is_prime = [True] * (limit + 1)
    is_prime[0] = is_prime[1] = False

    for num in range(2, int(limit ** 0.5) + 1):
        if is_prime[num]:
            for multiple in range(num * num, limit + 1, num):
                is_prime[multiple] = False

    return [i for i, flag in enumerate(is_prime) if flag]

primes = sieve_primes(100)
print(f"Found {len(primes)} prime numbers up to 100:")
print(primes)`
            }
        ],

        sql: [
            {
                id: 'sql-sales',
                name: 'Sales Analytics (SQLite)',
                code: `-- Real SQLite database running in-memory via WebAssembly
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL
);

CREATE TABLE sales (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    region TEXT NOT NULL
);

INSERT INTO products VALUES
    (1, 'Pro Keyboard', 'Hardware', 149.00),
    (2, '4K Monitor', 'Hardware', 499.00),
    (3, 'Cloud Plan', 'Subscription', 29.00),
    (4, 'API Starter', 'Subscription', 59.00);

INSERT INTO sales VALUES
    (1, 1, 5, 'MENA'),
    (2, 2, 2, 'Europe'),
    (3, 3, 14, 'MENA'),
    (4, 4, 8, 'North America'),
    (5, 1, 3, 'Europe');

SELECT
    p.category,
    COUNT(s.id) AS orders,
    SUM(s.quantity) AS units_sold,
    ROUND(SUM(s.quantity * p.price), 2) AS total_revenue
FROM sales s
JOIN products p ON p.id = s.product_id
GROUP BY p.category
ORDER BY total_revenue DESC;

SELECT
    s.region,
    p.name AS product,
    s.quantity,
    ROUND(s.quantity * p.price, 2) AS revenue
FROM sales s
JOIN products p ON p.id = s.product_id
ORDER BY revenue DESC;`
            }
        ],

        markdown: [
            {
                id: 'md-spec',
                name: 'Project Documentation',
                code: `# HTML Prettify Studio

A fast, **client-side** multi-language workbench for formatting, minifying, and testing code right inside your browser.

## Highlights

- **10 Languages**: HTML, CSS, JavaScript, TypeScript, Python 3, SQL, Markdown, JSON, and SVG.
- **Secure Sandbox**: Live HTML preview runs inside an isolated iframe with an integrated console.
- **Smart Minifier**: Preserves strings, \`<pre>\` blocks, and inline scripts safely.

## Quick Reference

| Shortcut | Action |
| :--- | :--- |
| \`Ctrl + Enter\` | Run / execute active code |
| \`Ctrl + Shift + F\` | Prettify / format code |
| \`Ctrl + Shift + M\` | Minify code |
| \`Ctrl + S\` | Download current file |

> Tip: Switch between **Preview** and **HTML** in the toolbar to inspect the generated HTML output.

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet('Developer'));
\`\`\``
            }
        ],

        json: [
            {
                id: 'json-api',
                name: 'REST API Payload',
                code: `{
    "service": "HTML Prettify Studio",
    "version": "2.0.0",
    "status": "operational",
    "features": {
        "languages": [
            "html",
            "css",
            "javascript",
            "typescript",
            "python",
            "sql",
            "markdown",
            "json",
            "svg"
        ],
        "sandboxed": true,
        "clientSideOnly": true
    },
    "metrics": {
        "uptimePercent": 99.98,
        "avgFormatMs": 4.2,
        "activeThemes": ["dark", "light"]
    },
    "maintainer": {
        "handle": "@Xamjadx",
        "site": "https://xamjadx.github.io/Html-Prettify/"
    }
}`
            }
        ],

        svg: [
            {
                id: 'svg-badge',
                name: 'Vector Geometric Emblem',
                code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
    <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0d1117" />
            <stop offset="100%" stop-color="#1f2937" />
        </linearGradient>
        <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#2f81f7" />
            <stop offset="100%" stop-color="#3fb950" />
        </linearGradient>
    </defs>
    <rect x="8" y="8" width="304" height="184" rx="20" fill="url(#bgGrad)" stroke="#30363d" stroke-width="2" />
    <circle cx="90" cy="100" r="42" fill="none" stroke="url(#accentGrad)" stroke-width="6" />
    <polyline points="78,86 64,100 78,114" fill="none" stroke="#e6edf3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <polyline points="102,86 116,100 102,114" fill="none" stroke="#e6edf3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <line x1="94" y1="82" x2="86" y2="118" stroke="#58a6ff" stroke-width="3.5" stroke-linecap="round" />
    <text x="150" y="96" fill="#e6edf3" font-family="Inter, sans-serif" font-size="22" font-weight="700">Prettify</text>
    <text x="150" y="120" fill="#8b949e" font-family="monospace" font-size="13">SVG Vector Studio</text>
</svg>`
            }
        ]
    };

    function getMeta(lang) {
        return LANG_META[lang] || LANG_META.html;
    }

    function getTemplates(lang) {
        return TEMPLATES[lang] || [];
    }

    function detectLanguageByFilename(filename) {
        const ext = (filename.split('.').pop() || '').toLowerCase();
        const map = {
            html: 'html',
            htm: 'html',
            css: 'css',
            js: 'javascript',
            mjs: 'javascript',
            ts: 'typescript',
            py: 'python',
            sql: 'sql',
            md: 'markdown',
            markdown: 'markdown',
            json: 'json',
            svg: 'svg'
        };
        return map[ext] || null;
    }

    return { LANG_META, getMeta, getTemplates, detectLanguageByFilename };
})();
