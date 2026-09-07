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
import { request } from './http-client'

interface DiagramDto {
  id: number
  name: string
  status: string
  projectId: number
  targetId?: number
  nodes?: NodeDto[]
  edges?: EdgeDto[]
}

interface NodeDto {
  id: string
  type: string
  position: {
    x: number
    y: number
  }
  properties?: Record<string, unknown>
}

interface EdgeDto {
  source_id: string
  target_id: string
}

interface PaginatedDto<T> {
  data: T[] | null
}

interface ValidationResultDto {
  valid: boolean
  errors: Array<{
    node_id: string
    type: string
    message: string
  }> | null
}

export async function listDiagrams(projectId: string): Promise<Diagram[]> {
  const response = await request<PaginatedDto<DiagramDto>>(
    `/projects/${encodeURIComponent(projectId)}/diagrams?page=1&limit=100`,
  )
  return (response.data ?? []).map(toDiagram)
}

export async function getDiagram(projectId: string, diagramId: string): Promise<Diagram> {
  const response = await request<DiagramDto>(diagramPath(projectId, diagramId))
  return toDiagram(response)
}

export async function createDiagram(projectId: string, name: string): Promise<Diagram> {
  const response = await request<DiagramDto>(
    `/projects/${encodeURIComponent(projectId)}/diagrams`,
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    },
  )
  return toDiagram(response)
}

export async function renameDiagram(
  projectId: string,
  diagramId: string,
  name: string,
): Promise<Diagram> {
  const response = await request<DiagramDto>(diagramPath(projectId, diagramId), {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  })
  return toDiagram(response)
}

export async function assignDiagramTarget(
  projectId: string,
  diagramId: string,
  targetId: string,
): Promise<Diagram> {
  const response = await request<DiagramDto>(diagramPath(projectId, diagramId), {
    method: 'PATCH',
    body: JSON.stringify({ targetId: Number(targetId) }),
  })
  return toDiagram(response)
}

export async function saveDiagram(
  projectId: string,
  diagramId: string,
  nodes: DiagramNode[],
  edges: DiagramEdge[],
): Promise<Diagram> {
  const response = await request<DiagramDto>(`${diagramPath(projectId, diagramId)}/data`, {
    method: 'PUT',
    body: JSON.stringify({
      nodes: nodes.map(toNodeDto),
      edges: edges.map(toEdgeDto),
    }),
  })
  return toDiagram(response)
}

export async function validateDiagram(
  projectId: string,
  diagramId: string,
  nodes: DiagramNode[],
  edges: DiagramEdge[],
): Promise<ValidationResult> {
  const response = await request<ValidationResultDto>(
    `${diagramPath(projectId, diagramId)}/validate`,
    {
      method: 'PUT',
      body: JSON.stringify({
        nodes: nodes.map(toNodeDto),
        edges: edges.map(toEdgeDto),
      }),
    },
  )

  return {
    valid: response.valid,
    errors: (response.errors ?? []).map((error) => ({
      nodeId: error.node_id,
      type: error.type,
      message: error.message,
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

function toDiagram(dto: DiagramDto): Diagram {
  return {
    id: String(dto.id),
    projectId: String(dto.projectId),
    name: dto.name,
    status: dto.status as DiagramStatus,
    targetId: dto.targetId === undefined ? null : String(dto.targetId),
    nodes: (dto.nodes ?? []).map(toDiagramNode),
    edges: (dto.edges ?? []).map(toDiagramEdge),
  }
}

function toDiagramNode(dto: NodeDto): DiagramNode {
  const properties = dto.properties ?? {}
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
    position: dto.position,
    data,
  }
}

function toDiagramEdge(dto: EdgeDto, index: number): DiagramEdge {
  return {
    id: `edge-${dto.source_id}-${dto.target_id}-${index}`,
    source: dto.source_id,
    target: dto.target_id,
  }
}

function toNodeDto(node: DiagramNode): NodeDto {
  const resource = getResourceById(node.data.resourceType)
  if (!resource) {
    throw new Error(`Unsupported resource type: ${node.data.resourceType}`)
  }

  return {
    id: node.id,
    type: resource.apiType,
    position: node.position,
    properties: toApiProperties(resource, node.data),
  }
}

function toEdgeDto(edge: DiagramEdge): EdgeDto {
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
