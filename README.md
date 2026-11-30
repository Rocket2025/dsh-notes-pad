# Quick notes

A DeepSeek Harness plugin that adds a **Quick notes** entry to the left sidebar.
Selecting it opens a scratchpad in the main column.

![Icon at 16, 28, 36, 64 and 120 px on a dark background](docs/icon-preview.png)

- Text is saved to the current browser's local storage as you type (250 ms debounce) and restored
  whenever the panel is reopened, including after a restart of the page.
- Copy puts the whole note on the clipboard; Clear asks for a second click before it wipes the text.
- Character and line counts are shown beside the actions.
- Nothing is sent to the Host, the model, or any server, and the note is not shared between
  browsers or machines.

Turn the bundle off in **Plugins** to remove the sidebar entry; the stored text stays in the
browser until it is cleared.

Implementation: `index.js` is an empty Host half, and `client.js` registers
`sidebar.panellist` (the entry) plus `main` keyed `quick-notes` (the panel).

## Requirements

- DeepSeek Harness `>=0.2.2-rc.1 <0.3.0` — developed and tested on `0.2.2-rc.5`
- Desktop app or `dsh web` (the plugin replaces nothing; it adds to the shell)
- No dependencies, no build step, no install scripts: the package is plain JavaScript

## Install

**From a folder.** Unpack the archive so that this folder keeps its `package.json`, then open
**Settings → Plugins → Add plugin** and pick the folder. The plugin manager's `install_bundle`
action with the folder's absolute path does the same thing.

**From npm** (once the package is published):

```sh
dsh plugin add dsh-quick-notes
```

Reload the page afterwards. A note icon appears in the left sidebar; select it to open the panel.

To upgrade, replace the folder's contents (or bump the npm version) and reload. To remove, switch
the bundle off in **Plugins**, then uninstall it.

## Files

| File | Purpose |
|---|---|
| `package.json` | Manifest: `dsh.bundle.patch` and the `dsh.client` declaration |
| `cordis.patch.yml` | Insert one Host row (`quick-notes`) |
| `index.js` | Host half; an empty `apply()` |
| `client.js` | Browser half: dictionaries, icon, panel, two slot registrations |
| `locale/en.json`, `locale/zh.json` | Plugin manager title and description |
| `icon.svg` | 36×36 icon |
| `docs/icon-preview.png` | Icon rendered at several sizes for review |

## Privacy

The note text never leaves the browser tab: no Host call, no network request, no telemetry. It is
stored under the `dsh-quick-notes/v1` key of the page's local storage, so clearing site data for
the DSH origin also clears the note.

## License

MIT
