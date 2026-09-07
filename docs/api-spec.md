# Diagram2IaC frontend contract

The Go API is the source of truth. Routes are prefixed with `/api/v1` and require:

```http
Authorization: Bearer <zitadel-access-token>
```

The frontend uses `VITE_API_BASE_URL` in deployed environments and the Vite `/api` proxy locally.

## Status codes

- `400`: malformed input or invalid data
- `401`: missing, invalid, or expired access token
- `404`: resource missing or unavailable to the authenticated subject
- `409`: operation conflicts with the current diagram or deployment state
- `500`: unexpected server failure

## Projects

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/projects?page=1&limit=100` | List projects |
| `POST` | `/projects` | Create project |
| `GET` | `/projects/:project_id` | Read project |
| `PATCH` | `/projects/:project_id` | Update name or description |
| `DELETE` | `/projects/:project_id` | Delete project |

## Diagrams

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/projects/:project_id/diagrams` | List diagrams |
| `POST` | `/projects/:project_id/diagrams` | Create diagram |
| `GET` | `/projects/:project_id/diagrams/:diagram_id` | Read diagram |
| `PATCH` | `/projects/:project_id/diagrams/:diagram_id` | Rename or assign target |
| `PUT` | `/projects/:project_id/diagrams/:diagram_id/data` | Save graph |
| `PUT` | `/projects/:project_id/diagrams/:diagram_id/validate` | Validate graph |
| `DELETE` | `/projects/:project_id/diagrams/:diagram_id` | Delete diagram |

Graph nodes use backend resource and property names:

| Editor resource | API type | Required API properties |
|---|---|---|
| VPC | `aws_vpc` | `cidr_block` |
| Subnet | `aws_subnet` | `cidr_block` |
| Security Group | `aws_security_group` | none |
| EC2 Instance | `aws_ec2_instance` | `ami`, `instance_type` |

Edges point from a resource to its dependency:

- Subnet → VPC
- Security Group → VPC
- EC2 → Subnet
- EC2 → Security Group

The frontend maps React camelCase fields to these API names at the HTTP boundary.

## Targets

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/targets` | List targets |
| `POST` | `/targets` | Register AWS credentials |
| `GET` | `/targets/:id` | Read target metadata |
| `PUT` | `/targets/:id` | Rename target |
| `POST` | `/targets/:id/rotate-credentials` | Replace credentials |
| `DELETE` | `/targets/:id` | Delete target |

Read responses contain target identity, provider, timestamps, and region. Access and secret keys are never returned.

## Deployments

Deployments can only be created from a diagram in `VALIDATED` state.

The current backend deployer uses CloudFormation, but the frontend treats `provider_id`, `provider_operation_id`, status reasons, logs, and capability links as provider-owned data. It does not parse provider identifiers.

`provider_id` identifies the stable infrastructure resource. `provider_operation_id` identifies the concrete create or update execution used to scope that deployment's logs. Both values are opaque and may use different formats for each provider.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/projects/:project_id/diagrams/:diagram_id/deployments` | Create deployment |
| `GET` | `/projects/:project_id/diagrams/:diagram_id/deployments` | List history |
| `GET` | `/projects/:project_id/diagrams/:diagram_id/deployments/:deployment_id` | Read deployment |
| `GET` | `/projects/:project_id/diagrams/:diagram_id/deployments/:deployment_id/status` | Synchronize status |
| `POST` | `/projects/:project_id/diagrams/:diagram_id/deployments/:deployment_id/cancel` | Cancel active deployment |
| `POST` | `/projects/:project_id/diagrams/:diagram_id/deployments/:deployment_id/destroy` | Destroy deployed infrastructure |
| `GET` | `/projects/:project_id/diagrams/:diagram_id/deployments/:deployment_id/logs` | Read provider logs |
