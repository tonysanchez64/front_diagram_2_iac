import {
  fromApiProperties,
  getResourceByApiType,
  getResourceById,
  toApiProperties,
} from '@/domain/aws-resources'
import type {
  AwsNodeData,
  Diagram,
  DiagramEdge,
  DiagramNode,
  DiagramStatus,
  ValidationResult,
} from '@/types'
import type {
  ApiCreateDiagramRequest,
  ApiDiagram,
  ApiDiagramDataRequest,
  ApiEdge,
  ApiNode,
  ApiPaginatedResponse,
  ApiResourceType,
  ApiUpdateDiagramMetadataRequest,
  ApiValidationResult,
} from './contracts'
import { request } from './http-client'

export async function listDiagrams(projectId: string): Promise<Diagram[]> {
  const response = await request<ApiPaginatedResponse<ApiDiagram>>(
    `/projects/${encodeURIComponent(projectId)}/diagrams?page=1&limit=100`,
  )
  return (response.data ?? []).map(toDiagram)
}

export async function getDiagram(projectId: string, diagramId: string): Promise<Diagram> {
  const response = await request<ApiDiagram>(diagramPath(projectId, diagramId))
  return toDiagram(response)
}

export async function createDiagram(projectId: string, name: string): Promise<Diagram> {
  const payload: ApiCreateDiagramRequest = { name }
  const response = await request<ApiDiagram>(
    `/projects/${encodeURIComponent(projectId)}/diagrams`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return toDiagram(response)
}

export async function renameDiagram(
  projectId: string,
  diagramId: string,
  name: string,
): Promise<Diagram> {
  const payload: ApiUpdateDiagramMetadataRequest = { name }
  const response = await request<ApiDiagram>(diagramPath(projectId, diagramId), {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return toDiagram(response)
}

export async function assignDiagramTarget(
  projectId: string,
  diagramId: string,
  targetId: string,
): Promise<Diagram> {
  const payload: ApiUpdateDiagramMetadataRequest = { targetId: Number(targetId) }
  const response = await request<ApiDiagram>(diagramPath(projectId, diagramId), {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return toDiagram(response)
}

export async function saveDiagram(
  projectId: string,
  diagramId: string,
  nodes: DiagramNode[],
  edges: DiagramEdge[],
): Promise<Diagram> {
  const payload: ApiDiagramDataRequest = {
    nodes: nodes.map(toNodeDto),
    edges: edges.map(toEdgeDto),
  }
  const response = await request<ApiDiagram>(`${diagramPath(projectId, diagramId)}/data`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
  return toDiagram(response)
}

export async function validateDiagram(
  projectId: string,
  diagramId: string,
  nodes: DiagramNode[],
  edges: DiagramEdge[],
): Promise<ValidationResult> {
  const payload: ApiDiagramDataRequest = {
    nodes: nodes.map(toNodeDto),
    edges: edges.map(toEdgeDto),
  }
  const response = await request<ApiValidationResult>(
    `${diagramPath(projectId, diagramId)}/validate`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  )

  return {
    valid: Boolean(response.valid),
    errors: (response.errors ?? []).map((error) => ({
      nodeId: error.node_id ?? '',
      type: error.type ?? '',
      message: error.message ?? '',
    })),
  }
}

export async function deleteDiagram(projectId: string, diagramId: string): Promise<void> {
  await request<void>(diagramPath(projectId, diagramId), {
    method: 'DELETE',
  })
}

function diagramPath(projectId: string, diagramId: string): string {
  return `/projects/${encodeURIComponent(projectId)}/diagrams/${encodeURIComponent(diagramId)}`
}

function toDiagram(dto: ApiDiagram): Diagram {
  return {
    id: String(dto.id ?? ''),
    projectId: String(dto.projectId ?? ''),
    name: dto.name ?? '',
    status: (dto.status ?? 'DRAFT') as DiagramStatus,
    targetId: dto.targetId === undefined || dto.targetId === null ? null : String(dto.targetId),
    nodes: (dto.nodes ?? []).map(toDiagramNode),
    edges: (dto.edges ?? []).map(toDiagramEdge),
  }
}

function toDiagramNode(dto: ApiNode): DiagramNode {
  const properties = (dto.properties ?? {}) as Record<string, unknown>
  const legacyResourceId = stringProperty(properties, 'resourceType', '')
  const resource =
    getResourceByApiType(dto.type) ??
    getResourceById(legacyResourceId)
  const data: AwsNodeData = {
    ...(resource ? fromApiProperties(resource, properties) : {}),
    label: stringProperty(properties, 'label', resource?.label ?? dto.type),
    icon: resource?.icon ?? 'cloud',
    resourceType: resource?.id ?? dto.type,
  }

  return {
    id: dto.id,
    type: 'awsResource',
    position: {
      x: dto.position.x ?? 0,
      y: dto.position.y ?? 0,
    },
    data,
  }
}

function toDiagramEdge(dto: ApiEdge, index: number): DiagramEdge {
  return {
    id: `edge-${dto.source_id}-${dto.target_id}-${index}`,
    source: dto.source_id,
    target: dto.target_id,
  }
}

function toNodeDto(node: DiagramNode): ApiNode {
  const resource = getResourceById(node.data.resourceType)
  if (!resource) {
    throw new Error(`Unsupported resource type: ${node.data.resourceType}`)
  }

  return {
    id: node.id,
    type: resource.apiType as ApiResourceType,
    position: node.position,
    properties: toApiProperties(resource, node.data),
  }
}

function toEdgeDto(edge: DiagramEdge): ApiEdge {
  return {
    source_id: edge.source,
    target_id: edge.target,
  }
}

function stringProperty(
  properties: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = properties[key]
  return typeof value === 'string' && value.length > 0 ? value : fallback
}
