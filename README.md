# Bharath Kumar, video editor and videographer

A 3D portfolio site. Plain HTML, CSS and JavaScript with a three.js scene, hosted on GitHub Pages.

- `index.html` holds the text and contact details
- `style.css` holds the look
- `src/main.js` holds the video, design and job lists; `src/stage.js` is the 3D camera
- `app.js` is built from `src/`. After changing `src/`, rebuild it:

```
npm install three esbuild
npx esbuild src/main.js --bundle --minify --target=es2020 --outfile=app.js
```
