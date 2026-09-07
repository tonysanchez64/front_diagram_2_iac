# Design system

Diagram2IaC is a technical workbench for one administrator. The interface should make the sequence **design → validate → deploy** clear without looking like a generic cloud dashboard.

## Visual direction

- Use IBM Plex Sans for a precise, technical tone.
- Use graphite and navy surfaces with a restrained blue accent.
- Use borders and small surface shifts for hierarchy; reserve shadows for floating or interactive elements.
- Keep corners compact, generally between `0.55rem` and `0.75rem`.
- Use green for validated or successful states, amber for active operations, and red for destructive actions or failures.

## Layout

- Product pages use a compact sidebar and a centered page shell.
- The diagram editor is a dense desktop workspace with a resource palette, canvas, properties, and a deployment drawer.
- General product pages must remain usable on narrow screens. Primary actions stay visible and card actions cannot depend on hover.

## Interaction

- Every primary workflow must expose loading, empty, error, and success states.
- Resources can be added by dragging or selecting them with the keyboard or pointer.
- Deployment actions must follow backend state rules. Destruction belongs to the active deployment and remains available when the diagram has newer draft changes.
- Deployment UI consumes normalized provider state and opaque logs; it must not depend on CloudFormation identifiers or event formats.
- Motion is limited to page entry, drawers, panels, and short state transitions. Reduced-motion preferences are respected.

## Content

- Use direct operational language: “Validate”, “Deploy”, “Rotate credentials”, and “Destroy”.
- Explain why an action is unavailable close to that action.
- Never display or retain AWS access keys after submission.
