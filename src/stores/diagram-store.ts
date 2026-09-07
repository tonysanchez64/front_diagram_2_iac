import { create } from 'zustand'
import type { DiagramEdge, DiagramNode, ValidationError } from '@/types'

interface HistoryEntry {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

const MAX_HISTORY = 50

interface DiagramStore {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  past: HistoryEntry[]
  future: HistoryEntry[]
  dirty: boolean
  validationDirty: boolean
  validationErrors: ValidationError[]
  load: (nodes: DiagramNode[], edges: DiagramEdge[]) => void
  setNodes: (
    nodes: DiagramNode[],
    markDirty?: boolean,
    invalidateValidation?: boolean,
  ) => void
  setEdges: (
    edges: DiagramEdge[],
    markDirty?: boolean,
    invalidateValidation?: boolean,
  ) => void
  markSaved: () => void
  markValidationChecked: () => void
  setValidationErrors: (errors: ValidationError[]) => void
  pushHistory: () => void
  undo: () => void
  redo: () => void
  deleteSelected: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  reset: () => void
}

const initialState = {
  nodes: [],
  edges: [],
  past: [],
  future: [],
  dirty: false,
  validationDirty: false,
  validationErrors: [],
}

export const useDiagramStore = create<DiagramStore>((set, get) => ({
  ...initialState,

  load: (nodes, edges) => set({
    ...initialState,
    nodes,
    edges,
  }),

  setNodes: (nodes, markDirty = true, invalidateValidation = markDirty) => set((state) => ({
    nodes,
    dirty: markDirty ? true : state.dirty,
    validationDirty: invalidateValidation ? true : state.validationDirty,
    validationErrors: invalidateValidation ? [] : state.validationErrors,
  })),

  setEdges: (edges, markDirty = true, invalidateValidation = markDirty) => set((state) => ({
    edges,
    dirty: markDirty ? true : state.dirty,
    validationDirty: invalidateValidation ? true : state.validationDirty,
    validationErrors: invalidateValidation ? [] : state.validationErrors,
  })),

  markSaved: () => set({ dirty: false }),
  markValidationChecked: () => set({ validationDirty: false }),
  setValidationErrors: (validationErrors) => set({ validationErrors }),

  pushHistory: () => {
    const { nodes, edges, past } = get()
    set({
      past: [...past.slice(-MAX_HISTORY), {
        nodes: structuredClone(nodes),
        edges: structuredClone(edges),
      }],
      future: [],
    })
  },

  undo: () => {
    const { past, nodes, edges } = get()
    if (past.length === 0) return
    const previous = past[past.length - 1]
    set({
      past: past.slice(0, -1),
      future: [...get().future, {
        nodes: structuredClone(nodes),
        edges: structuredClone(edges),
      }],
      nodes: previous.nodes,
      edges: previous.edges,
      dirty: true,
      validationDirty: true,
      validationErrors: [],
    })
  },

  redo: () => {
    const { future, nodes, edges } = get()
    if (future.length === 0) return
    const next = future[future.length - 1]
    set({
      future: future.slice(0, -1),
      past: [...get().past, {
        nodes: structuredClone(nodes),
        edges: structuredClone(edges),
      }],
      nodes: next.nodes,
      edges: next.edges,
      dirty: true,
      validationDirty: true,
      validationErrors: [],
    })
  },

  deleteSelected: () => {
    const { nodes, edges } = get()
    const selectedNodes = nodes.filter((node) => node.selected)
    const selectedEdges = edges.filter((edge) => edge.selected)
    if (selectedNodes.length === 0 && selectedEdges.length === 0) return

    get().pushHistory()
    const selectedNodeIds = new Set(selectedNodes.map((node) => node.id))
    set({
      nodes: nodes.filter((node) => !node.selected),
      edges: edges.filter(
        (edge) =>
          !edge.selected &&
          !selectedNodeIds.has(edge.source) &&
          !selectedNodeIds.has(edge.target),
      ),
      dirty: true,
      validationDirty: true,
      validationErrors: [],
    })
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
  reset: () => set(initialState),
}))
