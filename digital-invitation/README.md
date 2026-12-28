# InvitationSyari

Free, open-source digital invitations. Static HTML, CSS and JavaScript: no build step, no backend.

## Status
| Phase | Scope | Status |
|---|---|---|
| 1 | Landing page, navigation, six-template catalog, previews, responsive layout | Done |
| 2 | Editor, validation, media previews, LocalStorage | Done |
| 3 | Public invitation page, countdown, maps embed, music, WhatsApp sharing | Done (no music) |
| 4 | RSVP and guest wishes (local) | Done (Google Sheets) |
| 5 | Testing, performance, deployment | Not started |

The editor keeps drafts (text and resized photos) in `localStorage`; the chosen audio file is previewed but not saved.

## Run locally
    python3 -m http.server 8000
Open http://localhost:8000

## Deploy to GitHub Pages
1. Create a repository and push the **contents** of this folder to the `main` branch (include `.nojekyll`).
2. In the repository: Settings → Pages → Source: "Deploy from a branch".
3. Choose `main` and `/ (root)`, then save.
4. The site appears at `https://USERNAME.github.io/REPOSITORY/`.

All paths are relative, so subdirectory hosting works.

## Preview links
`preview/index.html?template=sakinah&to=Bapak+Ahmad`

Template ids: sakinah, mawaddah, rahmah, nusantara, hilal, raudhah.

## Add a template
Add an entry in `assets/js/templates.js`; add a `.frame-*` or `.pattern-*` rule in `assets/css/templates.css` if needed.

## Credits and license
Fonts (SIL OFL, see `assets/fonts/LICENSE-*`): Cormorant Garamond, Plus Jakarta Sans, Amiri.
No project license has been chosen yet. Add a `LICENSE` file (MIT is a common choice) before publishing as open source.

## Backend (Google Apps Script)
1. Create a Google Sheet, open Extensions > Apps Script, paste `apps-script/Code.gs`, save.
2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
3. Put the `/exec` URL in `assets/js/config.js`.

After changing the code: Deploy > Manage deployments > edit > New version, so the URL stays the same.
