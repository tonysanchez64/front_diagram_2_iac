# diagram2IaC frontend

React application for designing, validating, and deploying the AWS infrastructure supported by the Diagram2IaC Go API.

## Stack

- React 19 and TypeScript
- Vite and Tailwind CSS
- React Flow
- Zustand
- Motion
- Zitadel OIDC through `react-oidc-context`

## Local setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Required Zitadel values:

```dotenv
VITE_ZITADEL_AUTHORITY=https://your-instance.zitadel.cloud
VITE_ZITADEL_CLIENT_ID=your-spa-client-id
VITE_ZITADEL_API_SCOPE=urn:zitadel:iam:org:project:id:your-project-id:aud
VITE_ZITADEL_REDIRECT_URI=http://localhost:5173/auth/callback
VITE_ZITADEL_POST_LOGOUT_REDIRECT_URI=http://localhost:5173
```

The public development client configuration is committed in `.env.development`.
Use `.env.local` to override it without committing machine-specific values.

The local Vite server proxies `/api` to `http://localhost:8080`. Use `VITE_API_BASE_URL` for a deployed API.

## Demo without backend

To inspect and use the complete interface without Zitadel or the Go API:

```bash
VITE_USE_MOCK_API=true pnpm dev
```

Demo mode is available only in Vite development builds. It seeds projects, diagrams, AWS targets, validation results, deployment history, and logs in memory. Reloading the page restores the original seed data.

## Supported workflow

1. Sign in with the Zitadel administrator account.
2. Create a project and diagram.
3. Draw VPC, Subnet, Security Group, and EC2 resources.
4. Save and validate the graph.
5. Register or select an encrypted AWS target.
6. Deploy through CloudFormation and inspect status and logs.
7. Cancel active deployments or destroy successful deployments when permitted.

Connections point from a resource to its dependency: Subnet and Security Group to VPC; EC2 to Subnet and optionally Security Group.

## Commands

```bash
pnpm lint
pnpm build
pnpm preview
```

Further documentation:

- [Backend contract and DTO mappings](docs/api-spec.md)
- [Frontend state and provider boundaries](docs/frontend-state-and-provider-boundaries.md)
- [Product model](PRODUCT.md)
- [Design system](DESIGN.md)
