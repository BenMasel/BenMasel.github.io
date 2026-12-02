# 1. CV categories come from folders; their order is pinned in code

- Status: accepted
- Date: 2026-12-02
- Issue: #10

## Context

The CV page groups Credentials into categories (Education, Leadership, Awards & Competitions, Certifications & Courses, …). Content is authored in an Obsidian vault under `content/`. We wanted it to be easy to add, rename, or reorganise categories without touching code, but still guarantee that Education comes first so recruiters find the degree immediately.

Options considered:

1. A `kind:` frontmatter field per note, with labels and order defined in code.
2. One folder per category under `content/cv/`, where the folder name is the heading.
3. Numbered folder prefixes (`01 Education`) stripped for display.

## Decision

Each category is a folder under `content/cv/`, and **the folder name is the section heading, verbatim**. Moving a note between folders recategorises it, and creating a folder creates a category, with no code change needed.

Section order comes from a `cvOrder` list in `src/lib/site.ts`. Categories in the list appear in that order; any folder not in the list is appended alphabetically. Categories with no Credentials are hidden.

## Consequences

- Labels live in the vault, but ordering lives in code. This split is deliberate: order rarely changes, and numeric prefixes would make renaming and reordering tedious in Obsidian.
- Renaming a folder that is pinned in `cvOrder` silently demotes it to the alphabetical tail until `cvOrder` is updated.
- Folder names must be display-ready (e.g. `Awards & Competitions`).
