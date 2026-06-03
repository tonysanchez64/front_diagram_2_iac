import { useCallback, useRef } from 'react'
import type { Node, Edge } from '@xyflow/react'

interface HistoryEntry {
  nodes: Node[]
  edges: Edge[]
}

const MAX_HISTORY = 50

export function useUndoRedo() {
  const past = useRef<HistoryEntry[]>([])
  const future = useRef<HistoryEntry[]>([])

  const pushState = useCallback((nodes: Node[], edges: Edge[]) => {
    past.current = [...past.current.slice(-MAX_HISTORY), { nodes: structuredClone(nodes), edges: structuredClone(edges) }]
    future.current = []
  }, [])

  const undo = useCallback((currentNodes: Node[], currentEdges: Edge[]) => {
    const prev = past.current.pop()
    if (!prev) return null
    future.current.push({ nodes: structuredClone(currentNodes), edges: structuredClone(currentEdges) })
    return prev
  }, [])

  const redo = useCallback((currentNodes: Node[], currentEdges: Edge[]) => {
    const next = future.current.pop()
    if (!next) return null
    past.current.push({ nodes: structuredClone(currentNodes), edges: structuredClone(currentEdges) })
    return next
  }, [])

  const canUndo = useCallback(() => past.current.length > 0, [])
  const canRedo = useCallback(() => future.current.length > 0, [])

  return { pushState, undo, redo, canUndo, canRedo }
}
