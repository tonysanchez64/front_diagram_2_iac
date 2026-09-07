import { useState } from 'react'
import { Search, ChevronDown, ChevronRight, LockKeyhole, X } from 'lucide-react'
import { useAwsResources } from '@/hooks/use-aws-resources'
import { AwsIcon } from '@/components/shared/aws-icon'
import { useDiagramStore } from '@/stores/diagram-store'
import type { AwsResourceDefinition } from '@/domain/aws-resources'
import type { DiagramNode } from '@/types'

interface ResourcePaletteProps {
  disabled?: boolean
  open?: boolean
  onClose?: () => void
}

export function ResourcePalette({
  disabled = false,
  open = false,
  onClose,
}: ResourcePaletteProps) {
  const { categories, getByCategory } = useAwsResources()
  const [search, setSearch] = useState('')
  const nodes = useDiagramStore((state) => state.nodes)
  const setNodes = useDiagramStore((state) => state.setNodes)
  const pushHistory = useDiagramStore((state) => state.pushHistory)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(categories),
  )

  function toggleCategory(category: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(category)) next.delete(category)
      else next.add(category)
      return next
    })
  }

  function onDragStart(event: React.DragEvent, resourceId: string, label: string, icon: string) {
    if (disabled) {
      event.preventDefault()
      return
    }
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ resourceId, label, icon }))
    event.dataTransfer.effectAllowed = 'move'
  }

  function addResource(resource: AwsResourceDefinition) {
    if (disabled) return
    const index = nodes.length
    const node: DiagramNode = {
      id: nextNodeId(resource.id, nodes),
      type: 'awsResource',
      position: {
        x: 80 + (index % 3) * 190,
        y: 80 + Math.floor(index / 3) * 130,
      },
      data: {
        label: resource.label,
        icon: resource.icon,
        resourceType: resource.id,
      },
    }

    pushHistory()
    setNodes([...nodes, node])
  }

  return (
    <aside className={`resource-palette ${open ? 'resource-palette-open' : ''}`}>
      <div className="p-4 border-b border-border">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Deployable resources</h2>
            <p className="mt-1 text-[11px] leading-4 text-text-muted">
              Drag or select a resource. Connections point to its dependency.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-button editor-panel-close"
            title="Close resources"
          >
            <X size={16} />
          </button>
        </div>
        {disabled ? (
          <div className="editor-lock-note">
            <LockKeyhole size={13} />
            Editing is locked in this state.
          </div>
        ) : (
          <p className="mt-1 text-[11px] leading-4 text-text-muted">
            Add resources from the supported MVP contract.
          </p>
        )}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources..."
            className="w-full pl-8 pr-3 py-2 bg-surface-tertiary border border-border rounded-lg text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {categories.map((category) => {
          const resources = getByCategory(category).filter((r) =>
            r.label.toLowerCase().includes(search.toLowerCase()),
          )
          if (resources.length === 0) return null

          const isExpanded = expandedCategories.has(category)

          return (
            <div key={category} className="mb-1">
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {category}
              </button>

              {isExpanded && (
                <div className="space-y-0.5 ml-2">
                  {resources.map((resource) => (
                    <button
                      type="button"
                      key={resource.id}
                      draggable={!disabled}
                      disabled={disabled}
                      onDragStart={(e) => onDragStart(e, resource.id, resource.label, resource.icon)}
                      onClick={() => addResource(resource)}
                      title={`Add ${resource.label}`}
                      className="group block w-full cursor-grab rounded-lg px-3 py-2.5 text-left hover:bg-surface-tertiary active:cursor-grabbing transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <AwsIcon
                          icon={resource.icon}
                          size={16}
                          className="text-text-muted group-hover:text-accent transition-colors"
                        />
                        <span className="text-xs font-medium text-text-secondary group-hover:text-text-primary transition-colors">
                          {resource.label}
                        </span>
                      </div>
                      <p className="ml-[26px] mt-1 text-[10px] leading-4 text-text-muted">
                        {resource.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

function nextNodeId(resourceId: string, nodes: DiagramNode[]): string {
  let suffix = nodes.length + 1
  while (nodes.some((node) => node.id === `${resourceId}-${suffix}`)) {
    suffix += 1
  }
  return `${resourceId}-${suffix}`
}
