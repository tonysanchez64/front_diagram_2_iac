import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { AlertCircle } from 'lucide-react'
import { AwsIcon } from '@/components/shared/aws-icon'
import { useDiagramStore } from '@/stores/diagram-store'

interface AwsNodeData {
  label: string
  icon: string
  resourceType: string
  [key: string]: unknown
}

export const AwsResourceNode = memo(function AwsResourceNode({ id, data, selected }: NodeProps) {
  const { label, icon } = data as AwsNodeData
  const hasValidationError = useDiagramStore((state) =>
    state.validationErrors.some((error) => error.nodeId === id),
  )

  return (
    <div
      className={`relative px-4 py-3 rounded-xl border bg-surface-secondary shadow-lg min-w-[156px] transition-all ${
        hasValidationError
          ? 'border-danger shadow-danger/10'
          : selected
            ? 'border-accent shadow-accent/20'
            : 'border-border hover:border-border-hover'
      }`}
    >
      <Handle
        type="target"
        position={Position.Right}
        className="diagram-handle diagram-handle-target"
      />
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-accent-muted">
          <AwsIcon icon={icon} size={18} className="text-accent" />
        </div>
        <div>
          <p className="text-xs text-text-muted font-medium uppercase tracking-wide">
            {(data as AwsNodeData).resourceType}
          </p>
          <p className="text-sm font-medium text-text-primary">{label as string}</p>
        </div>
      </div>
      {hasValidationError && (
        <div className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-danger text-white shadow-md">
          <AlertCircle size={12} />
        </div>
      )}
      <Handle
        type="source"
        position={Position.Left}
        className="diagram-handle diagram-handle-source"
      />
    </div>
  )
})
