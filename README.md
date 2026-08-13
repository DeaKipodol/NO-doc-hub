# doc-hub

Turn any folder of Markdown, HTML, and images into a clean, **offline** document hub you
browse in your browser — no server, no internet, nothing to install beyond Python 3.

There are two ways to use it. Pick based on how much you want:

| | What you get | What to install |
|---|---|---|
| **1. Skill only** | Each folder becomes a static hub you open in a browser. Fully self-contained. | The Claude Code skill (`skill/`) |
| **2. Skill + app** | Everything in (1), **plus** a desktop app that gathers every hub you've made into one window to read like a library. | The skill **and** the desktop app (`app/`) |

Start with the skill. Add the app later only if you find yourself juggling several hubs.

---

## What's new in 0.2.0

**Reading**
- **Tabs and split view** — open several documents as tabs; drag one to the right edge of the
  pane to read two side by side. Tabs, split ratio, and reading position survive a rebuild.
- **Home screen at a glance** — the stat cards double as a filter (docs / visual assets /
  images), and every card can show **created** and **edited** time. Each timestamp is toggled
  on its own, so a document an AI just wrote is obvious without opening anything.
- **Sort** by name, newest created, or recently edited — the sidebar tree and the home screen
  share one setting, and the sort key is highlighted on the cards.
- **Reading-position memory** — each document reopens exactly where you stopped.
- **Resizable sidebar** with pixel-measured middle-ellipsis filenames.

**File management** (desktop app only — a static hub opened by double-click stays read-only)
- **Rename in place** — the pencil next to a file in the sidebar, or `F2` on the open
  document. The extension is kept for you, so a document can't vanish from the hub by losing
  its `.md`. Open tabs follow the new name.
- **Multi-select** with ⌘/Shift-click or drag-sweep → move to another folder or trash in bulk.

**Desktop app**
- Project tabs with split view, live rebuild on file change, and a background watcher that
  ignores generated files instead of rebuilding in a loop.

---

## Repository layout

```
doc-hub/
├── skill/   ← the Claude Code skill: renders any folder into a hub (the core)
└── app/     ← optional Electron desktop app: aggregates all your hubs (macOS)
```

The skill is the engine; the app is a convenience layer on top. **The skill works on its
own** — the app depends on the skill's output, never the other way around.

---

## Track 1 — Skill only (browser)

```bash
git clone https://github.com/YOUR_USERNAME/doc-hub.git
cp -r doc-hub/skill ~/.claude/skills/doc-hub
```

Then, in any Claude Code session:

> "Set up a doc hub here"

Claude asks which folder to use, which subfolders are private, and how to rebuild — then
installs and opens the hub. Or build it yourself, no Claude needed:

```bash
python3 _hub/build.py   # run inside your docs folder after install
# then double-click index.html
```

See [`skill/README.md`](skill/README.md) for the full skill reference (config, hooks,
public/private split).

---

## Track 2 — + Desktop app (macOS)

The app reads a central registry (`~/.doc-hub/registry.json`) that the skill writes to, and
shows every registered hub in one window. Build it from source:

```bash
cd doc-hub/app
npm install
npm run pack          # builds an unsigned DocHub.app into app/dist/
# then drag DocHub.app to /Applications — or run `npm start` to launch from source
```

Each hub's renderer is loaded live from its own folder, so editing a hub's docs never
requires rebuilding the app.

---

## Platform support

- **Skill — rendering & manual build**: cross-platform (pure Python + `file://`). Works on
  macOS, Windows, and Linux.
- **Skill — auto-open / auto-rebuild helpers**: currently **macOS only** — the
  `skill/template/scripts/open-hub.sh` and `rebuild-hub.sh` helpers use `osascript`/`open`.
  Windows/Linux support is the **next phase**.
- **Desktop app**: packages for **macOS** today. Windows/Linux builds are the **next phase**.

---

## License

MIT
