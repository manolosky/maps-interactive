# Developer Technical Guide

This document summarizes the package architecture, the purpose of key files, the workflow for enhancements and fixes, and the steps to run, test, and publish the package.

## Architecture and Key Files

- `src/index.ts`
  - Package entry point.
  - Exports the `USMap` component and the imperative API `renderUSMap(options)` for non-React integrations.
  - Re-exports types (`USMapProps`, `StateDatum`, `MapData`, etc.) and the event name (`EVENT_NAME`).

- `src/USMap.tsx`
  - React component that:
    - Injects the US SVG map into the DOM.
    - Attaches hover/click listeners to each state `<path>`.
    - Manages the tooltip and the active state (only one active at a time).
  - State classes applied:
    - `state-inactive`: `count === 0` or `inactive === true` or the state is included in `statesOff`.
    - `state-default`: `count > 0` and not inactive.
    - `state-active`: when the user clicks the state.
  - Emits `CustomEvent('usmap:stateClick')` with `detail = { code, name, count, label }` and invokes `onStateClick` if provided.

- `src/utils.ts`
  - `EVENT_NAME`: package event name.
  - `toDataMap(...)`: normalizes custom data per state into a `Map` for O(1) access.
  - `getStateClass(...)`: determines the CSS class of a state based on business rules.
  - `isTwoLetterCode(...)`: validates two-letter state postal codes (A–Z).

- `src/types.ts`
  - Package types: `USMapProps`, `StateCodeUS`, `StateDatum`, `MapData`, etc.
  - Initial version supports only `country: 'US'`.

- `src/styles.css`
  - Minimal styles for the container, states (`.us-state`) and tooltip (`.us-map-tooltip`).
  - State classes (`state-inactive`, `state-default`, `state-active`) are designed for consumer overrides if desired.

- `us_map.svg` (repo root)
  - Source of truth for the US SVG map. Each state is identified by a two-letter `id` (e.g., `CA`, `TX`, `NY`).
  - Imported as text by the component (via `tsup` loader) and inserted into the DOM.
  - If updated, keep state `id`s and each `<path>` `data-name` to avoid breaking behavior.

- `tsup.config.ts`
  - Build configuration using `tsup` (ESM + CJS + dts + minify + sourcemap).
  - Loads `.svg` as text and copies `.css`.

- `tsconfig.json`
  - TypeScript strict mode, JSX `react-jsx`, paths and test types.

- `.eslintrc.cjs`
  - ESLint + `@typescript-eslint` + `react` + `react-hooks`.
  - Rules suited for modern TypeScript and React 18/19.

- `vitest.config.ts`
  - Test configuration with `Vitest` and `jsdom` environment.

- `test/USMap.test.tsx`
  - Render/hover/click/state tests using `@testing-library/react` with an SVG mock.

## Code Conventions

- TypeScript 5+, React 18/19, ES modules.
- Prefer Yoda conditions: `(0 === value)` instead of `(value === 0)`.
- Explicit types for public functions; avoid `any`.
- React state and effects must follow `react-hooks` rules.
- Minimal and predictable CSS; prefer classes to inline styles.

## Run the Project (Development)

```bash
npm i
npm run dev   # tsup --watch
```

To integrate locally (without publishing) in a consuming app:

```bash
npm link        # in this repo
# then in the consumer project
npm link @manuel/maps
```

## Tests and Lint

```bash
npm run test    # vitest (jsdom)
npm run lint    # eslint
```

Recommendation: run both before opening a PR.

## Workflow for Enhancements and Fixes

1. Create a descriptive branch: `feat/new-feature` or `fix/bug-description`.
2. Implement changes while keeping:
   - Strict typing and ESLint rules.
   - Low coupling and small functions.
   - State rules (inactive/default/active) and the `EVENT_NAME` contract.
3. Add/update tests in `test/` that cover the new logic.
4. Verify locally:
   ```bash
   npm run lint && npm run test && npm run build
   ```
5. Open a PR describing the change, impact, and any migration steps.

### Adding Support for Another Country (Future)

- Extend `CountryCode` and introduce new subdivision types.
- Provide the corresponding SVG with stable ids per subdivision.
- Abstract map selection (currently “US” is hardwired in `USMap.tsx`); ideally factor a `MapRenderer` layer that takes `country` and `svgText`.
- Add tests for the new map.

### Changing Style or State Logic

- Adjust `src/styles.css` (or expose additional props if consumers need more control).
- Review `getStateClass(...)` if criteria change (e.g., introducing a “warning” state).
- Maintain the “single active state” rule unless the contract changes.

### Updating the SVG

- Edit the root `us_map.svg` file.
- Keep each state `<path>` `id` and `data-name`.
- Validate visually and with tests that states remain interactive.

## Publish / Release (npm)

Requirements:
- Permissions to publish the package on `npm`.
- Logged in to npm CLI: `npm login`.

Steps:

```bash
npm run build
# Optional: inspect the tarball contents
npm pack
# Bump version (semver): patch/minor/major
npm version patch
# Publish publicly
npm publish --access public
```

Tags and releases (optional, recommended):
- Create a git tag for the version: `git tag vX.Y.Z && git push origin vX.Y.Z`.
- Maintain a CHANGELOG (e.g., Changesets).

## Troubleshooting

- Tooltip doesn’t appear: ensure the container exists and is not hidden by CSS. The component creates `.us-map-tooltip` inside the main container.
- Click without event: confirm the state is not inactive (`statesOff`, `inactive: true` or `count === 0`). Only `default`/`active` emit.
- SVG ids changed: revert to two-letter ids (e.g., `CA`, `TX`). Interactivity relies on them.

## Suggested Roadmap

- Accessibility (ARIA roles/labels, keyboard navigation).
- Theming (CSS-in-JS or CSS variables).
- Multi-country support with a configurable `MapRenderer` layer.
- CI/CD (lint + test + build + release).


