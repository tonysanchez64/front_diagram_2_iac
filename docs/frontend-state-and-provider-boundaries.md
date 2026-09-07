# Frontend state and provider boundaries

This document describes the frontend architecture after the MVP integration. It is the reference for changing diagram behavior, adding deployment providers, or introducing environments.

## Product vocabulary

- **Project** groups diagrams.
- **Diagram** is the editable infrastructure definition: nodes, properties, connections, and visual positions.
- **Target** is a backend-managed connection to an infrastructure account or endpoint. In the current MVP it contains encrypted AWS credentials and a region.
- **Deployment** is one execution attempt for a diagram against a target.
- **Provider ID** is the opaque identifier of the stable infrastructure resource returned by the deployment provider.
- **Provider operation ID** is the opaque identifier of one concrete provider execution. A provider may use a request token, run ID, job ID, execution ARN, or an empty value when it has no equivalent.
- **Environment** does not exist yet. A future environment should be a logical deployment context such as development or production that references a target and may add variables, policy, or version selection.

A target must not be used as an environment. Targets answer **where and how to connect**. Environments will answer **which logical instance, configuration, and version to operate**.

## Runtime composition

| Boundary | Responsibility | Main locations |
|---|---|---|
| Pages | Route loading and workflow orchestration | `src/pages/` |
| API adapters | DTO conversion and HTTP requests | `src/api/` |
| Client state | Shared remote and editor state | `src/stores/` |
| UI components | Rendering and local interaction state | `src/components/` |

The backend is the source of truth for persisted diagrams, targets, validation results, and deployments.

The frontend owns temporary state such as open drawers, selected nodes, unsaved edits, undo history, fetched logs, and request presentation.

## Zustand stores

### `project-store`

Owns project collections and loaded project details. Persistence is delegated to `project-api`.

### `target-store`

Owns safe target metadata: ID, display name, provider, region, and timestamps.

Credentials are submitted directly through API calls. Access keys and secrets must never enter a shared store or be returned by list and read endpoints.

### `deployment-store`

Owns deployment history, remote loading state, logs keyed by deployment ID, and deploy, synchronize, cancel, and destroy mutations.

`providerId`, `providerOperationId`, and log messages are opaque provider output. Components must not extract account, region, resource type, or lifecycle state from either identifier.

### `diagram-store`

Owns the React Flow graph and two different dirty flags.

#### `dirty`

Means local data differs from the last persisted graph. It becomes true after moving, adding, deleting, reconnecting, editing properties, undo, or redo. Saving clears it.

#### `validationDirty`

Means deployable content differs from the last validation result. It becomes true after:

- adding or deleting a resource;
- changing a deployable property or resource type;
- adding, deleting, or changing a dependency;
- undo or redo of deployable content.

It does not become true when only node positions change. Position is presentation metadata.

Completing a validation attempt clears `validationDirty`. A failed attempt remains `FAILED` and exposes backend validation errors.

Replacing both flags with one generic dirty value would incorrectly invalidate diagrams when users arrange the canvas.

## Diagram status presentation

The current backend returns:

- `DRAFT`
- `VALIDATING`
- `VALIDATED`
- `DEPLOYING`
- `DEPLOYED`
- `FAILED`

The editor derives its effective status:

1. `VALIDATING` and `DEPLOYING` take precedence because they lock conflicting operations.
2. If `validationDirty` is true, the editor presents `DRAFT`.
3. Otherwise it presents the backend status.

`FAILED` currently has two meanings:

- validation failed when validation errors are present;
- deployment failed when no validation errors are present and the latest deployment failed.

A future backend contract should separate authoring validation state from deployment execution state. The frontend can then remove this inference.

## Graph mutation rules

| User action | Persisted data dirty | Validation invalidated | Result |
|---|---:|---:|---|
| Select node or edge | No | No | No state change |
| Move node | Yes | No | Existing validation remains valid |
| Rename diagram | Metadata request | No | Existing validation remains valid |
| Change target | Metadata request | No | Existing validation remains valid |
| Edit resource property | Yes | Yes | `DRAFT` |
| Add or delete resource | Yes | Yes | `DRAFT` |
| Change dependency edge | Yes | Yes | `DRAFT` |

The backend mirrors this rule by comparing deployable graph content while ignoring positions.

## Editor locking

Graph editing is blocked only during `VALIDATING` and `DEPLOYING`.

A deployed diagram can be edited:

