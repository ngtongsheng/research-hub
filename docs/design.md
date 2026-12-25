# Design
Own look and parts of this app. The rest (page, type, space, corners, focus, motion, shell, buttons, fields, cards,
badges) comes from the library `@ngtongsheng/design-system`: its `README.md` in `app/node_modules/`, its types in
`src/index.ts` there, and https://ngtongsheng.github.io/design-system/. Rules for own parts are in
`docs/app-standard.md`.

## Principles
- No frames, shadows or lines between groups. Space and ground show what belongs together.
- Each category has one colour and one icon, the same on chip, card and details.
- A message is green for a success and coral for a failure. It always says so in words, because categories use the same
  hues.
- What is chosen turns dark: ink ground, white text and icon.
- A long name wraps. A summary stops after three lines, and the tags of a card after one row, so that rows line up.
- The bar stays. The cards and the sidebar each scroll by themselves.
- Light only.

## Tokens
Category colours:

| Category | Ground | Icon |
|---|---|---|
| `coding-agents`, `agent-frameworks`, `mcp-and-skills`, `dev-tools` | `--green`, `--yellow`, `--blue`, `--coral` of the library | `--category-<id>-dark` |
| `cli-and-terminal`, `local-inference`, `speech-and-audio`, `image-and-video`, `apps` | `--category-<id>` | `--category-<id>-dark` |
| `other` | `--track` | `--ink-soft` |
| All categories (chip) | `--page` | `--ink` |

A category's tone is the class `ui-tone-<tone>` in `category-tone.css`: it sets `--tone-ground` and `--tone-dark` for
the part that has it. `category-tone.ts` lists the tones. Which category has which label, tone and icon is app data, in
`app/src/projects/categories.ts`.

Other own values, in `app/src/design/tokens.css`:

| Role | Tokens |
|---|---|
| Tight letters of large names | `--tracking-title` |
| Sizes of the page | `--width-search`, `--width-sidebar`, `--width-message-line`, `--height-message` |

## Parts

| Job | Part | Main props |
|---|---|---|
| Project in the grid | `ProjectCard` | `name`, `summary`, `tone`, `icon`, `iconLabel`, `stars`, `tags`, `selected`, `onPick` |
| Filter by category or tag | `FilterChip` | `label`, `count`, `on`, `onPick`; `tone` and `icon` for a category |
| Tag in the details | `Tag` | `label`, `on`, `onFlip` |
| Details on a category's ground | `CategoryPanel` | `tone`, `icon`, `title`, `label` |
| Name of the shown project | `Heading` | its text |
| Sentences, blank lines kept | `Paragraph` | one text |
| Result or failure, longer than a line | `Message` | `tone`: done, failed; `title`, `lines`, `onClose` |
| Nothing to show | `EmptyArea` | `title`, `hint`, `action` |

Icons only this app has are in `icon.tsx`, drawn with the library's `Drawing`.

## Do not
- No category colour for anything that is not that category, apart from the two outcome colours of a message.
- No second look for "chosen" beside the dark one.
- No styling of a `ds-` class and no `data-hue` set by hand to get another colour.
- No purple gradients, glass effects or emoji as icons.
