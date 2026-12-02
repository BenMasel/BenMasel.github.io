# 2. Study notes: one section, topics from folders, optional `order:`

- Status: accepted
- Date: 2026-12-02
- Issue: #16

## Context

We wanted somewhere to publish evergreen writing that isn't an article: advice on university units, and learning notes for languages like Rust and C. Articles are dated posts that feed RSS and the home page, so putting this writing there would bury them, and order it by a date that doesn't matter for notes that keep being edited.

Options considered:

1. A folder under `content/articles/`.
2. Two sections, one for unit advice and one for learning notes.
3. One section, `content/notes/`, with a folder per topic.

## Decision

One section of **Study notes** at `/notes`. Unit advice is just the `Units` topic, next to `Rust`, `C` and so on. Curated collections (e.g. `My favourite CLI tools`, one Study note per tool) are topics too: they need the same things (an intro, an optional reading order, evergreen pages), so they get no separate section or kind. As in [ADR 0001](0001-cv-categories-from-folders.md), **the folder name is the topic, verbatim**, and a new folder is a new topic with no code change.

It deliberately differs from the CV in two ways:

- **Topics are alphabetical, not pinned in code.** The CV pins `cvOrder` so recruiters see Education first. No reader of Study notes needs a particular topic first.
- **Notes within a topic can set an optional `order:`.** Credentials are naturally ordered by date; Study notes aren't, but a learning series (Ownership before Lifetimes) needs a reading order. Notes with `order:` come first, ascending, then the rest alphabetically. Numbered filename prefixes were rejected for the same reason as in ADR 0001.

A topic can have an optional intro: a note named after its folder (`Rust/Rust.md`), following Obsidian's folder-note convention.

The domain term is "Study note", not "note", because in this vault "note" already means any Markdown file (and the internal `Note` type in `src/lib/server/content.ts` means the same).

## Consequences

- Don't "fix" the two sections to match each other: their ordering rules differ on purpose.
- Unit-specific fields (year, grade, …) can be added later as optional frontmatter, or the `Units` topic split into its own section if it outgrows this shape.
- A topic intro named like another note (e.g. a glossary term `Rust`) fails the build, because note names are vault-unique.
- Two topic folders that slugify alike (`C` and `C++` both become `c`) fail the build. Give one an intro note with a `slug:` (e.g. `C++/C++.md` with `slug: cpp`); an intro's `slug:` sets its topic's URL.
