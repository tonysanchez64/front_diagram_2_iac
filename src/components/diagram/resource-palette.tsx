import { useState } from 'react'
import { Search, ChevronDown, ChevronRight } from 'lucide-react'
import { useAwsResources } from '@/hooks/use-aws-resources'
import { AwsIcon } from '@/components/shared/aws-icon'

export function ResourcePalette() {
  const { categories, getByCategory } = useAwsResources()
  const [search, setSearch] = useState('')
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
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ resourceId, label, icon }))
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside className="w-64 bg-surface-secondary border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold text-text-primary mb-3">AWS Resources</h2>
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
                    <div
                      key={resource.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, resource.id, resource.label, resource.icon)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-grab hover:bg-surface-tertiary active:cursor-grabbing transition-colors group"
                    >
                      <AwsIcon
                        icon={resource.icon}
                        size={16}
                        className="text-text-muted group-hover:text-accent transition-colors"
                      />
                      <span className="text-xs text-text-secondary group-hover:text-text-primary transition-colors">
                        {resource.label}
                      </span>
                    </div>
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
