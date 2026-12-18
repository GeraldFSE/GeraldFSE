# Profile editing

This profile uses Termfolio's terminal SVG renderer and animated pixel artwork, adapted for a readable GitHub README. The original MIT notice is in `licenses/termfolio-MIT.txt`; the repository's existing license is unchanged.

Edit `profile.json`, then run:

```sh
node scripts/generate-terminal.mjs
```

The command regenerates `assets/terminal-top.svg`, `assets/project-*.svg`, `assets/terminal-bottom.svg`, `assets/link-*.svg`, and `README.md`. Edit content in `profile.json`, not in the generated README. Commit all generated files together. GitHub displays the SVGs directly; no hosted service or scheduled job is required.

- `username`: your GitHub handle.
- `accent`: a six-digit hex color.
- `art`: `computer`, `coffee`, `inv`, `rocket`, `ghost`, `robot`, `heart`, `ufo`, or `none`.
- `details`: label/value pairs for the header. Long values wrap automatically.
- `plan`: optional short lines displayed under `cat ~/.plan`. An empty list omits that section.

- `intro`: your introduction under `GeraldFSE@github: cat ~/whoami`, with optional Markdown bold text.
- `introLinks`: objects with `label` and `url` for the visible README link row.
- `sections`: ordered objects with `title` (such as `~/projects`) and `markdown`. The renderer supports paragraphs, level-three headings, bullets, inline links, bold text, code labels, and simple tables. Styling is simplified in the SVG.
- `attribution`: the template credit, with `label` and `url`.

The layout is whoami → experience → projects → techstack. Experience and projects use concise `label: description` entries; linked project labels retain their URLs inside the SVG source. The mini computer has a blinking pixel cursor.

The profile is rendered as `assets/terminal-top.svg` (`whoami`, `experience`, and the `~/projects` header), clickable full-width SVG cards for each project (`assets/project-*.svg`), `assets/terminal-bottom.svg` (`techstack` and prompt), and clickable SVG button links for `introLinks` (`assets/link-*.svg`) at the end. Profile content is based on the supplied resume and https://geraldfse.github.io/. Keep experience dates and project descriptions current when editing. Project repository links, the public resume link, and the LinkedIn URL were taken from the live portfolio website.

Preview the README and SVG on GitHub before publishing future content changes, especially longer lines. The template's optional performance rings and statistics cards are omitted because their sample values are manually entered rather than live GitHub data.
