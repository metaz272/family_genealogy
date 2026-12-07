# Kossowski family genealogy site

Bilingual (Polish / English) static site. No build step, no server. Hosted free on GitHub Pages.

## Publish on GitHub
1. Create a new repository on github.com (for example `pogoda-genealogy`), public.
2. Upload everything in this folder to the repository root (keep the `.nojekyll` file).
3. Repository **Settings → Pages → Build and deployment**: Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
4. After about a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

Preview on your computer: run `python3 -m http.server` in this folder and open http://localhost:8000.

## Edit the introduction
Text is in `content/introduction.pl.txt` (Polish) and `content/introduction.en.txt` (English), written about Henryk Pogoda in the third person. Each section starts with a line beginning `## `; line breaks inside a section are kept. The quote block starts with `## ~quote`: put the quote on the line beginning `> ` (it is shown in italics) and the author on the next line.

## Add photos
The photos from the book's sample pages are already in `images/`. For new ones, copy the file into `images/` and add an entry to `data/media.json`; a missing file shows a placeholder with its name. To add a photo, add one entry to `media.json` (caption in `pl` and `en`, list of person ids).

## Add people, events, links
- `data/people.json`: `first`, `last`, optional `maiden`, `born`, `died`, `note` in `pl` and `en`. Every person shows first name, last name and maiden name when known.
- `data/links.json`: `parent` (from parent to child) and `spouse` edges between person ids.
- `data/events.json`: `date` as printed, `sort` as a number (YYYYMMDD, use zeros for unknown parts), text in `pl` and `en`.
- `data/families.json`: surnames from the book's opening chart (loose connections, not a tree).
Events about writing the book are left out on purpose.

## Colours
All colours are CSS variables at the top of `css/style.css`.

## Updating the site later
Uploading a file with the same name replaces it, so nothing has to be deleted first (delete only files you no longer want). Easiest routes: GitHub Desktop (clone once, copy the new files over the local folder, Commit, Push) or `git add -A && git commit -m "Update" && git push`. On github.com, "Add file → Upload files" also works: drag the unzipped contents (not the zip) into the page and commit.