- layout changes preserve `DEPLOYED`;
- deployable changes create a new draft while existing infrastructure remains untouched.

The target remains locked while the diagram is `DEPLOYED` or an operation is active. After the provider reports `DESTROYED`, synchronization returns the diagram to `DRAFT` and the target becomes editable.

## Deployment workflow

The deployment drawer has two tabs:

1. **Deploy** contains the target selector, deploy action, and current infrastructure lifecycle controls.
2. **History** contains chronological executions, normalized provider state, reasons, logs, and cancellation.

The page polls deployments in `PENDING`, `RUNNING`, or `DESTROYING`. Provider responses update `deployment-store`; the visible diagram status is reconciled until the backend diagram state catches up.

`Destroy` is never rendered inside execution history. It belongs to the active infrastructure section and targets the latest non-superseded provider resource. Older successful records remain immutable history.

The backend permits destruction when the diagram has newer draft changes. Destruction uses the deployment target and opaque provider ID, not current diagram content.

Provider logs are requested with both opaque identifiers. The backend adapter uses `providerOperationId` to return events for that execution. Legacy deployments with an empty operation ID may fall back to the provider's available resource-level history.

## Current target behavior

The MVP associates one selected target with a diagram.

- A validated diagram can select a target and deploy.
- A deployed diagram keeps its target locked.
- A destroy request keeps it locked during `DESTROYING`.
- Once synchronization reports `DESTROYED`, the diagram becomes `DRAFT` and another target can be selected.

This is intentionally not multi-environment behavior.

## Provider-neutral frontend contract

The frontend can know the infrastructure platform while editing resources, but deployment execution remains provider-neutral.

Components may rely on normalized status, reason text, timestamps, API capability links, opaque logs, and allowed operations.

Components must not rely on:

- CloudFormation ARN structure;
- CloudFormation client request token structure;
- CloudFormation event syntax;
- AWS stack names;
- create versus update implementation details;
- raw provider SDK responses.

The current Go backend uses CloudFormation. It creates provider infrastructure when the deterministic resource does not exist and updates it when it does. That decision belongs behind the backend deployer interface.

Target read models preserve the provider returned by the API. The current registration form submits AWS credentials because that is the implemented MVP capability; reading and displaying targets does not coerce future providers to AWS.

Any new deployer should normalize its result into the existing frontend model:

```ts
interface Deployment {
  id: string
  diagramId: string
  targetId: string
  providerId: string
  providerOperationId: string
  status: DeploymentStatus
  statusReason: string
  createdAt: string
  links: DeploymentLinks
}
```

If another provider needs display data, add normalized optional metadata. Do not expose raw SDK payloads to components.

## API adapter rules

API DTO names and frontend domain names stay separate:

- `diagram_id` becomes `diagramId`;
- `target_id` becomes `targetId`;
- `provider_id` becomes `providerId`;
- `provider_operation_id` becomes `providerOperationId`;
- resource properties are converted in `domain/aws-resources`;
- links remain server-driven capabilities.

Provider conversion belongs in `src/api/` or `src/domain/`, never in page rendering code.

## Future environments

An environment should be introduced as a new entity, not by renaming targets.

A minimal environment will likely contain:

- ID and name;
- project or diagram ownership;
- target ID;
- variables or property overrides;
- selected diagram revision;
- deployment policy and current active deployment.

The deployment drawer can evolve without replacement:

- replace “Deploy current diagram” with an environment list;
- show environment state and target metadata together;
- filter history by environment;
- retain deployment rows, logs, cancel, and destroy actions.

Backend work will be larger because it requires persistence, ownership checks, routes, deployment association, and concurrency rules. Keeping targets and environments separate avoids splitting an overloaded entity later.

## Mock mode

`VITE_USE_MOCK_API=true` replaces HTTP transport with an in-memory API. It must follow production semantics:

- position-only saves preserve validation;
- deployable changes return to `DRAFT`;
- validation returns normalized errors;
- deployment advances through synchronization;
- destruction finishes in `DESTROYED`;
- target responses never contain credentials.

Mock data must not introduce product concepts unsupported by the backend.

## Authentication

Zitadel is isolated behind `AppSession`. Product components consume session state and actions without importing Zitadel SDK types. Mock mode supplies a demo session.

## Verification

Run:

```bash
pnpm lint
pnpm build
git diff --check
```

For workflow changes, verify draft editing, position-only movement after validation, validation failure, deployment polling, destroy followed by target unlock, responsive drawers, and keyboard entry into diagram rows.
