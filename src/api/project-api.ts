import type { Project } from '@/types'
import { request } from './http-client'

interface ProjectDto {
  id: number
  name: string
  description: string
}

interface PaginatedDto<T> {
  total: number
  page: number
  limit: number
  data: T[] | null
}

export interface CreateProjectInput {
  name: string
  description: string
}

export async function listProjects(): Promise<Project[]> {
  const response = await request<PaginatedDto<ProjectDto>>('/projects?page=1&limit=100')
  return (response.data ?? []).map(toProject)
}

export async function getProject(projectId: string): Promise<Project> {
  const response = await request<ProjectDto>(`/projects/${encodeURIComponent(projectId)}`)
  return toProject(response)
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const response = await request<ProjectDto>('/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return toProject(response)
}

export async function updateProject(
  projectId: string,
  input: Partial<CreateProjectInput>,
): Promise<Project> {
  const response = await request<ProjectDto>(`/projects/${encodeURIComponent(projectId)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
  return toProject(response)
}

export async function deleteProject(projectId: string): Promise<void> {
  await request<void>(`/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
  })
}

function toProject(dto: ProjectDto): Project {
  return {
    id: String(dto.id),
    name: dto.name,
    description: dto.description,
    diagrams: [],
  }
}
