import type { DeploymentTarget } from '@/types'
import { request } from './http-client'

interface TargetDto {
  id: number
  createdAt: string
  updatedAt: string
  name: string
  provider: string
  region?: string
}

interface PaginatedDto<T> {
  data: T[] | null
}

export interface RegisterTargetInput {
  name: string
  accessKey: string
  secretKey: string
  region: string
}

export async function listTargets(): Promise<DeploymentTarget[]> {
  const response = await request<PaginatedDto<TargetDto>>('/targets?page=1&limit=100')
  return (response.data ?? []).map(toDeploymentTarget)
}

export async function registerTarget(
  input: RegisterTargetInput,
): Promise<DeploymentTarget> {
  const response = await request<TargetDto>('/targets', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name,
      provider: 'aws',
      credentials: {
        auth_type: 'aws_access_key',
        access_key: input.accessKey,
        secret_key: input.secretKey,
        region: input.region,
      },
    }),
  })

  return toDeploymentTarget(response)
}

export async function deleteTarget(targetId: string): Promise<void> {
  await request<{ message: string }>(`/targets/${encodeURIComponent(targetId)}`, {
    method: 'DELETE',
  })
}

export async function updateTarget(targetId: string, name: string): Promise<DeploymentTarget> {
  const response = await request<TargetDto>(`/targets/${encodeURIComponent(targetId)}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  })
  return toDeploymentTarget(response)
}

export async function rotateTargetCredentials(
  targetId: string,
  input: Omit<RegisterTargetInput, 'name'>,
): Promise<DeploymentTarget> {
  const response = await request<TargetDto>(
    `/targets/${encodeURIComponent(targetId)}/rotate-credentials`,
    {
      method: 'POST',
      body: JSON.stringify({
        credentials: {
          auth_type: 'aws_access_key',
          access_key: input.accessKey,
          secret_key: input.secretKey,
          region: input.region,
        },
      }),
    },
  )
  return toDeploymentTarget(response)
}

function toDeploymentTarget(dto: TargetDto): DeploymentTarget {
  return {
    id: String(dto.id),
    name: dto.name,
    provider: dto.provider,
    region: dto.region ?? 'Unknown',
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}
