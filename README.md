# nikghodki.github.io — personal profile site

Static profile site for Nikhil Ghodki: home summary plus pages for public
GitHub projects, open-source contributions, conferences/talks, paper reviews,
and the Medium blog. No build step — plain HTML/CSS/JS, served by GitHub Pages.

## Pages

| File | Content | Data source |
|---|---|---|
| `index.html` | Hero, stats, focus areas, hub links | static |
| `projects.html` | Public repos (stars, language, links) | GitHub API snapshot (manual for now) |
| `contributions.html` | External PRs by repo | GitHub search snapshot (manual for now) |
| `conferences.html` | Talks timeline | `data/talks.json` |
| `papers.html` | Peer reviews + reading list | `data/reviews.json` |
| `blog.html` | Medium posts | `data/posts.json` (auto via `tools/fetch_blog.py`) |

## Local preview

`conferences`, `papers` and `blog` load JSON at runtime, so they need an HTTP
server (opening the file directly shows a fallback note):

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Editing content

- **Talks** — edit `data/talks.json`: one entry per talk with `title`, `venue`,
  `city`, `date`, `abstract`, `status` (`past` / `upcoming` / `cfp`), optional
  `link`. Empty file → placeholder cards.
- **Reviews / reading** — edit `data/reviews.json` (`reviews[]`, `reading[]`).
- **Repo & contribution pages** — currently hand-maintained snapshots. To
  refresh: repos via `gh repo list nikghodki --visibility public`, PRs via
  `gh api search/issues -f q='type:pr author:nikghodki -user:nikghodki'`.
  (A build script can automate this later.)
  **Important:** that PR search also returns items from private repos the
  account can access — those are deliberately excluded from this public
  site (2026-12-13); do not re-add them, and don't name private repos in
  anything committed here. Public-facing numbers: 14 PRs across 2 repos
  (defenseclaw ×10, defenseclaw-temp ×4).

## Blog automation

1. Set `MEDIUM_HANDLE` at the top of `tools/fetch_blog.py`.
2. Run once: `python3 tools/fetch_blog.py` → writes `data/posts.json`.
3. The weekly GitHub Action (`.github/workflows/update-blog.yml`) keeps it
   fresh automatically — new Medium posts appear on the site with no further
   action. It skips cleanly while the handle is unset.

## Deploy (GitHub Pages)

1. Create the repo `nikghodki.github.io` under the `nikghodki` account and
   push this directory to `main`.
2. Repo → Settings → Pages → Source: **Deploy from a branch**, branch `main`,
   folder `/(root)`.
3. Site goes live at `https://nikghodki.github.io/` (a minute or two).

Optional: point a custom domain (e.g. `nghodki.ai`) at it via a `CNAME` file
and the DNS records GitHub Pages documents.

## Notes

- Dashed cards with an amber `PLACEHOLDER` tag mark data still to be filled
  (talks, reviews, Medium posts).
- The home page hero runs a neural-network canvas animation; it respects
  `prefers-reduced-motion`.