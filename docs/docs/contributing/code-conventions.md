---
sidebar_position: 3
---

# Code Conventions

## Formatting & Linting

Sarge uses [Prettier](https://prettier.io/) for formatting and [ESLint](https://eslint.org/) for linting.

Prettier is configured in `.prettierrc`:

- 4-space indentation (`tabWidth: 4`)
- Single quotes, semicolons, trailing commas (ES5 style)
- 100 character print width
- `prettier-plugin-tailwindcss` is used to automatically sort Tailwind class names

`.prettierignore` excludes `node_modules`, lockfiles, build output (`.next/`, `out/`, `build/`, `dist/`), generated Prisma client code (`src/generated/`), config files (`*.config.js`/`*.config.ts`), and the Docusaurus docs site (`docs/build/`, `docs/.docusaurus/`, `public/docs/`).

ESLint is configured in `eslint.config.mjs`, built on `next/core-web-vitals` and `next/typescript`, plus `@typescript-eslint` rules. Notable rules:

- `consistent-type-imports` — use `import type` for type-only imports
- `no-restricted-imports` — relative parent imports (`../`) are disallowed; use the `@/` absolute import alias instead
- `prefer-nullish-coalescing`, `prefer-optional-chain`, `no-var`, `prefer-const`, `object-shorthand`, `prefer-template`
- `no-console` (warns, but allows `console.warn`/`console.error`)
- `no-explicit-any` and `no-non-null-assertion` are warnings, not errors

The Docusaurus docs site (`docs/`) and generated/Prisma directories are excluded from linting since they have their own toolchain.

Run these locally with the project's pnpm scripts:

```bash
# Check formatting
pnpm prettier:check

# Auto-fix formatting
pnpm prettier:fix

# Lint (fails on any warning)
pnpm lint

# Auto-fix lint issues where possible
pnpm lint:fix
```

## Continuous Integration

Every pull request against `main` triggers the `CI` workflow (`.github/workflows/ci.yml`), which runs three checks:

- **Prettier** — `pnpm prettier:check`, failing if any file is not formatted per `.prettierrc`
- **Linting** — `pnpm lint` (`eslint . --max-warnings=0`), failing on any lint warning or error
- **Prisma Format** — `npx prisma format --check`, failing if the Prisma schema isn't formatted

All three must pass before a PR can be merged. Make sure to run `pnpm prettier:fix` and `pnpm lint:fix` before pushing to avoid CI failures.

## PR Workflow

1. Branch off of `main`.
2. Make your changes and push your branch.
3. Open a pull request against `main`. GitHub assigns the PR a number (e.g. `#367`), which is referenced in the merge commit.
4. CI runs automatically (Prettier, lint, and Prisma format checks) — fix any failures.
5. Wait for review and address feedback before merging.
