import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Cloud, Loader2, LockKeyhole } from 'lucide-react'
import type { DeploymentTarget } from '@/types'

interface DeploymentTargetPickerProps {
  targetId: string | null
  targets: DeploymentTarget[]
  locked: boolean
  deployed: boolean
  onChange: (targetId: string) => Promise<void>
}

export function DeploymentTargetPicker({
  targetId,
  targets,
  locked,
  deployed,
  onChange,
}: DeploymentTargetPickerProps) {
  const [open, setOpen] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const selectedTarget = targets.find((target) => target.id === targetId)
  const disabled = locked || isAssigning || targets.length === 0

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  async function selectTarget(nextTargetId: string) {
    setOpen(false)
    if (nextTargetId === targetId) return

    setIsAssigning(true)
    try {
      await onChange(nextTargetId)
    } finally {
      setIsAssigning(false)
    }
  }

  return (
    <div ref={containerRef} className="target-picker">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((visible) => !visible)}
        className="target-picker-trigger"
        title={
          deployed
            ? 'The target is locked while this diagram is deployed'
            : locked
              ? 'The target is locked while an operation is active'
              : 'Choose the AWS target for deployment'
        }
      >
        <Cloud size={14} className="target-picker-icon" />
        <span className="target-picker-context">
          {deployed ? 'Deployed' : 'Target'}
        </span>
        <span className="target-picker-name">
          {selectedTarget?.name ?? (targets.length === 0 ? 'No targets' : 'Choose target')}
        </span>
        {isAssigning ? (
          <Loader2 size={14} className="animate-spin" />
        ) : locked ? (
          <LockKeyhole size={13} />
        ) : (
          <ChevronDown
            size={14}
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {open && (
        <div role="listbox" aria-label="AWS deployment targets" className="target-picker-menu">
          {targets.map((target) => {
            const selected = target.id === targetId
            return (
              <button
                key={target.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => void selectTarget(target.id)}
                className={`target-picker-option ${selected ? 'target-picker-option-selected' : ''}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="target-picker-option-name">{target.name}</span>
                  <span className="target-picker-option-region">
                    AWS · {target.region}
                  </span>
                </span>
                {selected && <Check size={14} className="shrink-0 text-accent" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
