# diagram2IaC - Frontend

A modern web application that allows users to generate Infrastructure as Code (IaC) by drawing cloud architecture diagrams. The frontend communicates with a Go-based backend that handles validation and deployment.

## Tech Stack

- **Framework:** React 19 + TypeScript 6
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Diagramming:** @xyflow/react (ReactFlow v12)
- **Animations:** Motion (Framer Motion successor)
- **State Management:** Zustand
- **Routing:** React Router v7
- **AWS Icons:** aws-react-icons (official AWS Architecture Icon Set)
- **UI Icons:** Lucide React
- **Package Manager:** pnpm

## Getting Started

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173` in your browser.

### Build for production

```bash
pnpm build
pnpm preview
```

## Project Structure

```
src/
├── api/
│   └── diagram-api.ts              # Validate & deploy API client
├── components/
│   ├── dashboard/
│   │   ├── create-project-modal.tsx # 3-step wizard (Name, Provider, Credentials)
│   │   └── project-card.tsx         # Animated project cards with stagger
│   ├── diagram/
│   │   ├── aws-resource-node.tsx    # Custom ReactFlow node component
│   │   ├── diagram-canvas.tsx       # Drag-and-drop canvas with undo/redo
│   │   ├── diagram-editor.tsx       # Composes palette + canvas + toolbar + properties
│   │   ├── diagram-toolbar.tsx      # Validate/Deploy/Undo/Redo/Delete buttons
│   │   ├── node-properties-panel.tsx# Right panel for configuring selected nodes
│   │   └── resource-palette.tsx     # Left sidebar with draggable AWS resources
│   ├── layout/
│   │   └── app-layout.tsx           # App shell with sidebar + theme toggle
│   └── shared/
│       ├── aws-icon.tsx             # AWS official icon mapping (23 services)
│       ├── theme-provider.tsx       # Dark/Light mode provider
│       └── toast-container.tsx      # Toast notification overlay
├── hooks/
│   ├── use-aws-resources.ts         # AWS resource catalog definition
│   ├── use-keyboard-shortcuts.ts    # Global keyboard shortcut handler
│   └── use-undo-redo.ts             # Undo/redo history hook
├── pages/
│   ├── dashboard.tsx                # Overview with stats + recent projects
│   ├── diagram-page.tsx             # Full-screen diagram editor (lazy loaded)
│   ├── project-detail.tsx           # Project info + diagrams list
│   ├── projects.tsx                 # Projects grid with create button
│   └── settings.tsx                 # App preferences (region, IaC format, editor)
├── stores/
│   ├── diagram-store.ts             # Canvas state, undo/redo history, validation
│   ├── project-store.ts             # Projects CRUD
│   ├── theme-store.ts               # Dark/Light mode with localStorage
│   └── toast-store.ts               # Toast notification queue
├── types/
│   └── index.ts                     # Shared TypeScript interfaces
├── App.tsx                          # Router with code splitting
├── main.tsx                         # Entry point
└── index.css                        # Tailwind theme + global styles
```

## Application Views

### Dashboard (`/`)
Overview page with stat cards (projects, diagrams, providers, deployed), recent projects list, and quick actions panel.

### Projects (`/projects`)
Grid of all projects with animated cards. Each card shows name, provider, status, and creation date. "New Project" button opens the creation wizard.

### Project Creation Wizard
A 3-step modal flow with animated transitions:
1. **Details** - Project name and description
2. **Provider** - Cloud provider selection (AWS active; Azure/GCP coming soon)
3. **Credentials** - IAM Role ARN or Access Key/Secret Key + region

### Project Detail (`/projects/:id`)
Displays project metadata (provider, region, status), list of diagrams with quick navigation, and settings access.

### Diagram Editor (`/projects/:id/diagram/:diagramId`)
The core feature, loaded on demand (code-split):

- **Left Sidebar:** Searchable AWS resource palette organized by category (Networking, Compute, Storage, Database, Integration, CDN, Security). Drag resources onto the canvas.
- **Canvas:** ReactFlow-powered drag-and-drop area with node connections, minimap, and zoom controls.
- **Toolbar:**
  - Back navigation to project
  - Editable diagram name (click to rename)
  - Undo / Redo / Delete buttons
  - Save, Validate, Deploy buttons
  - Validation badge showing current state
- **Right Panel:** Appears when clicking a node. Configure resource-specific properties (instance type, CIDR block, bucket name, etc.) that feed directly into IaC generation.
- **Validate/Deploy gate:** Deploy is disabled until validation passes. Any canvas change resets validation.

### Settings (`/settings`)
Preferences for default AWS region, IaC output format (Terraform/CloudFormation/Pulumi), and editor behavior (auto-save, minimap, snap-to-grid).

## Features

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Cmd+Z` | Undo |
| `Cmd+Shift+Z` / `Cmd+Y` | Redo |
| `Delete` / `Backspace` | Delete selected nodes (disabled when typing in inputs) |

### Toast Notifications
Non-blocking feedback for validation results, deployment triggers, and delete confirmations. Auto-dismiss after 4 seconds.

### Dark/Light Mode
Toggle in the sidebar. Persists to localStorage. Full theme system with CSS custom properties.

### Animations (Emil Kowalski principles)
- Custom easing curves (`cubic-bezier(0.23, 1, 0.32, 1)`)
- Button press feedback (`scale(0.97)` on active)
- Stagger animations on lists and grids
- Modal enter/exit with scale + fade
- Panel slide-in/out
- `prefers-reduced-motion` respected globally

## Code Splitting

The diagram editor (heaviest module: ReactFlow + AWS icons) is lazy-loaded. The main bundle is ~395KB and the editor chunk is ~237KB, loaded only when entering a diagram.

## API Dependency

This frontend connects to the Go backend at `http://localhost:8080/api/v1` by default. See `docs/api-spec.md` for the full API contract including:
- Projects CRUD
- Diagrams CRUD
- Validation endpoint
- Deploy endpoint
- Supported AWS resource types and their Terraform mappings

## AWS Resources Supported

23 AWS services across 7 categories with official icons:

| Category | Services |
|----------|----------|
| Networking | VPC, Subnet, Internet Gateway, NAT Gateway, Load Balancer |
| Compute | EC2, Lambda, ECS, EKS |
| Storage | S3, EBS, EFS |
| Database | RDS, DynamoDB, ElastiCache |
| Integration | SQS, SNS, API Gateway |
| CDN | CloudFront, Route 53 |
| Security | Security Group, IAM Role, WAF |
