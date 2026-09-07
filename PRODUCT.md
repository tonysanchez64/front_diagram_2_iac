# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the project owner: a technical administrator designing and deploying their own AWS infrastructure. The MVP does not include teams, groups, invitations, or delegated roles.

## Product Purpose

Diagram2IaC lets its user create projects, draw supported AWS resources as diagrams, validate their configuration and dependencies, and deploy the validated result to an AWS target.

## Positioning

The product keeps infrastructure design, validation feedback, deployment targets, and deployment operations in one visual workflow instead of requiring the user to move between a diagramming tool and a separate deployment interface.

## Operating Context

The user works through projects containing diagrams. A diagram is edited on a node canvas, saved to the Go API, validated against backend rules, associated with a target, and deployed through the backend provider abstraction. CloudFormation is the current backend implementation.

## Capabilities and Constraints

- The MVP supports AWS VPCs, subnets, security groups, and EC2 instances.
- Projects, diagrams, targets, validation, and deployments are owned by the authenticated Zitadel subject.
- Zitadel provides authentication, session, profile, and logout for a single administrator.
- AWS credentials are submitted to the backend and must never be retained in frontend shared state or returned by read APIs.
- The backend API is the source of truth for resource contracts and diagram/deployment state.
- Targets are infrastructure connections, not environments. Environment management remains a separate future capability.
- Deployment identifiers and logs are provider output and remain opaque to the frontend.
- Teams, groups, invitations, and application-managed roles are outside the MVP.

## Evidence on Hand

- The Go API and Swagger artifacts live in the sibling backend repository.
- The existing React application provides the incumbent product structure and visual implementation.
- No testimonials, customer claims, or commercial metrics are available and none should be invented.

## Product Principles

- Make the next valid infrastructure action obvious.
- Surface backend state and recovery steps where the user acts.
- Keep credentials transient and deployment operations explicit.
- Prefer a focused deployable resource set over unsupported breadth.
- Preserve diagram identity, positions, properties, and connections across saves.

## Accessibility & Inclusion

Keyboard navigation, visible focus, reduced motion, readable contrast, and responsive layouts are required for the web application.
