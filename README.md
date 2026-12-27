# Study Resources

A small static website with downloadable files for Math, English, and Individuals & Societies.

**To open it:** double-click `index.html`. No server or install needed.

## Add a file

1. Drop it into the right folder:
   - `resources/math/`
   - `resources/english/`
   - `resources/individuals-societies/`
2. In a terminal, from this folder, run (needs [Node.js](https://nodejs.org) 18 or newer):

   ```bash
   node scripts/build-manifest.mjs
   ```

3. Refresh the page.

Removing or renaming a file works the same way: change it in the folder, run the script, refresh.

The file name is the title shown on the site, so name it the way you want it to read. Files that start with `_` or `.` are skipped.

## Filters

- **PDF:** PDF files
- **Docs:** Word, text and Markdown files
- **Images:** PNG, JPG and other pictures
- **Other:** spreadsheets, ZIP folders and everything else

## What's in here

```
index.html           the page
styles.css           colors and layout, light and dark
app.js               subjects, search, filters, downloads
resources-data.js    generated file list
resources/           the files people download
offline/             generated copies, used only when index.html is opened from disk
scripts/             build-manifest.mjs, which makes the two generated parts
```

Why `offline/` exists: Chrome, Edge and Brave ignore the download setting on pages opened from disk and show the file in a tab instead. The copies get around that, so one click always downloads.

## Put it online

Upload the folder to any static host, such as GitHub Pages or Netlify. You can leave out `offline/` and `scripts/`, because a hosted site does not use them.

Keep the empty `.nojekyll` file. It tells GitHub Pages to serve every file as it is, so Markdown files stay downloadable.
