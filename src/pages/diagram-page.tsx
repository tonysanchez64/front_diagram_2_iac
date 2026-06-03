import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { DiagramEditor } from '@/components/diagram/diagram-editor'

export function DiagramPage() {
  const { projectId, diagramId } = useParams<{ projectId: string; diagramId: string }>()
  const [name, setName] = useState(diagramId === 'new' ? 'Untitled Diagram' : `Diagram ${diagramId}`)

  return (
    <div className="h-screen flex flex-col">
      <DiagramEditor
        projectId={projectId ?? ''}
        diagramName={name}
        onNameChange={setName}
      />
    </div>
  )
}
