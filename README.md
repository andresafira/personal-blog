# André’s notebook

A static Astro site for technical writing, projects and climbing. The home page introduces you and links to the three sections. The sample articles are editable.

## Run locally

Use Node.js 22.23.4 or newer as specified in package.json. From the repository root, run `npm ci` on a fresh checkout, then:

```sh
npm run dev -- --background
npm run dev -- status
```

Open [the notebook](http://localhost:4321/personal-blog/) using the port reported by Astro. Run `npm run dev -- logs` for diagnostics and `npm run dev -- stop` when finished. Run `npm run build` to regenerate dist and validate content. Use `npm run preview` to serve the production build. Edit source files, never dist.

## Personalize the site

- Change the author in `src/lib/site.ts`. The greeting and header use the first word. Edit your introduction and index icons in `src/pages/index.astro`.
- `src/layouts/Layout.astro` owns the document, navigation, footer and theme switch. The first visit follows the system theme. A manual choice is stored in that browser.
- Edit the color variables and responsive layout in `src/styles/site.css`. The mountain drawing lives in `src/components/Ridge.astro` and the tab icon in `public/mark.svg`.

## Record and publish climbs

1. Open **Climbing → Add climb**. Enter a Font grade, type, ascent date and place. Both types use the same grade order. Lowercase letters become uppercase. The grade list checks notation and ordering, not whether a particular grade has been climbed.
2. Add the optional climb name, ascent style, free-form styles, length in meters or a comment. Drop a JPEG, PNG, WebP or AVIF into the photo area, or use its file picker. Preview it before saving. The browser stores a resized JPEG (up to 1280 pixels on the longest side) with the entry in IndexedDB. Exported JSON includes this photo and can be published directly. Existing photo references in JSON still accept HTTPS URLs or filenames in `public/climbs/`.
3. Save. An entry marked **Local** exists only in this browser profile on this origin. Localhost, preview ports and GitHub Pages have separate storage. Clearing site data can erase local entries. Anyone visiting can use their own local log without changing yours.
4. Choose **Export JSON** to download published and local entries together. Back up this file before removing records. Review dates, locations, photo metadata and comments before making them public.
5. Compare the export with the latest `src/content/climbs.json`. Replace that file if the export contains every entry you want to keep. Otherwise merge by ID, retaining any newer records from other devices. Keep IDs stable and unique. Build and review the Git diff before committing.
6. The existing GitHub Actions workflow deploys pushes to main when Pages is enabled for Actions. Once published, the repository version takes precedence over a local entry with the same ID. Local copies remain stored, so deleting a published record can reveal its old local copy. Remove that copy in the browser if needed.

Choose **Edit climb** on any entry to change its details, replace its photo or remove the photo. Saving keeps the same climb ID and updates the totals and progression. Edits to published climbs are marked **Edited locally**. Export the log to publish them through the repository, or use **Restore published version** to discard your browser override. Closing the editor without saving discards the form changes. Here is one example object inside a complete file:

```json
[
  {
    "id": "example-001",
    "grade": "6A+",
    "type": "Boulder",
    "date": "2026-05-14",
    "place": "Fontainebleau",
    "ascent": "Worked",
    "styles": "Slab, outdoors",
    "meters": 4,
    "comment": "The last move needed a higher left foot."
  }
]
```

Only the first five keys are required. Use `Lead` or `Boulder`. Omit unknown lengths. Both types contribute to total meters when a length is present. Sorting changes display order only. The log requires JavaScript.

## See monthly progression

Open **Climbing → View progression**. Bars count logged climbs in each calendar month. The step chart shows the highest Font grade logged in each month, across both lead and boulder entries. Empty months show zero climbs and a gap in the grade chart. Scroll horizontally to explore a long history.

## Write a note or project

Create `src/content/notes/binary-search.md` with the following content. For a project, use `src/content/projects/` instead.

```md
---
title: Binary search
description: How to choose an invariant for the loop.
date: "2026-12-07"
---

Start with a sorted array. Which part can we rule out?
```

The filename determines the URL, here `/personal-blog/notes/binary-search/`. Use Markdown headings, links and fenced code blocks, or .mdx for embedded Astro components. All articles appear automatically, newest first. Remove or replace the starter files `notes/grades.md` and `projects/notebook.md` when ready. Keep unpublished drafts outside these folders.

## Extend the architecture

- **Writing.** `src/content.config.ts` defines and validates both collections. `src/pages/[...path].astro` generates their lists and article pages. To add a similar section, register another collection, include its slug in getStaticPaths, add its metadata in `src/lib/site.ts` and a matching icon in the homepage array.
- **Standalone pages.** Create a file such as `src/pages/about.astro`, wrap its content in Layout, and add navigation metadata and an icon if desired. Use the url helper from `src/lib/site.ts` for internal links. It respects the GitHub Pages base in `astro.config.mjs`.
- **Climbing.** `src/lib/climbs.ts` shares validation between build and browser and defines difficulty order. `src/pages/climbing.astro` validates published data and renders the form. `src/lib/log-ui.ts` handles browser storage, sorting, totals and export. The optional JSON field `name` appears between grade and place. `src/lib/photo.ts` prepares attachments, `src/lib/climb-storage.ts` persists them with local records and imports the previous browser log on first use, and `src/lib/progression.ts` aggregates the charts.
- **Future sync.** For automatic cross-device publishing, move writes behind an authenticated API. Keep credentials out of client scripts and public files.

After changes, build and check both themes at phone and desktop widths. Try a 6B lead with 12.5 meters and a newer 6A+ boulder without a length. Expect 12.5 meters and one of each type. Hardest first should show the lead, newest first the boulder. Refresh, export, verify both IDs, then remove the test entries.
