# HTML Prettify Studio

A modern, 100% client-side multi-language code formatter, minifier, and live simulator built for GitHub Pages.

**Live Site:** [https://xamjadx.github.io/Html-Prettify/](https://xamjadx.github.io/Html-Prettify/)

---

## Features / المميزات

- **10 Languages & Modes:**
  - **Web Studio (`HTML + CSS + JS`)**: Multi-file tabs bundled live into a securely sandboxed preview.
  - **HTML (Single File)**: Instant preview, beautification, and safe minification.
  - **JavaScript (ES6+)**: Runs in an isolated sandbox with real-time console output & timing.
  - **TypeScript**: In-browser TypeScript 5 transpiler + live console execution + compiled JS view.
  - **CSS Playground**: Live UI component stage that updates as you edit stylesheets.
  - **Python 3 (Pyodide WebAssembly)**: Real Python 3 execution directly in the browser.
  - **SQL (SQLite WebAssembly)**: In-memory SQLite engine with structured result tables.
  - **Markdown**: GitHub-Flavored Markdown preview (sanitized with DOMPurify) + HTML view.
  - **JSON Inspector**: Validator, structure stats, and interactive collapsible tree viewer.
  - **SVG Studio**: Vector canvas with validation, zoom controls, and backdrop switcher.
- **Integrated Console Drawer**: Captures `console.log`, `info`, `warn`, `error`, and runtime exceptions via `postMessage` without compromising iframe sandboxing.
- **Safe Tokenizer-Aware Minifier**: Preserves `<pre>`, `<code>`, `<textarea>`, string literals, and inline `//` comments.
- **Developer Workbench**:
  - CodeMirror syntax highlighting, line numbers, code folding, bracket/tag auto-close, and search (`Ctrl+F`).
  - Responsive preview viewports (Desktop / Tablet / Mobile) & draggable split-pane resizer.
  - Import via file picker or Drag & Drop (auto-detects language), Download/Export, and URL-hash snippet sharing.
  - Automatic local persistence (`localStorage`), Dark & Light themes, and **Arabic (RTL) / English (LTR)** UI toggle.

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` | Run / Execute active code |
| `Ctrl + Shift + F` | Prettify / Format code |
| `Ctrl + Shift + M` | Minify code |
| `Ctrl + S` | Download current file |
| `Ctrl + F` | Find / Replace in editor |
| `Ctrl + /` | Toggle line comment |
| `Tab` / `Shift + Tab` | Indent / Outdent |

## Local Development

No build step required — serve the root directory with any static HTTP server:

```bash
python3 -m http.server 8080
```
