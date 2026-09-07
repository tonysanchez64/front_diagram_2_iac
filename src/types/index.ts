import type { Edge, Node } from '@xyflow/react'

export interface Project {
  id: string
  name: string
  description: string
  diagrams: Diagram[]
}

export interface Diagram {
  id: string
  projectId: string
  name: string
  status: DiagramStatus
  targetId: string | null
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

export type DiagramStatus =
  | 'DRAFT'
  | 'VALIDATING'
  | 'VALIDATED'
  | 'DEPLOYING'
  | 'DEPLOYED'
  | 'FAILED'

export interface AwsNodeData extends Record<string, unknown> {
  label: string
  icon: string
  resourceType: string
}

export type DiagramNode = Node<AwsNodeData>
export type DiagramEdge = Edge

export interface AwsResourceType {
  id: string
  label: string
  category: string
  icon: string
}

export interface DeploymentTarget {
  id: string
  name: string
  provider: string
  region: string
  createdAt: string
  updatedAt: string
}

export interface ValidationError {
  nodeId: string
  type: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

export type DeploymentStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'SUCCESS'
  | 'DESTROYING'
  | 'DESTROYED'
  | 'FAILED'
  | 'CANCELLED'
  | 'UNKNOWN'

export interface Deployment {
  id: string
  diagramId: string
  targetId: string
  providerId: string
  providerOperationId: string
  status: DeploymentStatus
  statusReason: string
  createdAt: string
  links: {
    self: string
    status: string
    logs: string
    cancel?: string
  }
}

export interface DeploymentLog {
  timestamp?: string
  message: string
  level?: string
}

export type RemoteStatus = 'idle' | 'loading' | 'success' | 'error'
