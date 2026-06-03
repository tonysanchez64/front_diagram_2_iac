import { create } from 'zustand'
import type { Project, ProjectStatus } from '@/types'

interface ProjectStore {
  projects: Project[]
  addProject: (project: Project) => void
  updateProjectStatus: (id: string, status: ProjectStatus) => void
  getProject: (id: string) => Project | undefined
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [
    {
      id: '1',
      name: 'Production VPC Setup',
      description: 'Main production infrastructure with multi-AZ deployment',
      provider: 'aws',
      credentials: { method: 'iam_role', roleArn: 'arn:aws:iam::123456789:role/deploy', region: 'us-east-1' },
      status: 'active',
      createdAt: '2025-05-20T10:00:00Z',
      updatedAt: '2025-05-28T15:30:00Z',
      diagrams: [
        { id: 'd1', projectId: '1', name: 'Main Architecture', createdAt: '2025-05-20T10:00:00Z', updatedAt: '2025-05-28T15:30:00Z' },
      ],
    },
    {
      id: '2',
      name: 'Data Pipeline',
      description: 'ETL pipeline for analytics data processing',
      provider: 'aws',
      credentials: { method: 'access_keys', accessKeyId: 'AKIA***', secretAccessKey: '***', region: 'eu-west-1' },
      status: 'draft',
      createdAt: '2025-05-25T08:00:00Z',
      updatedAt: '2025-05-25T08:00:00Z',
      diagrams: [],
    },
  ],
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProjectStatus: (id, status) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, status } : p)),
    })),
  getProject: (id) => get().projects.find((p) => p.id === id),
}))
