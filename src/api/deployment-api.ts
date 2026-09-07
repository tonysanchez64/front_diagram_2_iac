import type { Deployment, DeploymentLog, DeploymentStatus } from '@/types'
import { request } from './http-client'

interface DeploymentDto {
  id: number
  diagram_id: number
  target_id: number
  provider_id: string
  provider_operation_id?: string
  status: string
  status_reason: string
  created_at: string
  _links: Deployment['links']
}

interface DeploymentLogDto {
  timestamp?: string
  message: string
  level?: string
}

interface PaginatedDto<T> {
  data: T[] | null
}

function deploymentPath(projectId: string, diagramId: string): string {
  return `/projects/${encodeURIComponent(projectId)}/diagrams/${encodeURIComponent(diagramId)}/deployments`
}

export async function listDeployments(
  projectId: string,
  diagramId: string,
): Promise<Deployment[]> {
  const response = await request<PaginatedDto<DeploymentDto>>(
    `${deploymentPath(projectId, diagramId)}?page=1&limit=100`,
  )
  return (response.data ?? [])
    .map(toDeployment)
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
    )
}

export async function createDeployment(
  projectId: string,
  diagramId: string,
  targetId: string,
): Promise<Deployment> {
  const response = await request<DeploymentDto>(deploymentPath(projectId, diagramId), {
    method: 'POST',
    body: JSON.stringify({ target_id: Number(targetId) }),
  })
  return toDeployment(response)
}

export async function syncDeployment(
  projectId: string,
  diagramId: string,
  deploymentId: string,
): Promise<Deployment> {
  const response = await request<DeploymentDto>(
    `${deploymentPath(projectId, diagramId)}/${encodeURIComponent(deploymentId)}/status`,
  )
  return toDeployment(response)
}

export async function cancelDeployment(
  projectId: string,
  diagramId: string,
  deploymentId: string,
): Promise<void> {
  await request<{ message: string }>(
    `${deploymentPath(projectId, diagramId)}/${encodeURIComponent(deploymentId)}/cancel`,
    { method: 'POST' },
  )
}

export async function destroyDeployment(
  projectId: string,
  diagramId: string,
  deploymentId: string,
): Promise<Deployment> {
  const response = await request<DeploymentDto>(
    `${deploymentPath(projectId, diagramId)}/${encodeURIComponent(deploymentId)}/destroy`,
    { method: 'POST' },
  )
  return toDeployment(response)
}

export async function getDeploymentLogs(
  projectId: string,
  diagramId: string,
  deploymentId: string,
): Promise<DeploymentLog[]> {
  const response = await request<DeploymentLogDto[]>(
    `${deploymentPath(projectId, diagramId)}/${encodeURIComponent(deploymentId)}/logs`,
  )
  return response.map((entry) => ({ ...entry }))
}

function toDeployment(dto: DeploymentDto): Deployment {
  return {
    id: String(dto.id),
    diagramId: String(dto.diagram_id),
    targetId: String(dto.target_id),
    providerId: dto.provider_id,
    providerOperationId: dto.provider_operation_id ?? '',
    status: dto.status as DeploymentStatus,
    statusReason: dto.status_reason,
    createdAt: dto.created_at,
    links: dto._links,
  }
}
