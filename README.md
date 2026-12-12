# SOMYA Birthday Website

A lightweight birthday microsite built with plain HTML, CSS and JavaScript.

## Files
- `index.html` — page structure
- `style.css` — responsive styling and animations
- `script.js` — countdown and interactions
- `assets/images/` — add your photos here

## Add your photos
Put your images in `assets/images/` and use these exact filenames:
- `memory-1.jpg`
- `memory-2.jpg`
- `memory-3.jpg`
- `memory-4.jpg`
- `memory-5.jpg`
- `memory-6.jpg`

You can use `.png` or `.webp` too, but then update the matching `src` in `index.html`.
For best performance, resize photos to around 1200px wide and compress them before uploading.

## Preview locally
Open `index.html` in a browser. For a smoother local development workflow, use VS Code's Live Server extension.

## Publish on GitHub Pages
1. Create a GitHub repository, for example `somya-birthday`.
2. Upload `index.html`, `style.css`, `script.js`, and the `assets` folder to the repository root.
3. Go to **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and use the generated URL.

## Countdown dates
The countdown is configured for 13–15 December and uses the `Asia/Kolkata` timezone.
The birthday reveal is set to midnight IST on 15 December.
To change the year or date, edit `BIRTHDAY_MONTH`, `BIRTHDAY_DAY`, and `REVEAL_HOUR` in `script.js`.

## Notes
- The music player is intentionally not included yet.
- No video assets are included.
- This is a static site: date-based reveals are presentation logic, not secure access control. Anyone inspecting the source can view the page content.
- Replace the sample messages and captions with your own before publishing.
