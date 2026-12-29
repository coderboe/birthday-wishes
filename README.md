# Birthday Wishes v2.0 — A Cinematic Birthday Experience

A static, responsive birthday celebration for GitHub Pages.

- Cinematic night-sky design, interactive cake and gift, original love letter, synchronized Japanese messages, and the existing audio.
- User-controlled play/pause/replay; no autoplay. Fireworks respect reduced-motion preferences.
- A countdown can be set on the page (not stored or sent anywhere) or configured in `config/birthday.json`.
- Photo album: explicitly selected images only, with a full-size viewer and optional slideshow. No analytics, remote CDN, or external image requests.

## Customize

Edit `config/birthday.json`:
- `recipient`: public greeting.
- `birthdayDate`: a local calendar date in YYYY-MM-DD format, or null to let the visitor choose. Use a future date for a countdown.
- `giftMessage`: surprise text.
- `gallery.enabled`: set true only if you have permission to share the images. Set `gallery.photos` to a list of objects with `src` (e.g. assets/img/example.jpg), `alt`, and optional `caption`. Add the matching local image file.

GitHub Pages and this repository are public. Disabling the album does not make existing tracked assets private; never commit sensitive details or photos. Existing media files are preserved unchanged. Ensure that you have permission to publish all audio and photos.

## Local development

Run `python3 -m http.server 8000` and visit http://localhost:8000. No build step or server-side database is required. The existing Pages workflow deploys pushes to master.
