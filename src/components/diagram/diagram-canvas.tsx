import { useCallback, useRef, useEffect, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  type ReactFlowInstance,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { AwsResourceNode } from './aws-resource-node'
import { useDiagramStore } from '@/stores/diagram-store'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'

type AppNode = Node<{ label: string; icon: string; resourceType: string }>
type AppEdge = Edge

const nodeTypes = { awsResource: AwsResourceNode }

interface DiagramCanvasProps {
  onNodeSelect: (node: AppNode | null) => void
}

export function DiagramCanvas({ onNodeSelect }: DiagramCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState<AppNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<AppEdge>([])
  const reactFlowInstance = useRef<ReactFlowInstance<AppNode, AppEdge> | null>(null)

  const storeNodes = useDiagramStore((s) => s.nodes)
  const storeEdges = useDiagramStore((s) => s.edges)
  const validationState = useDiagramStore((s) => s.validationState)
  const storeSetNodes = useDiagramStore((s) => s.setNodes)
  const storeSetEdges = useDiagramStore((s) => s.setEdges)
  const setValidationState = useDiagramStore((s) => s.setValidationState)
  const pushHistory = useDiagramStore((s) => s.pushHistory)
  const undo = useDiagramStore((s) => s.undo)
  const redo = useDiagramStore((s) => s.redo)
  const deleteSelected = useDiagramStore((s) => s.deleteSelected)

  const isValidated = validationState === 'success'

  // Sync store → local (for undo/redo triggering from toolbar)
  useEffect(() => {
    setNodes(storeNodes as AppNode[])
  }, [storeNodes, setNodes])

  useEffect(() => {
    setEdges(storeEdges as AppEdge[])
  }, [storeEdges, setEdges])

  // Update edge appearance when validation state changes
  useEffect(() => {
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        type: 'smoothstep',
        animated: !isValidated,
        style: { stroke: isValidated ? '#22c55e' : '#6366f1', strokeWidth: 2 },
      })),
    )
  }, [isValidated, setEdges])

  // When nodes change locally (drag, select), sync selection to store
  const handleNodesChange = useCallback(
    (changes: NodeChange<AppNode>[]) => {
      onNodesChange(changes)

      // After applying changes, sync to store on next tick so we get the updated nodes
      requestAnimationFrame(() => {
        // We need to read the latest nodes from the internal state
        // setNodes gives us access via functional update
        setNodes((currentNodes) => {
          storeSetNodes(currentNodes)
          return currentNodes
        })
      })
    },
    [onNodesChange, setNodes, storeSetNodes],
  )

  const handleEdgesChange = useCallback(
    (changes: EdgeChange<AppEdge>[]) => {
      onEdgesChange(changes)
      requestAnimationFrame(() => {
        setEdges((currentEdges) => {
          storeSetEdges(currentEdges)
          return currentEdges
        })
      })
    },
    [onEdgesChange, setEdges, storeSetEdges],
  )

  const onConnect = useCallback(
    (params: Connection) => {
      pushHistory()
      setEdges((eds) => {
        const updated = addEdge(params, eds)
        storeSetEdges(updated)
        return updated
      })
      setValidationState('idle')
    },
    [setEdges, pushHistory, storeSetEdges, setValidationState],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const data = event.dataTransfer.getData('application/reactflow')
      if (!data || !reactFlowInstance.current) return

      const { resourceId, label, icon } = JSON.parse(data) as {
        resourceId: string
        label: string
        icon: string
      }

      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newNode: AppNode = {
        id: `${resourceId}-${Date.now()}`,
        type: 'awsResource',
        position,
        data: { label, icon, resourceType: resourceId },
      }

      pushHistory()
      setNodes((nds) => {
        const updated = [...nds, newNode]
        storeSetNodes(updated)
        return updated
      })
      setValidationState('idle')
    },
    [setNodes, pushHistory, storeSetNodes, setValidationState],
  )

  const onInit = useCallback((instance: ReactFlowInstance<AppNode, AppEdge>) => {
    reactFlowInstance.current = instance
  }, [])

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: AppNode) => {
      onNodeSelect(node)
    },
    [onNodeSelect],
  )

  const handlePaneClick = useCallback(() => {
    onNodeSelect(null)
  }, [onNodeSelect])

  const shortcuts = useMemo(
    () => ({
      'mod+z': undo,
      'mod+shift+z': redo,
      'mod+y': redo,
      'backspace': () => { deleteSelected(); onNodeSelect(null) },
      'delete': () => { deleteSelected(); onNodeSelect(null) },
    }),
    [undo, redo, deleteSelected, onNodeSelect],
  )

  useKeyboardShortcuts(shortcuts)

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow<AppNode, AppEdge>
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={handleNodeClick}
        onEdgeClick={() => onNodeSelect(null)}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        className="bg-surface"
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: !isValidated,
          style: { stroke: isValidated ? '#22c55e' : '#6366f1', strokeWidth: 2 },
        }}
        edgesFocusable
        edgesReconnectable
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode="Meta"
      >
        <Background color="#2e3348" gap={20} size={1} />
        <Controls />
        <MiniMap pannable zoomable nodeStrokeWidth={1.5} />
      </ReactFlow>
    </div>
  )
}
