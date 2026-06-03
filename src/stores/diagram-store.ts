import { create } from 'zustand'
import type { Node, Edge } from '@xyflow/react'

export type ValidationState = 'idle' | 'validating' | 'success' | 'error'

interface HistoryEntry {
  nodes: Node[]
  edges: Edge[]
}

const MAX_HISTORY = 50

interface DiagramStore {
  nodes: Node[]
  edges: Edge[]
  past: HistoryEntry[]
  future: HistoryEntry[]
  validationState: ValidationState
  validationErrors: string[]
  setNodes: (nodes: Node[]) => void
  setEdges: (edges: Edge[]) => void
  pushHistory: () => void
  undo: () => void
  redo: () => void
  deleteSelected: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  setValidationState: (state: ValidationState) => void
  setValidationErrors: (errors: string[]) => void
  reset: () => void
}

export const useDiagramStore = create<DiagramStore>((set, get) => ({
  nodes: [],
  edges: [],
  past: [],
  future: [],
  validationState: 'idle',
  validationErrors: [],

  setNodes: (nodes) => set({ nodes, validationState: 'idle' }),
  setEdges: (edges) => set({ edges, validationState: 'idle' }),

  pushHistory: () => {
    const { nodes, edges, past } = get()
    set({
      past: [...past.slice(-MAX_HISTORY), { nodes: structuredClone(nodes), edges: structuredClone(edges) }],
      future: [],
    })
  },

  undo: () => {
    const { past, nodes, edges } = get()
    if (past.length === 0) return
    const prev = past[past.length - 1]
    set({
      past: past.slice(0, -1),
      future: [...get().future, { nodes: structuredClone(nodes), edges: structuredClone(edges) }],
      nodes: prev.nodes,
      edges: prev.edges,
      validationState: 'idle',
    })
  },

  redo: () => {
    const { future, nodes, edges } = get()
    if (future.length === 0) return
    const next = future[future.length - 1]
    set({
      future: future.slice(0, -1),
      past: [...get().past, { nodes: structuredClone(nodes), edges: structuredClone(edges) }],
      nodes: next.nodes,
      edges: next.edges,
      validationState: 'idle',
    })
  },

  deleteSelected: () => {
    const { nodes, edges } = get()
    const selectedNodes = nodes.filter((n) => n.selected)
    const selectedEdges = edges.filter((e) => e.selected)
    if (selectedNodes.length === 0 && selectedEdges.length === 0) return

    get().pushHistory()
    const selectedNodeIds = new Set(selectedNodes.map((n) => n.id))
    set({
      nodes: nodes.filter((n) => !n.selected),
      edges: edges.filter(
        (e) => !e.selected && !selectedNodeIds.has(e.source) && !selectedNodeIds.has(e.target),
      ),
      validationState: 'idle',
    })
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  setValidationState: (validationState) => set({ validationState }),
  setValidationErrors: (validationErrors) => set({ validationErrors }),
  reset: () => set({ nodes: [], edges: [], past: [], future: [], validationState: 'idle', validationErrors: [] }),
}))
