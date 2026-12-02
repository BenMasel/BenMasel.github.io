# Glossary

## CV

The `/cv` page: a scannable record of Ben's Credentials, grouped by category and mirroring a traditional CV. The site is the source of truth; any PDF CV is generated from the same content rather than maintained separately.

_Avoid_: "résumé", "credentials page".

## Credential

One entry on the CV: a degree, leadership role, award, competition, certification, course, and so on. Stored as one note in `content/cv/<Category>/`, where the folder name is the Credential's category.

_Avoid_: "CV item", "achievement".

## Study note

One page in the `/notes` section: evergreen writing such as advice on a university unit, learning notes on Rust or C, or one entry in a curated collection (a write-up of one tool in "My favourite CLI tools"), edited over time rather than published once. Stored at `content/notes/<Topic>/`, where the folder name is the note's **Topic**.

_Avoid_: "note" on its own (in this vault that means any Markdown file), "learning note", "article".

## Topic

A group of Study notes: either a subject (`Rust`, `C`, `Units`) or a curated collection (`My favourite CLI tools`). Both work the same way. One folder under `content/notes/`; it can have an optional intro note named after the folder.

_Avoid_: "collection" as a separate concept; a collection is just a Topic.

## Vault

The Obsidian vault in `content/` where everything on the site is written: Articles, Projects, Credentials, Study notes, glossary terms and standalone pages such as About. Any Markdown file in it is a "note". Where a note sits in the vault decides what kind of note it is. The site is built from the vault, and the vault is the source of truth.

_Avoid_: "content layer", "content folder", "loader".
