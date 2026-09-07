import { useCallback, useMemo, useRef } from 'react'
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  ReactFlow,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type ReactFlowInstance,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { DiagramEdge, DiagramNode } from '@/types'
import type { DiagramStatus, ValidationError } from '@/types'
import { getResourceById } from '@/domain/aws-resources'
import { useDiagramStore } from '@/stores/diagram-store'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { AwsResourceNode } from './aws-resource-node'

const nodeTypes = { awsResource: AwsResourceNode }

interface DiagramCanvasProps {
  onNodeSelect: (node: DiagramNode | null) => void
  status: DiagramStatus
  editable: boolean
}

export function DiagramCanvas({ onNodeSelect, status, editable }: DiagramCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const reactFlowInstance = useRef<ReactFlowInstance<DiagramNode, DiagramEdge> | null>(null)
  const nodes = useDiagramStore((state) => state.nodes)
  const edges = useDiagramStore((state) => state.edges)
  const setNodes = useDiagramStore((state) => state.setNodes)
  const setEdges = useDiagramStore((state) => state.setEdges)
  const pushHistory = useDiagramStore((state) => state.pushHistory)
  const undo = useDiagramStore((state) => state.undo)
  const redo = useDiagramStore((state) => state.redo)
  const deleteSelected = useDiagramStore((state) => state.deleteSelected)
  const validationErrors = useDiagramStore((state) => state.validationErrors)

  const renderedEdges = useMemo(
    () =>
      edges.map((edge) => {
        const appearance = edgeAppearance(status, edge, validationErrors)
        return {
          ...edge,
          type: 'smoothstep',
          animated: appearance.animated,
          className: `diagram-edge diagram-edge-${appearance.kind}`,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: appearance.color,
            width: 17,
            height: 17,
          },
          pathOptions: {
            borderRadius: 18,
            offset: 22,
          },
          style: {
            stroke: appearance.color,
            strokeWidth: appearance.strokeWidth,
            strokeDasharray: appearance.dash,
          },
        }
      }),
    [edges, status, validationErrors],
  )

  const handleNodesChange = useCallback(
    (changes: NodeChange<DiagramNode>[]) => {
      const changesSemantics = changes.some(
        (change) =>
          change.type !== 'select' &&
          change.type !== 'dimensions' &&
          change.type !== 'position',
      )
      const changesLayout = changes.some((change) => change.type === 'position')
      setNodes(
        applyNodeChanges(changes, nodes),
        changesSemantics || changesLayout,
        changesSemantics,
      )
    },
    [nodes, setNodes],
  )

  const handleEdgesChange = useCallback(
    (changes: EdgeChange<DiagramEdge>[]) => {
      const changesGraph = changes.some((change) => change.type !== 'select')
      setEdges(applyEdgeChanges(changes, edges), changesGraph)
    },
    [edges, setEdges],
  )

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!editable) return
      pushHistory()
      setEdges(addEdge(connection, edges))
    },
    [editable, edges, pushHistory, setEdges],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    if (!editable) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [editable])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      if (!editable) return
      event.preventDefault()
      const serializedResource = event.dataTransfer.getData('application/reactflow')
      if (!serializedResource || !reactFlowInstance.current) return

      const resource = JSON.parse(serializedResource) as {
        resourceId: string
        label: string
        icon: string
      }
      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })
      const newNode: DiagramNode = {
        id: `${resource.resourceId}-${Date.now()}`,
        type: 'awsResource',
        position,
        data: {
          label: resource.label,
          icon: resource.icon,
          resourceType: resource.resourceId,
        },
      }

      pushHistory()
      setNodes([...nodes, newNode])
    },
    [editable, nodes, pushHistory, setNodes],
  )

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: DiagramNode) => onNodeSelect(node),
    [onNodeSelect],
  )

  const shortcuts = useMemo(
    () => ({
      'mod+z': undo,
      'mod+shift+z': redo,
      'mod+y': redo,
      backspace: () => {
        if (!editable) return
        deleteSelected()
        onNodeSelect(null)
      },
      delete: () => {
        if (!editable) return
        deleteSelected()
        onNodeSelect(null)
      },
    }),
    [deleteSelected, editable, onNodeSelect, redo, undo],
  )

  useKeyboardShortcuts(shortcuts)

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow<DiagramNode, DiagramEdge>
        nodes={nodes}
        edges={renderedEdges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        isValidConnection={(connection) =>
          isConnectionAllowed(connection.source, connection.target, nodes)
        }
        onInit={(instance) => {
          reactFlowInstance.current = instance
        }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={handleNodeClick}
        onEdgeClick={() => onNodeSelect(null)}
        onPaneClick={() => onNodeSelect(null)}
        nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        className="bg-surface"
        connectionLineStyle={{ stroke: '#3b9eff', strokeWidth: 2 }}
        nodesDraggable={editable}
        nodesConnectable={editable}
        edgesReconnectable={editable}
        edgesFocusable
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode="Meta"
      >
        <Background color="var(--th-border)" gap={20} size={1} />
        <Controls />
        <MiniMap pannable zoomable nodeStrokeWidth={1.5} />
      </ReactFlow>
    </div>
  )
}

