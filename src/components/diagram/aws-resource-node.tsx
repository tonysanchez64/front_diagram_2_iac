import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { AwsIcon } from '@/components/shared/aws-icon'

interface AwsNodeData {
  label: string
  icon: string
  resourceType: string
  [key: string]: unknown
}

export const AwsResourceNode = memo(function AwsResourceNode({ data, selected }: NodeProps) {
  const { label, icon } = data as AwsNodeData

  return (
    <div
      className={`px-4 py-3 rounded-xl border bg-surface-secondary shadow-lg min-w-[140px] transition-all ${
        selected ? 'border-accent shadow-accent/20' : 'border-border hover:border-border-hover'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-accent !border-surface-secondary !w-2.5 !h-2.5" />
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
      <Handle type="source" position={Position.Bottom} className="!bg-accent !border-surface-secondary !w-2.5 !h-2.5" />
    </div>
  )
})
