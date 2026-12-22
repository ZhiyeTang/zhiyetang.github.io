# Bilingual portfolio content

The LED portfolio reads `work.md`, `research.md`, and `patents.md` from `books/en` and `books/zh`. The other Markdown files in those directories are archived drafts.

Use a level-one heading to group entries and level-two headings for individual entries.

```md
# Research

## Project title

Project description and [paper link](https://example.com).
```

Headings from level three onward stay inside the entry. The renderer supports paragraphs, lists, blockquotes, images, emphasis, links, and inline code. A line containing only `---` separates text blocks. Long pages scroll vertically.

The first three entries in `research.md` appear on the home, research, and life pages. Use `Short name: Title` in English or `简称：标题` in Chinese. Put an optional italic publication line before the first paragraph. The research page uses that paragraph as the summary. The full archive at `#research/2` shows all research entries and patents.
