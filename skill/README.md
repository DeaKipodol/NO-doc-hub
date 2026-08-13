# doc-hub — Static Document Hub for Any Folder

A **Claude Code skill** that installs a lightweight, offline document viewer into any folder.
Double-click `index.html` to browse all your `.md`, `.html`, and image files in a clean browser UI.
**No server. No internet. No dependencies beyond Python 3.**

> **See it in action**: clone this repo and open `index.html` — it's pre-built and ready.

---

## Features

- **Offline-first** — all content baked into `data.public.js` at build time; opens from `file://`
- **Tree sidebar** with collapsible folders, drag-to-resize width, and scroll-state memory
- **Full-text search** by title and path
- **Tabs & split view** — open several documents as tabs, drag one to the right edge to read two side by side
- **Sort** by name, newest created, or recently edited — the sidebar and the home screen share one setting
- **Timestamps on the home screen** — each card can show *created* and *edited* time, toggled independently (so a document an AI just wrote is obvious at a glance)
- **Reading-position memory** — every document reopens where you stopped reading
- **Table of contents** dropdown per Markdown document
- **Anchor deep-links** — GitHub-compatible heading IDs, `#path::section` URL scheme
- **Public / private split** — mark folders as private; excluded from committed `index.html`, never leak into `data.public.js`
- **Auto-rebuild hooks** — integrates with Claude Code's `PostToolUse` hook, or run `watch.py` for manual-edit detection
- **File management** *(desktop app only)* — rename a file inline in the sidebar, multi-select to move or trash in bulk

---

## Installation

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/doc-hub.git

# 2. Copy the skill into Claude Code's skills directory
mkdir -p ~/.claude/skills
cp -r doc-hub/skill ~/.claude/skills/doc-hub
```

Requires [Claude Code](https://docs.anthropic.com/claude/claude-code) and Python 3.

---

## Usage

In any Claude Code session, just say:

> "Set up a doc hub here"

Claude will ask three questions — which folder to use, which subdirectories to keep private,
and how to handle rebuilds — then install and open the hub automatically.

### Manual build (no Claude needed)

```bash
# run from inside your docs folder after installation
python3 _hub/build.py
open index.html          # macOS
# xdg-open index.html   # Linux
```

---

## What gets installed into your project

```
your-docs/
├── _hub/
│   ├── build.py          ← run to rebuild
│   ├── watch.py          ← run for live-watch on manual edits
│   ├── app.js            ← frontend renderer
│   ├── style.css
│   ├── hub.config.json   ← title, mark, private dirs
│   ├── data.public.js    ← generated: public content  (commit this)
│   ├── data.dev.js       ← generated: incl. private   (gitignored)
│   └── lib/
│       ├── marked.min.js
│       └── highlight.min.js
├── index.html            ← generated: public entry    (commit this)
└── index.dev.html        ← generated: private entry   (gitignored)
```

`build.py` walks the parent folder, embeds all Markdown into `window.DOCS` inside `data.public.js`,
and stamps `index.html` from the template. Private dirs are fully excluded from the public output.

---

## hub.config.json

```json
{
  "title": "My Project Docs",
  "mark": "M",
  "lede": "Pick a document on the left.",
  "private_dirs": ["drafts", "internal"],
  "skip_dirs": ["node_modules", ".git"]
}
```

| Key | Default | Description |
|---|---|---|
| `title` | folder name + " Docs" | Sidebar and welcome screen title |
| `mark` | first letter of title | Single character brand mark |
| `lede` | generic tagline | Welcome screen subtitle (HTML allowed) |
| `private_dirs` | `[]` | Subdirectory names excluded from `data.public.js` |
| `lang` | `"en"` | UI language: `"en"` (English) or `"ko"` (Korean) |
| `skip_dirs` | `["_hub",".git",…]` | Completely ignored during scan |

---

## Claude Code hook (auto-rebuild on edit)

When you ask Claude to "set up a doc hub", it configures this automatically.
To wire it up manually:

```json
// .claude/settings.local.json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write|MultiEdit", "hooks": [
        { "type": "command",
          "command": "python3 /abs/path/to/docs/_hub/build.py >/dev/null 2>&1 || true" }
      ]}
    ]
  }
}
```

---

## License

MIT
