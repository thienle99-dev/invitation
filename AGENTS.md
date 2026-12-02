# Repository Guidelines

## Project Structure & Modules

This repository is a small Vue 3 invitation site built with Vite. `index.html` is the HTML shell, `src/main.js` mounts the app and imports global styles, `src/App.vue` contains the page markup and interactions, and `src/style.css` contains the visual system and responsive styles. `vite.config.js` enables Vue single-file components. Dependency versions are managed in `package.json` and `pnpm-lock.yaml`. There is no dedicated test or assets directory currently; add assets under `src/assets/` if needed.

## Development & Build Commands

- `pnpm install` installs dependencies from the lockfile.
- `pnpm dev` starts the Vite development server; open the local URL printed in the terminal.
- `pnpm build` creates the production site in `dist/`.
- `pnpm preview` serves the production build locally for a final visual check.

Use pnpm for dependency changes so `pnpm-lock.yaml` stays synchronized. If pnpm blocks an install script, review the package and approve only the required build script.

## Coding Style & Naming

Use two spaces for indentation in Vue, JavaScript, CSS, and JSON. Keep Vue page behavior in `<script setup>` and use Vue refs or directives for interactive state rather than querying or mutating rendered content directly. Use descriptive camelCase names for JavaScript state and handlers, kebab-case for CSS classes, and keep styles grouped by component or section. Preserve the established vintage paper palette, typography, responsive layout, and reduced-motion support when changing the invitation.

## Testing & Quality Checks

No automated test framework or test script is configured. For UI or behavior changes, run `pnpm build` to catch Vue and bundling errors, then use `pnpm dev` or `pnpm preview` to inspect the affected page at desktop and mobile widths. Check that existing navigation, map links, QR display, and RSVP interactions still work when touched.

## Commits & Pull Requests

Git history is not available in this checkout, so no repository-specific commit format can be inferred. Use a short imperative commit subject, such as `Refine invitation details section`. Pull requests should describe the visible and behavioral changes, list verification commands and results, link relevant issues when applicable, and include screenshots for visual changes.

## Configuration & Safety

Keep secrets and private credentials out of client-side Vue files and committed configuration. Public links and embed URLs belong in the page only when they are intended to be visible to guests.
