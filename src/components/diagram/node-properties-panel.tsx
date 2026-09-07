import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, X } from 'lucide-react'
import type { DiagramNode } from '@/types'
import { AwsIcon } from '@/components/shared/aws-icon'
import { getResourceById } from '@/domain/aws-resources'
import { useDiagramStore } from '@/stores/diagram-store'

interface NodePropertiesPanelProps {
  node: DiagramNode | null
  onClose: () => void
  readOnly?: boolean
}

const EASE = [0.23, 1, 0.32, 1] as const

export function NodePropertiesPanel({
  node,
  onClose,
  readOnly = false,
}: NodePropertiesPanelProps) {
  const nodes = useDiagramStore((state) => state.nodes)
  const setNodes = useDiagramStore((state) => state.setNodes)
  const validationErrors = useDiagramStore((state) => state.validationErrors)

  const currentNode = node ? nodes.find((candidate) => candidate.id === node.id) : null
  const resource = currentNode ? getResourceById(currentNode.data.resourceType) : undefined
  const nodeErrors = currentNode
    ? validationErrors.filter((error) => error.nodeId === currentNode.id)
    : []

  function updateField(field: string, value: string) {
    if (!currentNode || readOnly) return
    setNodes(
      nodes.map((candidate) =>
        candidate.id === currentNode.id
          ? {
              ...candidate,
              data: {
                ...candidate.data,
                [field]: value,
              },
            }
          : candidate,
      ),
    )
  }

  return (
    <AnimatePresence>
      {currentNode && resource && (
        <motion.aside
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="node-properties-panel"
        >
          <div className="flex items-start justify-between gap-3 p-4 border-b border-border">
            <div className="flex items-start gap-3 min-w-0">
              <div className="resource-icon">
                <AwsIcon icon={resource.icon} size={19} />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-text-primary">
                  {currentNode.data.label}
                </h3>
                <p className="mt-1 text-[11px] leading-4 text-text-muted">
                  {resource.description}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              title="Close properties"
              className="icon-button shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {readOnly && (
              <div className="editor-lock-note">
                This diagram is read-only while its infrastructure state is active.
              </div>
            )}
            {nodeErrors.length > 0 && (
              <div className="rounded-lg border border-danger/30 bg-danger-muted p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-danger">
                  <AlertCircle size={14} />
                  Validation issue
                </div>
                <ul className="space-y-1 text-xs leading-5 text-text-secondary">
                  {nodeErrors.map((error) => (
                    <li key={`${error.type}-${error.message}`}>{error.message}</li>
                  ))}
                </ul>
              </div>
            )}

            <Field
              label="Display name"
              value={currentNode.data.label}
              placeholder={resource.label}
              onChange={(value) => updateField('label', value)}
              disabled={readOnly}
            />

            {resource.fields.length > 0 && (
              <div className="space-y-4 border-t border-border pt-5">
                <div>
                  <h4 className="text-xs font-semibold text-text-primary">Infrastructure inputs</h4>
                  <p className="mt-1 text-[11px] leading-4 text-text-muted">
                    Required values are checked by the backend validator.
                  </p>
                </div>
                {resource.fields.map((field) => (
                  <Field
                    key={field.key}
                    label={field.label}
                    required={field.required}
                    value={String(currentNode.data[field.key] ?? '')}
                    placeholder={field.placeholder}
                    mono
                    onChange={(value) => updateField(field.key, value)}
                    disabled={readOnly}
                  />
                ))}
              </div>
            )}

            <div className="border-t border-border pt-4 text-[10px] leading-5 text-text-muted">
              <p>
                API type: <span className="font-mono text-text-secondary">{resource.apiType}</span>
              </p>
              <p className="truncate">
                Node ID: <span className="font-mono text-text-secondary">{currentNode.id}</span>
              </p>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function Field({
  label,
  value,
  placeholder,
  required = false,
  mono = false,
  onChange,
  disabled = false,
}: {
  label: string
  value: string
  placeholder: string
  required?: boolean
  mono?: boolean
  onChange: (value: string) => void
  disabled?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-xs font-medium text-text-secondary">
        {label}
        {required && <span className="text-danger">*</span>}
      </span>
      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`field-input ${mono ? 'font-mono' : ''}`}
      />
    </label>
  )
}
