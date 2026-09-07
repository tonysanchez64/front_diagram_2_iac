import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  CloudUpload,
  Loader2,
} from 'lucide-react'
import { ResourcePalette } from './resource-palette'
import { DiagramCanvas } from './diagram-canvas'
import { DiagramToolbar } from './diagram-toolbar'
import { NodePropertiesPanel } from './node-properties-panel'
import { DeploymentPanel } from './deployment-panel'
import { useDeploymentStore } from '@/stores/deployment-store'
import { useDiagramStore } from '@/stores/diagram-store'
import type { DeploymentTarget, DiagramStatus } from '@/types'

interface DiagramEditorProps {
  projectId: string
  diagramId: string
  diagramName: string
  diagramStatus: DiagramStatus
  targetId: string | null
  targets: DeploymentTarget[]
  isSaving: boolean
  isValidating: boolean
  isDeploying: boolean
  onNameChange: (name: string) => Promise<void>
  onSave: () => Promise<void>
  onValidate: () => Promise<void>
  onTargetChange: (targetId: string) => Promise<void>
  onDeploy: () => Promise<void>
}

export function DiagramEditor({
  projectId,
  diagramId,
  diagramName,
  diagramStatus,
  targetId,
  targets,
  isSaving,
  isValidating,
  isDeploying,
  onNameChange,
  onSave,
  onValidate,
  onTargetChange,
  onDeploy,
}: DiagramEditorProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [showDeployments, setShowDeployments] = useState(false)
  const [showPalette, setShowPalette] = useState(false)
  const deployments = useDeploymentStore((state) => state.deployments)
  const storeNodes = useDiagramStore((s) => s.nodes)
  const dirty = useDiagramStore((s) => s.dirty)
  const validationDirty = useDiagramStore((s) => s.validationDirty)
  const validationErrors = useDiagramStore((s) => s.validationErrors)
  const selectedNode = storeNodes.find((node) => node.id === selectedNodeId) ?? null
  const effectiveStatus =
    validationDirty && !['VALIDATING', 'DEPLOYING'].includes(diagramStatus)
      ? 'DRAFT'
      : diagramStatus
  const editable = !['VALIDATING', 'DEPLOYING'].includes(effectiveStatus)
  const selectedTarget = targets.find((target) => target.id === targetId)
  const rightPanelOpen = showDeployments || Boolean(selectedNode)

  function closePanels() {
    setShowPalette(false)
    setShowDeployments(false)
    setSelectedNodeId(null)
  }

  return (
    <div className="flex flex-col h-full">
      <DiagramToolbar
        projectId={projectId}
        diagramName={diagramName}
        diagramStatus={effectiveStatus}
        isSaving={isSaving}
        isValidating={isValidating}
        deploymentsOpen={showDeployments}
        deploymentCount={deployments.length}
        onNameChange={onNameChange}
        onSave={onSave}
        onValidate={onValidate}
        onToggleResources={() => setShowPalette((visible) => !visible)}
        onToggleDeployments={() => setShowDeployments((visible) => !visible)}
      />
      <DiagramStateNotice
        status={effectiveStatus}
        targetName={selectedTarget?.name}
        validationIssueCount={validationErrors.length}
        dirty={dirty}
      />
      <div className="diagram-workspace">
        {(showPalette || rightPanelOpen) && (
          <button
            type="button"
            aria-label="Close editor panel"
            onClick={closePanels}
            className="editor-panel-backdrop"
          />
        )}
        <ResourcePalette
          disabled={!editable}
          open={showPalette}
          onClose={() => setShowPalette(false)}
        />
        <DiagramCanvas
          status={effectiveStatus}
          editable={editable}
          onNodeSelect={(node) => {
            setSelectedNodeId(node?.id ?? null)
            if (node) setShowDeployments(false)
          }}
        />
        {showDeployments ? (
          <DeploymentPanel
            projectId={projectId}
            diagramId={diagramId}
            diagramStatus={effectiveStatus}
            targetId={targetId}
            targets={targets}
            isDeploying={isDeploying}
            onTargetChange={onTargetChange}
            onDeploy={onDeploy}
            onClose={() => setShowDeployments(false)}
          />
        ) : (
          <NodePropertiesPanel
            node={selectedNode}
            readOnly={!editable}
            onClose={() => setSelectedNodeId(null)}
          />
        )}
      </div>
    </div>
  )
}

function DiagramStateNotice({
  status,
  targetName,
  validationIssueCount,
  dirty,
}: {
  status: DiagramStatus
  targetName?: string
  validationIssueCount: number
  dirty: boolean
}) {
  const content = stateNoticeContent(status, targetName, validationIssueCount, dirty)
  const Icon = content.icon

  return (
    <div className={`diagram-state-notice diagram-state-${content.tone}`} aria-live="polite">
      <Icon size={14} className={content.spin ? 'animate-spin' : ''} />
      <span>{content.message}</span>
    </div>
  )
}

function stateNoticeContent(
  status: DiagramStatus,
  targetName: string | undefined,
  validationIssueCount: number,
  dirty: boolean,
) {
  if (status === 'VALIDATING') {
    return {
      icon: Loader2,
      message: 'Checking resource properties and dependency rules…',
      tone: 'working',
      spin: true,
    }
  }
  if (status === 'VALIDATED') {
    return {
      icon: CheckCircle2,
      message: dirty
        ? 'Validation remains valid. Save the new layout before deployment.'
        : targetName
          ? `Validation passed. Ready to deploy to ${targetName}.`
          : 'Validation passed. Choose an AWS target to continue.',
      tone: 'success',
      spin: false,
    }
  }
  if (status === 'DEPLOYING') {
    return {
      icon: CloudUpload,
      message: `Deploying${targetName ? ` to ${targetName}` : ''}. Editing is temporarily locked.`,
      tone: 'working',
      spin: false,
    }
  }
  if (status === 'DEPLOYED') {
    return {
      icon: CheckCircle2,
      message: dirty
        ? 'The deployed infrastructure is unchanged. Save the new canvas layout when ready.'
        : `Deployed${targetName ? ` to ${targetName}` : ''}. Editing deployable content will create a new draft.`,
      tone: 'success',
      spin: false,
    }
  }
  if (status === 'FAILED') {
    return {
      icon: AlertTriangle,
      message:
        validationIssueCount > 0
          ? `Validation found ${validationIssueCount} issue${validationIssueCount === 1 ? '' : 's'}. Fix the highlighted resources and validate again.`
          : 'Deployment failed. Inspect deployment history, then validate again before retrying.',
      tone: 'danger',
      spin: false,
    }
  }

  return {
    icon: CircleDashed,
    message: dirty
      ? 'You have unsaved graph changes. Save and validate when the diagram is ready.'
      : 'Build the dependency graph, then validate it before deployment.',
    tone: 'neutral',
    spin: false,
  }
}
