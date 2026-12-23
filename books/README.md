# Bilingual portfolio content

The LED portfolio reads `work.md`, `research.md`, and `patents.md` from `books/en` and `books/zh`. The other Markdown files in those directories are archived drafts.

Use a level-one heading to group entries and level-two headings for individual entries.

```md
# Research

## Project title

Project description and [paper link](https://example.com).
```

Headings from level three onward stay inside the entry. The renderer supports paragraphs, lists, blockquotes, images, emphasis, links, and inline code. A line containing only `---` separates text blocks. Long pages scroll vertically.

The first three entries in `research.md` appear on the home, research, and life pages. Use `Short name: Title` in English or `简称：标题` in Chinese. Put an optional italic publication line before the first paragraph. The research page uses that paragraph as the summary. The Research page lists publications and patents below the featured projects, followed by the remaining entries from `research.md` in full.

## Refresh publications

Run `npm run sync:scholar` with Python 3 to refresh `src/data/scholar.json` from [Zhiye Tang’s Google Scholar profile](https://scholar.google.com/citations?user=qEj-McQAAAAJ). The homepage and Research page share this snapshot. Builds and page loads work without contacting Scholar.

If Scholar requires verification or shows more than 100 papers, open the profile, expand all results, save the page as HTML, and run `npm run sync:scholar -- /path/to/profile.html`. The importer checks the profile ID and article count before replacing the snapshot. It uses the [DBLP author list for DyGSBench](https://dblp.org/rec/conf/icmcs/WangLYWLWWZWZHWCZWYTZWL26) when Scholar truncates that byline.
