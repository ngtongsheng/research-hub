# Design
Look and own parts of this app. Names, props and checks are in `docs/app-standard.md`.

## Principles
- Thick ink frames around cards and boxes, no shadows. Controls have a thinner frame and round ends.
- Each category has one colour and one icon, the same on chip, card and details. Nothing else is coloured.
- What is chosen turns dark: ink ground, white text and icon.
- One main action in a group, black; the other is outlined.
- A long name wraps. A summary stops after three lines, and the tags of a card after one row, so that rows line up.
- Light only. The font is Bricolage Grotesque from the npm package, never a web address.

## Tokens
Values are in `app/src/design/tokens.css`.

| Role | Tokens |
|---|---|
| Grounds | `--page`, `--surface` |
| Text and frames | `--ink`, `--ink-inverse` (on an ink ground) |
| Keyboard focus | `--focus-ring`, the colour of `--danger` |
| Categories | `--category-<id>` and its dark shade `--category-<id>-dark` |
| Tag on a colour, on ink | `--wash-tag`, `--wash-tag-inverse` |
| Line between filters | `--divider` |
| Type | `--font-app`; `--text-tag`, `--text-small`, `--text-label`, `--text-input`, `--text-body`, `--text-empty`, `--text-name`, `--text-page`, `--text-title`; `--weight-text`, `--weight-label`, `--weight-title`; `--tracking-title` |
| Borders and corners | `--border-frame`, `--border-control`; `--radius-card` (project), `--radius-panel` (`Card`), `--radius-pill` |
| Space | `--gap-hair`, `--gap-chips`, `--gap-tight`, `--gap-group`, `--gap-wide`, `--gap-header`; `--pad-chip`, `--pad-window` |
| Sizes of the page | `--size-control`, `--size-header`, `--size-card-row`, `--width-search`, `--width-sidebar`, `--width-sync` |

A category's tone is the class `ui-tone-<tone>` in `category-tone.css`: it sets `--tone-ground` and `--tone-dark` for the part that has it.
`category-tone.ts` lists the tones; `all` is white with ink. Which category has which label, tone and icon is app data, in
`app/src/projects/categories.ts`.

## Parts

| Job | Part | Main props |
|---|---|---|
| Drawing | `Icon` | `name`, `size`, `stroke`, `label` |
| Action with text | `Button` | `tone`: black, outline |
| Go to another page | `Tabs` | `label`, `options`, `value`, `onPick` |
| Search input, as wide as its container | `SearchField` | `label`, `value`, `placeholder`, `onChange` |
| Filter by category or tag | `FilterChip` | `label`, `count`, `on`, `onPick`; `tone` and `icon` for a category |
| Tag in the details | `Tag` | `label`, `on`, `onFlip` |
| Framed box | `Card` | `tone`: surface (filters, nothing found) or a category (details, more room inside); `label` |
| Nothing found, inside a `Card` | `EmptyArea` | `title`, `action` |
| Name of the app, name of the shown project | `Heading` | `level`: page, title |
| Sentences, blank lines kept | `Paragraph` | one text |
| Category and facts in the details | `Caption` | `tone`: strong, soft |
| Message above the list | `Notice` | `tone`: plain, done, error. They look the same; an error is read out at once |
| Project in the grid | `ProjectCard` | `name`, `summary`, `tone`, `icon`, `iconLabel`, `stars`, `tags`, `selected`, `onPick` |

## Do not
- No category colour for anything that is not that category.
- No second look for "chosen" beside the dark one.
- No purple gradients, glass effects or emoji as icons.
