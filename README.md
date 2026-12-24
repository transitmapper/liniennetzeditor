# Liniennetz-Editor

[![Deploy](https://github.com/transitmapper/liniennetzeditor/actions/workflows/deploy.yml/badge.svg)](https://github.com/transitmapper/liniennetzeditor/actions/workflows/deploy.yml)

A data-driven editor for modern transit network maps, created as a replacement for Microsoft Publisher.
You describe the network (lines, categories, stops) and only place the stops on a grid.
The program calculates connections, rounded corners, bundling of parallel lines, stop symbols and the key
(0°/45°/90° only, rounded bends).

**Try it now:**

- Open the editor (English): https://transitmapper.github.io/liniennetzeditor/en/app/
- Open the editor (German): https://transitmapper.github.io/liniennetzeditor/app/
- Landing page (English): https://transitmapper.github.io/liniennetzeditor/en/
- Landing page (German): https://transitmapper.github.io/liniennetzeditor/

Runs entirely in your browser, with no server and no account. All data stays on your computer. Javascript must be activated, otherwise the editor will not work.

> **Language:** The editor interface is available in English and German. Switch with the button at the top right;
> the open project stays in memory and the address changes between `/app/` and `/en/app/`.
> The language of a plan (key texts, default names) is stored per plan and set under *Plan settings*,
> independently of the interface language.

## Features

- Setup wizard for the plan and the design
- Lines with trunk, branches, loop lines, pass-through stops, direction-only stops, temporary service and coupling
- Bundling of parallel lines with adjustable lane order
- Line structures (solid, hollow, edged, centre line, two-colour, pale), line badges per section, movable diagonals
- Version history page generated from `changelog.json` (editable with Pages CMS)
- Split stops with a name per position, waypoints, multi-line names with automatic hyphenation
- Line badges at any stop, outlined at terminal stops if desired
- Automatic label positions with overlap check
- Drawing objects (rivers, borders, areas) with multiple, repeatable labels, labels in the centre of areas and arrowhead labels
- Send areas to the background or exclude them from the key
- Place and scale images and graphics on the plan
- Free text and branch annotations with multiple line badges
- Key and freely placeable line overview, custom text styles, save and load designs
- Background image as tracing template, selection mode, CSV import and export (German or English header row)
- Export as SVG, PNG and PDF (file name = plan title), save as JSON
- Interface in English and German, plan language per plan

## Reporting bugs and suggestions

Please report bugs or ideas as an [issue](../../issues/new/choose). A short description, your browser and,
if possible, the project file (.json) that reproduces the problem are helpful.

## Note on AI

This program was developed with the support of AI (Claude by Anthropic) and reviewed and tested by the author.

## Local development

Requires [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev      # development server: /app/ (German) and /en/app/ (English)
npm run build    # creates the dist folder
```

## Translating the interface

German source texts are the keys: in the code, texts are written as `t("Speichern")`
(`t("{n} Zeilen importiert.", {n})` with placeholders). English translations live in `src/en.js`.
A missing entry falls back to German, and in the dev server the console warns with
`[i18n] englischer Eintrag fehlt: …`. Texts inside plans (key, default names) use the plan language
(`S.lang`) via `tr(text, lang)` instead of the interface language.

## Deployment (GitHub Pages)

On every push to `main`, the GitHub Action in `.github/workflows/deploy.yml` builds and publishes the app.
One-time setup: in the repository, go to **Settings → Pages → Source** and choose **GitHub Actions**.
The pages `public/impressum.html` and `public/datenschutz.html` (legal notice and privacy policy) must be filled in with your own details before publishing.

## Project structure

```
src/core/engine.js   Calculation and SVG drawing (routing, bundling, key)
src/store.js         State with undo/redo and interface language
src/i18n.js          t() / tr(), language switching, site-relative links
src/en.js            English dictionary (German text -> English)
src/App.jsx          Ribbon, file functions and info dialog
src/*Dialog*.jsx     Pop-ups for plan, stops, lines, design, drawing
src/Wizard.jsx       Setup wizard
public/              Landing pages (de/en), legal notice and privacy policy
app/index.html       Entry point of the German editor (/app/)
en/app/index.html    Entry point of the English editor (/en/app/)
```

## License

MIT, see [LICENSE](LICENSE).