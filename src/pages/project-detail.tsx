import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, FileCode2, Loader2, Plus, Trash2 } from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import { useProjectStore } from '@/stores/project-store'
import { useToastStore } from '@/stores/toast-store'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProjectDetailPage() {
  const { projectId = '' } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const project = useProjectStore((state) => state.getProject(projectId))
  const status = useProjectStore((state) => state.status)
  const error = useProjectStore((state) => state.error)
  const loadProject = useProjectStore((state) => state.loadProject)
  const createDiagram = useProjectStore((state) => state.createDiagram)
  const removeDiagram = useProjectStore((state) => state.removeDiagram)
  const addToast = useToastStore((state) => state.addToast)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    if (projectId) {
      void loadProject(projectId)
    }
  }, [loadProject, projectId])

  async function handleCreateDiagram() {
    if (!projectId || isCreating) return
    setIsCreating(true)

    try {
      const diagram = await createDiagram(projectId, 'Untitled Diagram')
      navigate(`/projects/${projectId}/diagram/${diagram.id}`)
    } catch (requestError) {
      addToast(errorMessage(requestError, 'Unable to create the diagram'), 'error')
      setIsCreating(false)
    }
  }

  async function handleDeleteDiagram(diagramId: string, diagramName: string) {
    if (!window.confirm(`Delete diagram "${diagramName}"?`)) return
    try {
      await removeDiagram(projectId, diagramId)
      addToast('Diagram deleted', 'success')
    } catch (requestError) {
      addToast(errorMessage(requestError, 'Unable to delete the diagram'), 'error')
    }
  }

  function openDiagram(diagramId: string) {
    navigate(`/projects/${projectId}/diagram/${diagramId}`)
  }

  if (!project && status === 'loading') {
    return (
      <div className="p-8 flex items-center gap-2 text-sm text-text-muted">
        <Loader2 size={16} className="animate-spin" />
        Loading project...
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-danger mb-4">{error ?? 'Project not found.'}</p>
        <button
          onClick={() => void loadProject(projectId)}
          className="px-4 py-2 border border-border rounded-lg text-sm text-text-secondary hover:text-text-primary hover:border-border-hover transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="page-shell max-w-5xl">
      <motion.button
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        onClick={() => navigate('/projects')}
        className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors duration-200"
      >
        <ArrowLeft size={16} />
        Back to Projects
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="page-heading"
      >
        <h1>{project.name}</h1>
        <p>{project.description}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: EASE }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Diagrams</h2>
          <button
            onClick={() => void handleCreateDiagram()}
            disabled={isCreating}
            className="primary-button"
          >
            {isCreating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            New Diagram
          </button>
        </div>

        {project.diagrams.length === 0 ? (
          <div className="border border-border border-dashed rounded-lg p-12 flex flex-col items-center text-center">
            <FileCode2 size={32} className="text-text-muted mb-3" />
            <p className="text-sm text-text-secondary mb-4">
              No diagrams yet. Create one to start designing your infrastructure.
            </p>
            <button
              onClick={() => void handleCreateDiagram()}
              disabled={isCreating}
              className="primary-button"
            >
              Create Diagram
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {project.diagrams.map((diagram, index) => (
              <motion.div
                key={diagram.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 + index * 0.05, ease: EASE }}
                role="link"
                tabIndex={0}
                onClick={() => openDiagram(diagram.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    openDiagram(diagram.id)
                  }
                }}
                className="group w-full flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-4 transition-[border-color,box-shadow] duration-200 hover:border-border-hover hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] focus-visible:outline-2 focus-visible:outline-accent"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <FileCode2 size={18} className="text-accent" />
                  <span className="truncate text-sm font-medium text-text-primary">
                    {diagram.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-text-muted capitalize">
                    {diagram.status.replaceAll('_', ' ').toLowerCase()}
                  </span>
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      void handleDeleteDiagram(diagram.id, diagram.name)
                    }}
                    onKeyDown={(event) => event.stopPropagation()}
                    className="icon-button danger-icon-button opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    title="Delete diagram"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
