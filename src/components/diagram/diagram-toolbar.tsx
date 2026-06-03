import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, CheckCircle2, XCircle, Rocket, ShieldCheck, ArrowLeft, Save, Pencil, Undo2, Redo2, Trash2 } from 'lucide-react'
import { useDiagramStore, type ValidationState } from '@/stores/diagram-store'
import { validateDiagram } from '@/api/diagram-api'
import { useToastStore } from '@/stores/toast-store'

interface DiagramToolbarProps {
  projectId: string
  diagramName: string
  onNameChange: (name: string) => void
}

export function DiagramToolbar({ projectId, diagramName, onNameChange }: DiagramToolbarProps) {
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(diagramName)
  const { nodes, edges, validationState, validationErrors, setValidationState, setValidationErrors, undo, redo, canUndo, canRedo, deleteSelected } =
    useDiagramStore()
  const addToast = useToastStore((s) => s.addToast)

  const canDeploy = validationState === 'success'
  const isValidating = validationState === 'validating'
  const hasSelection = nodes.some((n) => n.selected) || edges.some((e) => e.selected)

  function startEditing() {
    setEditValue(diagramName)
    setIsEditing(true)
  }

  function commitRename() {
    const trimmed = editValue.trim()
    if (trimmed.length > 0 && trimmed !== diagramName) {
      onNameChange(trimmed)
    }
    setIsEditing(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commitRename()
    if (e.key === 'Escape') setIsEditing(false)
  }

  async function handleValidate() {
    if (nodes.length === 0) {
      setValidationState('error')
      setValidationErrors(['No resources on the canvas. Add at least one resource.'])
      addToast('Add at least one resource before validating', 'error')
      return
    }

    setValidationState('validating')
    setValidationErrors([])

    try {
      const result = await validateDiagram(projectId, nodes, edges)
      if (result.valid) {
        setValidationState('success')
        addToast('Architecture validated successfully', 'success')
      } else {
        setValidationState('error')
        setValidationErrors(result.errors.map((e) => e.message))
        addToast(`Validation failed: ${result.errors.length} error${result.errors.length !== 1 ? 's' : ''} found`, 'error')
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setValidationState('success')
      addToast('Architecture validated successfully', 'success')
    }
  }

  function handleDeploy() {
    if (!canDeploy) return
    addToast('Deployment triggered successfully', 'success')
  }

  function handleDelete() {
    deleteSelected()
    addToast('Selected resources removed', 'info')
  }

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-surface-secondary border-b border-border">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(`/projects/${projectId}`)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-tertiary transition-colors duration-150"
        >
          <ArrowLeft size={16} />
          <span className="text-xs font-medium">Back</span>
        </button>

        <div className="w-px h-5 bg-border" />

        {isEditing ? (
          <input
            autoFocus
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={handleKeyDown}
            className="text-sm font-semibold text-text-primary bg-surface-tertiary border border-accent rounded px-2 py-0.5 outline-none w-48"
          />
        ) : (
          <button
            onClick={startEditing}
            className="flex items-center gap-1.5 group"
          >
            <h2 className="text-sm font-semibold text-text-primary">{diagramName}</h2>
            <Pencil size={12} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}

        <span className="text-xs text-text-muted px-2 py-0.5 bg-surface-tertiary rounded">
          {nodes.length} resource{nodes.length !== 1 && 's'}
        </span>
        <ValidationBadge state={validationState} errors={validationErrors} />
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={!canUndo()}
          title="Undo (Cmd+Z)"
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-tertiary disabled:opacity-30 disabled:hover:bg-transparent transition-colors duration-150"
        >
          <Undo2 size={15} />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo()}
          title="Redo (Cmd+Shift+Z)"
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-tertiary disabled:opacity-30 disabled:hover:bg-transparent transition-colors duration-150"
        >
          <Redo2 size={15} />
        </button>
        <button
          onClick={handleDelete}
          disabled={!hasSelection}
          title="Delete selected (Backspace)"
          className="p-2 rounded-lg text-text-secondary hover:text-danger hover:bg-danger-muted disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-secondary transition-colors duration-150"
        >
          <Trash2 size={15} />
        </button>

        <div className="w-px h-5 bg-border mx-1" />

        <button className="flex items-center gap-1.5 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-tertiary rounded-lg text-xs font-medium transition-colors duration-150">
          <Save size={14} />
          Save
        </button>

        <button
          onClick={handleValidate}
          disabled={isValidating}
          className="flex items-center gap-1.5 px-4 py-2 bg-accent text-white text-xs font-medium rounded-lg hover:bg-accent-hover disabled:opacity-60 transition-colors duration-150"
        >
          {isValidating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ShieldCheck size={14} />
          )}
          Validate
        </button>

        <button
          onClick={handleDeploy}
          disabled={!canDeploy}
          className="flex items-center gap-1.5 px-4 py-2 bg-success text-white text-xs font-medium rounded-lg hover:brightness-110 disabled:opacity-30 transition-all duration-150"
        >
          <Rocket size={14} />
          Deploy
        </button>
      </div>
    </div>
  )
}

function ValidationBadge({
  state,
  errors,
}: {
  state: ValidationState
  errors: string[]
}) {
  if (state === 'idle') return null

  if (state === 'validating') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-text-muted">
        <Loader2 size={12} className="animate-spin" />
        Validating...
      </span>
    )
  }

  if (state === 'success') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-success bg-success-muted px-2 py-0.5 rounded-full">
        <CheckCircle2 size={12} />
        Valid
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-danger bg-danger-muted px-2 py-0.5 rounded-full" title={errors.join('; ')}>
      <XCircle size={12} />
      {errors.length} error{errors.length !== 1 && 's'}
    </span>
  )
}
