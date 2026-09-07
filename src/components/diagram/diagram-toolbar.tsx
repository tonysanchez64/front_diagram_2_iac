import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Blocks,
  CheckCircle2,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Redo2,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import { useDiagramStore } from '@/stores/diagram-store'
import { useToastStore } from '@/stores/toast-store'
import type { DiagramStatus } from '@/types'

interface DiagramToolbarProps {
  projectId: string
  diagramName: string
  diagramStatus: DiagramStatus
  isSaving: boolean
  isValidating: boolean
  deploymentsOpen: boolean
  deploymentCount: number
  onNameChange: (name: string) => Promise<void>
  onSave: () => Promise<void>
  onValidate: () => Promise<void>
  onToggleResources: () => void
  onToggleDeployments: () => void
}

export function DiagramToolbar({
  projectId,
  diagramName,
  diagramStatus,
  isSaving,
  isValidating,
  deploymentsOpen,
  deploymentCount,
  onNameChange,
  onSave,
  onValidate,
  onToggleResources,
  onToggleDeployments,
}: DiagramToolbarProps) {
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [editValue, setEditValue] = useState(diagramName)
  const {
    nodes,
    edges,
    dirty,
    validationDirty,
    undo,
    redo,
    canUndo,
    canRedo,
    deleteSelected,
  } = useDiagramStore()
  const addToast = useToastStore((state) => state.addToast)
  const hasSelection = nodes.some((node) => node.selected) || edges.some((edge) => edge.selected)
  const editingLocked = ['VALIDATING', 'DEPLOYING'].includes(diagramStatus)
  const canValidate =
    !editingLocked &&
    diagramStatus !== 'DEPLOYED' &&
    !isValidating &&
    nodes.length > 0

  function startEditing() {
    setEditValue(diagramName)
    setIsEditing(true)
  }

  async function commitRename() {
    if (isRenaming) return
    const trimmedName = editValue.trim()
    if (trimmedName.length < 3 || trimmedName === diagramName) {
      setEditValue(diagramName)
      setIsEditing(false)
      return
    }

    setIsRenaming(true)
    try {
      await onNameChange(trimmedName)
      setIsEditing(false)
    } catch (error) {
      setEditValue(diagramName)
      addToast(errorMessage(error, 'Unable to rename the diagram'), 'error')
    } finally {
      setIsRenaming(false)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault()
      void commitRename()
    }
    if (event.key === 'Escape') {
      setEditValue(diagramName)
      setIsEditing(false)
    }
  }

  function handleDelete() {
    if (editingLocked) return
    deleteSelected()
    addToast('Selected resources removed', 'info')
  }

  return (
    <header className="diagram-toolbar">
      <div className="diagram-toolbar-identity">
        <button
          onClick={() => navigate(`/projects/${projectId}`)}
          className="icon-button"
          title="Back to project"
        >
          <ArrowLeft size={16} />
        </button>

        <div className="mx-1 h-5 w-px bg-border" />

        <div className="min-w-0">
          {isEditing ? (
            <div className="relative">
              <input
                autoFocus
                type="text"
                minLength={3}
                maxLength={50}
                value={editValue}
                onChange={(event) => setEditValue(event.target.value)}
                onBlur={() => void commitRename()}
                onKeyDown={handleKeyDown}
                disabled={isRenaming}
                className="field-input h-8 w-48 py-1 text-sm font-semibold"
              />
              {isRenaming && (
                <Loader2 size={12} className="absolute right-2 top-2 text-text-muted animate-spin" />
              )}
            </div>
          ) : (
            <button onClick={startEditing} className="group flex min-w-0 items-center gap-1.5">
              <h1 className="truncate text-sm font-semibold text-text-primary">{diagramName}</h1>
              <Pencil
                size={12}
                className="shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100"
              />
            </button>
          )}
          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-text-muted">
            <span>{nodes.length} resources</span>
            <span>·</span>
            <StatusBadge status={validationDirty ? 'DRAFT' : diagramStatus} />
          </div>
        </div>
      </div>

      <div className="diagram-toolbar-actions">
        <button
          type="button"
          onClick={onToggleResources}
          className="icon-button mobile-editor-action"
          title="Resources"
        >
          <Blocks size={16} />
        </button>
        <div className="hidden items-center gap-1 lg:flex">
          <button
            onClick={undo}
            disabled={editingLocked || !canUndo()}
            title="Undo"
            className="icon-button"
          >
            <Undo2 size={15} />
          </button>
          <button
            onClick={redo}
            disabled={editingLocked || !canRedo()}
            title="Redo"
            className="icon-button"
          >
            <Redo2 size={15} />
          </button>
          <button
            onClick={handleDelete}
            disabled={editingLocked || !hasSelection}
            title="Delete selected"
            className="icon-button danger-icon-button"
          >
            <Trash2 size={15} />
          </button>
          <div className="mx-1 h-5 w-px bg-border" />
        </div>

        <button
          onClick={() => void onSave()}
          disabled={editingLocked || isSaving || !dirty}
          className="secondary-button"
        >
          {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {isSaving ? 'Saving' : dirty ? 'Save' : 'Saved'}
        </button>

        <button
          onClick={() => void onValidate()}
          disabled={!canValidate}
          className="secondary-button"
        >
          {isValidating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <CheckCircle2 size={14} />
          )}
          Validate
        </button>

        <button
          onClick={onToggleDeployments}
          className={`secondary-button deployment-drawer-button ${
            deploymentsOpen ? 'deployment-drawer-button-active' : ''
          }`}
          title={deploymentsOpen ? 'Close deployments' : 'Open deployments'}
        >
          {deploymentsOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
          <span>Deployments</span>
          {deploymentCount > 0 && (
            <span className="deployment-count">{deploymentCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}

function StatusBadge({ status }: { status: DiagramStatus }) {
  const className =
    status === 'VALIDATED' || status === 'DEPLOYED'
      ? 'status-badge-success'
      : status === 'FAILED'
        ? 'status-badge-danger'
        : status === 'VALIDATING' || status === 'DEPLOYING'
          ? 'status-badge-warning'
          : 'status-badge-neutral'

  return (
    <span className={`status-badge ${className}`}>
      {status.replaceAll('_', ' ').toLowerCase()}
    </span>
  )
}
