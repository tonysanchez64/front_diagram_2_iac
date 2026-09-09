import type { DeploymentTarget } from '@/types'
import type {
  ApiCreateTargetRequest,
  ApiPaginatedResponse,
  ApiRotateTargetCredentialsRequest,
  ApiTarget,
  ApiUpdateTargetRequest,
} from './contracts'
import { request } from './http-client'

export interface RegisterTargetInput {
  name: string
  accessKey: string
  secretKey: string
  region: string
}

export async function listTargets(): Promise<DeploymentTarget[]> {
  const response = await request<ApiPaginatedResponse<ApiTarget>>('/targets?page=1&limit=100')
  return (response.data ?? []).map(toDeploymentTarget)
}

export async function registerTarget(
  input: RegisterTargetInput,
): Promise<DeploymentTarget> {
  const payload: ApiCreateTargetRequest = {
    name: input.name,
    provider: 'aws',
    credentials: {
      auth_type: 'aws_access_key',
      access_key: input.accessKey,
      secret_key: input.secretKey,
      region: input.region,
    },
  }

  const response = await request<ApiTarget>('/targets', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return toDeploymentTarget(response)
}

export async function deleteTarget(targetId: string): Promise<void> {
  await request<{ message: string }>(`/targets/${encodeURIComponent(targetId)}`, {
    method: 'DELETE',
  })
}

export async function updateTarget(targetId: string, name: string): Promise<DeploymentTarget> {
  const payload: ApiUpdateTargetRequest = { name }
  const response = await request<ApiTarget>(`/targets/${encodeURIComponent(targetId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
  return toDeploymentTarget(response)
}

export async function rotateTargetCredentials(
  targetId: string,
  input: Omit<RegisterTargetInput, 'name'>,
): Promise<DeploymentTarget> {
  const payload: ApiRotateTargetCredentialsRequest = {
    credentials: {
      auth_type: 'aws_access_key',
      access_key: input.accessKey,
      secret_key: input.secretKey,
      region: input.region,
    },
  }

  const response = await request<ApiTarget>(
    `/targets/${encodeURIComponent(targetId)}/rotate-credentials`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return toDeploymentTarget(response)
}

function toDeploymentTarget(dto: ApiTarget): DeploymentTarget {
  return {
    id: String(dto.id ?? ''),
    name: dto.name ?? '',
    provider: String(dto.provider ?? 'aws'),
    region: dto.region ?? 'Unknown',
    createdAt: dto.createdAt ?? '',
    updatedAt: dto.updatedAt ?? '',
  }
}
