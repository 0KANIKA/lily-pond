# Kanika's Little Lily Pond

Frontend-only prototype built with HTML, CSS and vanilla JavaScript. It uses localStorage for demonstration wishes and intentionally does not treat private wishes as secure; a real database/API must enforce privacy before public deployment.

## Run locally

From this folder, use any static server, for example:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

Optional audio files can be placed in `assets/audio/` (currently the prototype references `meow-1.mp3` when available and fails silently when it is not). No copyrighted music or recordings are bundled.

## GitHub Pages

Commit the folder to a repository, enable GitHub Pages for the branch/folder containing `index.html`, and keep asset paths relative. Before public launch, replace localStorage with a server-side data layer that separates public lily metadata from protected private content, validates URLs, rate-limits submissions, and authenticates Kanika's private-message access.
