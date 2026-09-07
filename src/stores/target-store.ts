import { create } from 'zustand'
import {
  deleteTarget,
  listTargets,
  registerTarget,
  rotateTargetCredentials,
  updateTarget,
  type RegisterTargetInput,
} from '@/api/target-api'
import { errorMessage } from '@/api/http-client'
import type { DeploymentTarget, RemoteStatus } from '@/types'

interface TargetStore {
  targets: DeploymentTarget[]
  status: RemoteStatus
  error: string | null
  deletingIds: string[]
  loadTargets: () => Promise<void>
  registerTarget: (input: RegisterTargetInput) => Promise<DeploymentTarget>
  renameTarget: (targetId: string, name: string) => Promise<DeploymentTarget>
  rotateCredentials: (
    targetId: string,
    input: Omit<RegisterTargetInput, 'name'>,
  ) => Promise<DeploymentTarget>
  removeTarget: (targetId: string) => Promise<void>
}

export const useTargetStore = create<TargetStore>((set, get) => ({
  targets: [],
  status: 'idle',
  error: null,
  deletingIds: [],

  loadTargets: async () => {
    if (get().status === 'loading') return
    set({ status: 'loading', error: null })

    try {
      const targets = await listTargets()
      set({ targets, status: 'success' })
    } catch (error) {
      set({
        status: 'error',
        error: errorMessage(error, 'Unable to load deployment targets'),
      })
    }
  },

  registerTarget: async (input) => {
    const target = await registerTarget(input)
    set((state) => ({ targets: [...state.targets, target] }))
    return target
  },

  renameTarget: async (targetId, name) => {
    const target = await updateTarget(targetId, name)
    set((state) => ({
      targets: state.targets.map((candidate) =>
        candidate.id === targetId ? target : candidate,
      ),
    }))
    return target
  },

  rotateCredentials: async (targetId, input) => {
    const target = await rotateTargetCredentials(targetId, input)
    set((state) => ({
      targets: state.targets.map((candidate) =>
        candidate.id === targetId ? target : candidate,
      ),
    }))
    return target
  },

  removeTarget: async (targetId) => {
    set((state) => ({
      deletingIds: [...state.deletingIds, targetId],
    }))

    try {
      await deleteTarget(targetId)
      set((state) => ({
        targets: state.targets.filter((target) => target.id !== targetId),
        deletingIds: state.deletingIds.filter((id) => id !== targetId),
      }))
    } catch (error) {
      set((state) => ({
        deletingIds: state.deletingIds.filter((id) => id !== targetId),
      }))
      throw error
    }
  },
}))
