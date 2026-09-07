import { create } from 'zustand'
import {
  cancelDeployment as cancelDeploymentRequest,
  createDeployment,
  destroyDeployment as destroyDeploymentRequest,
  getDeploymentLogs,
  listDeployments,
  syncDeployment,
} from '@/api/deployment-api'
import { errorMessage } from '@/api/http-client'
import type { Deployment, DeploymentLog, RemoteStatus } from '@/types'

interface DeploymentStore {
  deployments: Deployment[]
  status: RemoteStatus
  error: string | null
  logsByDeployment: Record<string, DeploymentLog[]>
  load: (projectId: string, diagramId: string) => Promise<void>
  deploy: (projectId: string, diagramId: string, targetId: string) => Promise<Deployment>
  sync: (projectId: string, diagramId: string, deploymentId: string) => Promise<Deployment>
  cancel: (projectId: string, diagramId: string, deploymentId: string) => Promise<void>
  destroy: (projectId: string, diagramId: string, deploymentId: string) => Promise<void>
  loadLogs: (projectId: string, diagramId: string, deploymentId: string) => Promise<void>
  reset: () => void
}

export const useDeploymentStore = create<DeploymentStore>((set) => ({
  deployments: [],
  status: 'idle',
  error: null,
  logsByDeployment: {},

  load: async (projectId, diagramId) => {
    set({ status: 'loading', error: null })
    try {
      const deployments = await listDeployments(projectId, diagramId)
      set({ deployments, status: 'success' })
    } catch (error) {
      set({
        status: 'error',
        error: errorMessage(error, 'Unable to load deployments'),
      })
    }
  },

  deploy: async (projectId, diagramId, targetId) => {
    const deployment = await createDeployment(projectId, diagramId, targetId)
    set((state) => ({
      deployments: [deployment, ...state.deployments],
    }))
    return deployment
  },

  sync: async (projectId, diagramId, deploymentId) => {
    const deployment = await syncDeployment(projectId, diagramId, deploymentId)
    set((state) => ({
      deployments: replaceDeployment(state.deployments, deployment),
    }))
    return deployment
  },

  cancel: async (projectId, diagramId, deploymentId) => {
    await cancelDeploymentRequest(projectId, diagramId, deploymentId)
    await useDeploymentStore.getState().sync(projectId, diagramId, deploymentId)
  },

  destroy: async (projectId, diagramId, deploymentId) => {
    const deployment = await destroyDeploymentRequest(projectId, diagramId, deploymentId)
    set((state) => ({
      deployments: replaceDeployment(state.deployments, deployment),
    }))
  },

  loadLogs: async (projectId, diagramId, deploymentId) => {
    const logs = await getDeploymentLogs(projectId, diagramId, deploymentId)
    set((state) => ({
      logsByDeployment: {
        ...state.logsByDeployment,
        [deploymentId]: logs,
      },
    }))
  },

  reset: () => set({
    deployments: [],
    status: 'idle',
    error: null,
    logsByDeployment: {},
  }),
}))

function replaceDeployment(
  deployments: Deployment[],
  replacement: Deployment,
): Deployment[] {
  return deployments.map((deployment) =>
    deployment.id === replacement.id ? replacement : deployment,
  )
}
