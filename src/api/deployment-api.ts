import type { Deployment, DeploymentLog, DeploymentStatus } from '@/types'
import type {
  ApiCreateDeploymentRequest,
  ApiDeployment,
  ApiDeploymentLogEntry,
  ApiPaginatedResponse,
} from './contracts'
import { request } from './http-client'

function deploymentPath(projectId: string, diagramId: string): string {
  return `/projects/${encodeURIComponent(projectId)}/diagrams/${encodeURIComponent(diagramId)}/deployments`
}

export async function listDeployments(
  projectId: string,
  diagramId: string,
): Promise<Deployment[]> {
  const response = await request<ApiPaginatedResponse<ApiDeployment>>(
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
  const payload: ApiCreateDeploymentRequest = { target_id: Number(targetId) }
  const response = await request<ApiDeployment>(deploymentPath(projectId, diagramId), {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return toDeployment(response)
}

export async function syncDeployment(
  projectId: string,
  diagramId: string,
  deploymentId: string,
): Promise<Deployment> {
  const response = await request<ApiDeployment>(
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
  const response = await request<ApiDeployment>(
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
  const response = await request<ApiDeploymentLogEntry[]>(
    `${deploymentPath(projectId, diagramId)}/${encodeURIComponent(deploymentId)}/logs`,
  )
  return response.map((entry) => ({
    timestamp: entry.timestamp,
    message: entry.message ?? '',
    level: entry.level,
  }))
}

function toDeployment(dto: ApiDeployment): Deployment {
  return {
    id: String(dto.id ?? ''),
    diagramId: String(dto.diagram_id ?? ''),
    targetId: String(dto.target_id ?? ''),
    providerId: dto.provider_id ?? '',
    providerOperationId: (dto as { provider_operation_id?: string }).provider_operation_id ?? '',
    status: (dto.status ?? 'UNKNOWN') as DeploymentStatus,
    statusReason: dto.status_reason ?? '',
    createdAt: dto.created_at ?? '',
    links: {
      self: dto._links?.self ?? '',
      status: dto._links?.status ?? '',
      logs: dto._links?.logs ?? '',
      cancel: dto._links?.cancel,
    },
  }
}
