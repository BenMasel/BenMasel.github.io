# benmasel.github.io

My personal site: articles, projects and the tools I use. SvelteKit, prerendered
to static files and deployed to GitHub Pages on every push to `main`.

## Writing

All content lives in [`content/`](content/), which is an **Obsidian vault**.
Open that folder (not the repo root) as a vault in Obsidian.

| Folder                 | What it is                                                         |
| ---------------------- | ------------------------------------------------------------------ |
| `content/articles/`    | Articles → `/articles/<slug>`                                      |
| `content/projects/`    | Projects → `/projects/<slug>`                                      |
| `content/glossary/`    | Glossary terms, shown as hover tooltips when linked from a note    |
| `content/skills/`      | One folder per skill containing a `logo.svg`                       |
| `content/attachments/` | Images and files; Obsidian puts pasted images here                 |
| `content/templates/`   | Obsidian templates (not published)                                 |
| `content/about.md`     | The About blurb on the home page                                   |

### New article

1. In Obsidian, create a note in `articles/` and insert the **Article** template.
2. Name the file after the title, e.g. `UART vs SPI.md`. The URL becomes
   `/articles/uart-vs-spi`. (Renaming a published note changes its URL.)
3. Write. Preview with `bun run dev`; drafts show up there with a "draft" badge.
4. To publish, delete the `draft: true` line, then commit and push.

### Frontmatter

Only `date` is needed for a published article, and the template fills it in.

| Field         | Applies to          | Notes                                                       |
| ------------- | ------------------- | ----------------------------------------------------------- |
| `date`        | articles            | `YYYY-MM-DD`. Required unless the note is a draft.          |
| `draft`       | articles, projects  | `true` hides the note from the live site.                   |
| `title`       | articles            | Overrides the filename as the title.                        |
| `name`        | projects            | Overrides the filename as the name.                         |
| `slug`        | articles, projects  | Pins the URL, e.g. to keep it stable after a rename.        |
| `description` | articles, projects  | Defaults to the first paragraph.                            |
| `project`     | articles            | `"[[Project name]]"`; the project page lists the article.   |
| `url`, `repo` | projects            | Shown as "visit" / "source" links.                          |
| `image`       | projects            | `"[[screenshot.png]]"` from attachments, or a URL.          |
| `skills`      | projects            | e.g. `[Svelte, TypeScript]`; names of `content/skills/` folders. |
| `featured`    | projects            | `true` shows it on the home page.                           |

### What works in notes

- `[[Note]]`, `[[Note|label]]` and `[[Note#Heading]]` link to articles and projects.
  Links to notes that don't exist yet render as plain text, with a warning in dev.
- `[[UART]]`, where `UART` is a note in `glossary/`, becomes a numbered hover tooltip, and
  the article ends with a glossary of the terms it used. A glossary note is just
  the definition as its first paragraph.
- `![[diagram.png]]` and `![[diagram.png|400]]` embed images from `attachments/`.
- `$inline$` and `$$block$$` math (KaTeX), `> [!note]` callouts, `==highlights==`,
  footnotes, tables, task lists and syntax-highlighted code blocks.
- `%% comments %%` are never published.
- Interactive components: see [`src/lib/demos/`](src/lib/demos/README.md).

Notes are plain data, so `{`, `<` and other characters in prose are always safe.

## Developing

```sh
bun install
bun run dev      # http://localhost:5173
bun run check    # type-check
bun run build    # prerender to build/
```

The markdown pipeline is in `src/lib/server/markdown/` and the content model in
`src/lib/server/content.ts`.
