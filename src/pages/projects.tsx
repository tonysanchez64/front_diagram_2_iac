import { useState } from 'react'
import { motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { ProjectCard } from '@/components/dashboard/project-card'
import { CreateProjectModal } from '@/components/dashboard/create-project-modal'
import { errorMessage } from '@/api/http-client'
import { useToastStore } from '@/stores/toast-store'
import type { Project } from '@/types'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProjectsPage() {
  const projects = useProjectStore((s) => s.projects)
  const status = useProjectStore((s) => s.status)
  const error = useProjectStore((s) => s.error)
  const loadProjects = useProjectStore((s) => s.loadProjects)
  const removeProject = useProjectStore((s) => s.removeProject)
  const addToast = useToastStore((state) => state.addToast)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.name}" and all its diagrams?`)) return
    try {
      await removeProject(project.id)
      addToast('Project deleted', 'success')
    } catch (error) {
      addToast(errorMessage(error, 'Unable to delete the project'), 'error')
    }
  }

  return (
    <div className="page-shell max-w-6xl">
      <div className="page-heading flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <h1>Projects</h1>
          <p>
            Manage your infrastructure diagrams and deployments.
          </p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: EASE }}
          onClick={() => {
            setEditingProject(undefined)
            setShowCreateModal(true)
          }}
          className="primary-button"
        >
          <Plus size={16} />
          New Project
        </motion.button>
      </div>

      {status === 'loading' && projects.length === 0 ? (
        <div className="py-20 text-center text-sm text-text-muted">Loading projects...</div>
      ) : status === 'error' && projects.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-danger mb-4">{error}</p>
          <button
            onClick={() => void loadProjects()}
            className="px-4 py-2 border border-border rounded-lg text-sm text-text-secondary hover:text-text-primary hover:border-border-hover transition-colors"
          >
            Retry
          </button>
        </div>
      ) : projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-surface-tertiary flex items-center justify-center mb-4">
            <Plus size={24} className="text-text-muted" />
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-1">No projects yet</h3>
          <p className="text-sm text-text-secondary mb-6">
            Create your first project to start drawing infrastructure diagrams.
          </p>
          <button
              onClick={() => {
                setEditingProject(undefined)
                setShowCreateModal(true)
              }}
              className="primary-button"
          >
            Create Project
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              onEdit={(selectedProject) => {
                setEditingProject(selectedProject)
                setShowCreateModal(true)
              }}
              onDelete={(selectedProject) => void handleDelete(selectedProject)}
            />
          ))}
        </div>
      )}

      <CreateProjectModal
        key={editingProject?.id ?? 'create-project'}
        open={showCreateModal}
        project={editingProject}
        onClose={() => {
          setShowCreateModal(false)
          setEditingProject(undefined)
        }}
      />
    </div>
  )
}
