import { useState, useEffect } from 'react'
import type { Node } from '@xyflow/react'
import { ResourcePalette } from './resource-palette'
import { DiagramCanvas } from './diagram-canvas'
import { DiagramToolbar } from './diagram-toolbar'
import { NodePropertiesPanel } from './node-properties-panel'
import { useDiagramStore } from '@/stores/diagram-store'

interface DiagramEditorProps {
  projectId: string
  diagramName: string
  onNameChange: (name: string) => void
}

export function DiagramEditor({ projectId, diagramName, onNameChange }: DiagramEditorProps) {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const storeNodes = useDiagramStore((s) => s.nodes)

  useEffect(() => {
    if (selectedNode && !storeNodes.some((n) => n.id === selectedNode.id)) {
      setSelectedNode(null)
    }
  }, [storeNodes, selectedNode])

  return (
    <div className="flex flex-col h-full">
      <DiagramToolbar projectId={projectId} diagramName={diagramName} onNameChange={onNameChange} />
      <div className="flex flex-1 overflow-hidden">
        <ResourcePalette />
        <DiagramCanvas onNodeSelect={setSelectedNode} />
        <NodePropertiesPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
      </div>
    </div>
  )
}
