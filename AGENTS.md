# Frontend Development Rules

## Scope

- Only change this frontend unless the user explicitly authorizes backend changes.
- Treat the running Go API as the source of truth. Do not implement against stale docs or imagined endpoints.
- Keep changes focused on the requested user flow. Do not mix unrelated refactors into integration work.

## Architecture

- Components render state and emit user actions. They must not call `fetch` directly.
- HTTP concerns live in `src/api`: base URL, serialization, response parsing, and API errors.
- Convert API DTOs to frontend domain types at the HTTP boundary. Components and stores use camelCase only.
- Zustand stores coordinate shared application state. Keep transient form and selection state local to components.
- Maintain one authoritative source for diagram nodes and edges.
- Depend on small functions and TypeScript interfaces. Do not add DI containers, generic repositories, base classes, or use-case wrappers without demonstrated duplication.

## SOLID Without Ceremony

- Give each module one clear reason to change.
- Extend resource-specific behavior through typed data and focused functions instead of growing conditional UI components.
- Keep interfaces narrow and owned by their consumer.
- Add an abstraction only when it removes concrete duplication from at least two real flows.
- Prefer composition and pure mapping functions over inheritance.

## Remote State

- Every remote operation must expose loading and failure states where the user acts.
- Disable duplicate submissions while a request is pending.
- Never convert an HTTP or network failure into a successful result.
- Use `VITE_API_BASE_URL` for deployed environments and the Vite proxy for local development.
- Never log, persist, or place AWS secret keys in shared read models.

## Diagram Data

- Saving must preserve node identity, position, resource properties, and edge endpoints.
- Any graph mutation invalidates prior validation.
- Loading another diagram must clear history, selection, validation, and data from the previous diagram.

## Quality

- Keep TypeScript strict and avoid untyped DTOs.
- Test or verify the happy path, API failure, and network failure for changed remote flows.
- Run `pnpm lint` and `pnpm build` before considering work complete.
- Do not add a new dependency unless the existing toolchain cannot reasonably solve the problem.
