# Before & After Builder

This is a self-contained browser app for creating before-and-after composites from two uploaded photos.

## Features

- Drag-and-drop uploads for before and after images
- Side-by-side or top-and-bottom layout
- Square, portrait, and landscape export formats
- Optional labels
- Independent zoom and X/Y positioning for each image
- Adjustable split position for uneven portrait/landscape pairings
- Drag-to-reframe support in the preview canvas
- One-click PNG download

## Run It

Because this project is plain HTML, CSS, and JavaScript, you can open `index.html` directly in a browser.

If you prefer serving it locally, run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy To GitHub Pages

1. Create a new GitHub repository.
2. Upload these files to the repository root:
   `index.html`, `styles.css`, `app.js`, `.nojekyll`
3. In GitHub, open `Settings` -> `Pages`.
4. Under `Build and deployment`, choose `Deploy from a branch`.
5. Select your main branch and the `/ (root)` folder.
6. Save, then wait for GitHub to publish the site.

Your app will be available at a URL like:

`https://yourusername.github.io/your-repo-name/`

## Files

- `index.html` contains the app structure
- `styles.css` contains the interface styling
- `app.js` handles uploads, rendering, and export
- `.nojekyll` helps GitHub Pages serve the site as plain static files

## Reframing

Use the `Image Framing` section to adjust each photo independently:

- Increase `Zoom` if you need tighter framing
- Use `Horizontal Position` and `Vertical Position` to move each image inside its panel
- Drag directly inside the before or after panel to move that image
- `Drag Target` remains available if you want to fine-tune with the sliders

Use the `Layout` section to resize the before and after panels:

- Adjust `Split Position` with the slider
- Drag the divider directly in the preview to move the split line