interface EdgeAppearance {
  kind: 'draft' | 'validating' | 'validated' | 'deploying' | 'deployed' | 'error'
  color: string
  dash?: string
  animated: boolean
  strokeWidth: number
}

function edgeAppearance(
  status: DiagramStatus,
  edge: DiagramEdge,
  validationErrors: ValidationError[],
): EdgeAppearance {
  const errorNodeIds = new Set(validationErrors.map((error) => error.nodeId))
  if (errorNodeIds.has(edge.source) || errorNodeIds.has(edge.target)) {
    return {
      kind: 'error',
      color: '#ef4444',
      dash: '5 5',
      animated: false,
      strokeWidth: 2.4,
    }
  }

  if (status === 'VALIDATING') {
    return {
      kind: 'validating',
      color: '#3b9eff',
      animated: true,
      strokeWidth: 2.2,
    }
  }
  if (status === 'VALIDATED') {
    return {
      kind: 'validated',
      color: '#3b9eff',
      animated: false,
      strokeWidth: 2.3,
    }
  }
  if (status === 'DEPLOYING') {
    return {
      kind: 'deploying',
      color: '#f59e0b',
      animated: false,
      strokeWidth: 2.5,
    }
  }
  if (status === 'DEPLOYED') {
    return {
      kind: 'deployed',
      color: '#22c55e',
      animated: false,
      strokeWidth: 2.4,
    }
  }
  if (status === 'FAILED' && validationErrors.length === 0) {
    return {
      kind: 'validated',
      color: '#3b9eff',
      animated: false,
      strokeWidth: 2.3,
    }
  }

  return {
    kind: 'draft',
    color: '#718196',
    dash: '7 6',
    animated: false,
    strokeWidth: 2,
  }
}

function isConnectionAllowed(
  sourceId: string | null,
  targetId: string | null,
  nodes: DiagramNode[],
): boolean {
  if (!sourceId || !targetId || sourceId === targetId) return false

  const source = nodes.find((node) => node.id === sourceId)
  const target = nodes.find((node) => node.id === targetId)
  if (!source || !target) return false

  const sourceType = getResourceById(source.data.resourceType)?.apiType
  const targetType = getResourceById(target.data.resourceType)?.apiType
  const allowedDependencies: Record<string, string[]> = {
    aws_subnet: ['aws_vpc'],
    aws_security_group: ['aws_vpc'],
    aws_ec2_instance: ['aws_subnet', 'aws_security_group'],
  }

  return allowedDependencies[sourceType ?? '']?.includes(targetType ?? '') ?? false
}
