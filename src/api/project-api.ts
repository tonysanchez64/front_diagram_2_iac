import type { Project } from '@/types'
import type {
  ApiCreateProjectRequest,
  ApiPaginatedResponse,
  ApiProject,
  ApiUpdateProjectRequest,
} from './contracts'
import { request } from './http-client'

export interface CreateProjectInput {
  name: string
  description: string
}

export async function listProjects(): Promise<Project[]> {
  const response = await request<ApiPaginatedResponse<ApiProject>>('/projects?page=1&limit=100')
  return (response.data ?? []).map(toProject)
}

export async function getProject(projectId: string): Promise<Project> {
  const response = await request<ApiProject>(`/projects/${encodeURIComponent(projectId)}`)
  return toProject(response)
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const payload: ApiCreateProjectRequest = {
    name: input.name,
    description: input.description,
  }
  const response = await request<ApiProject>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return toProject(response)
}

export async function updateProject(
  projectId: string,
  input: Partial<CreateProjectInput>,
): Promise<Project> {
  const payload: ApiUpdateProjectRequest = {
    name: input.name,
    description: input.description,
  }
  const response = await request<ApiProject>(`/projects/${encodeURIComponent(projectId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return toProject(response)
}

export async function deleteProject(projectId: string): Promise<void> {
  await request<void>(`/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
  })
}

function toProject(dto: ApiProject): Project {
  return {
    id: String(dto.id ?? ''),
    name: dto.name ?? '',
    description: dto.description ?? '',
    diagrams: [],
  }
}
