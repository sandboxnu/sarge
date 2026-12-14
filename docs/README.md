# Sarge Docs

Docusaurus site. Content lives in `docs/` (this folder's `docs/` subfolder).

```bash
cd docs
pnpm install
pnpm start   # dev server at http://localhost:3001/docs/
```

The app serves the built site at `/docs`. `pnpm build` at the repo root runs `pnpm build:docs`, which builds this site into `public/docs/` (gitignored). To try `/docs` in the local app, run `pnpm build:docs` once.
