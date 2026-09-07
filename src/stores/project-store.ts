import { create } from 'zustand'
import {
  createProject as createProjectRequest,
  deleteProject as deleteProjectRequest,
  getProject as getProjectRequest,
  listProjects,
  updateProject as updateProjectRequest,
  type CreateProjectInput,
} from '@/api/project-api'
import {
  createDiagram as createDiagramRequest,
  deleteDiagram as deleteDiagramRequest,
  listDiagrams,
} from '@/api/diagram-api'
import { errorMessage } from '@/api/http-client'
import type { Diagram, Project, RemoteStatus } from '@/types'

interface ProjectStore {
  projects: Project[]
  status: RemoteStatus
  error: string | null
  loadProjects: () => Promise<void>
  loadProject: (id: string) => Promise<Project | undefined>
  createProject: (input: CreateProjectInput) => Promise<Project>
  updateProject: (id: string, input: CreateProjectInput) => Promise<Project>
  removeProject: (id: string) => Promise<void>
  createDiagram: (projectId: string, name: string) => Promise<Diagram>
  removeDiagram: (projectId: string, diagramId: string) => Promise<void>
  getProject: (id: string) => Project | undefined
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  status: 'idle',
  error: null,

  loadProjects: async () => {
    if (get().status === 'loading') return
    set({ status: 'loading', error: null })

    try {
      const projects = await listProjects()
      set((state) => ({
        projects: projects.map((project) => ({
          ...project,
          diagrams:
            state.projects.find((candidate) => candidate.id === project.id)?.diagrams ?? [],
        })),
        status: 'success',
      }))
    } catch (error) {
      set({
        status: 'error',
        error: errorMessage(error, 'Unable to load projects'),
      })
    }
  },

  loadProject: async (id) => {
    set({ status: 'loading', error: null })

    try {
      const [project, diagrams] = await Promise.all([
        getProjectRequest(id),
        listDiagrams(id),
      ])
      const loadedProject = { ...project, diagrams }

      set((state) => ({
        projects: upsertProject(state.projects, loadedProject),
        status: 'success',
      }))
      return loadedProject
    } catch (error) {
      set({
        status: 'error',
        error: errorMessage(error, 'Unable to load the project'),
      })
      return undefined
    }
  },

  createProject: async (input) => {
    const project = await createProjectRequest(input)
    set((state) => ({ projects: upsertProject(state.projects, project) }))
    return project
  },

  updateProject: async (id, input) => {
    const project = await updateProjectRequest(id, input)
    const existing = get().projects.find((candidate) => candidate.id === id)
    const updatedProject = {
      ...project,
      diagrams: existing?.diagrams ?? [],
    }
    set((state) => ({ projects: upsertProject(state.projects, updatedProject) }))
    return updatedProject
  },

  removeProject: async (id) => {
    await deleteProjectRequest(id)
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== id),
    }))
  },

  createDiagram: async (projectId, name) => {
    const diagram = await createDiagramRequest(projectId, name)
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? { ...project, diagrams: [...project.diagrams, diagram] }
          : project,
      ),
    }))
    return diagram
  },

  removeDiagram: async (projectId, diagramId) => {
    await deleteDiagramRequest(projectId, diagramId)
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              diagrams: project.diagrams.filter((diagram) => diagram.id !== diagramId),
            }
          : project,
      ),
    }))
  },

  getProject: (id) => get().projects.find((project) => project.id === id),
}))

function upsertProject(projects: Project[], project: Project): Project[] {
  const index = projects.findIndex((candidate) => candidate.id === project.id)
  if (index === -1) {
    return [...projects, project]
  }

  return projects.map((candidate) => (candidate.id === project.id ? project : candidate))
}
