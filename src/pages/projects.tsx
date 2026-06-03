import { useState } from 'react'
import { motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { ProjectCard } from '@/components/dashboard/project-card'
import { CreateProjectModal } from '@/components/dashboard/create-project-modal'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProjectsPage() {
  const projects = useProjectStore((s) => s.projects)
  const [showCreateModal, setShowCreateModal] = useState(false)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <h1 className="text-2xl font-bold text-text-primary">Projects</h1>
          <p className="text-sm text-text-secondary mt-1">
            Manage your infrastructure diagrams and deployments.
          </p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: EASE }}
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-[background-color,box-shadow] duration-200 shadow-lg shadow-accent/20 hover:shadow-xl hover:shadow-accent/30"
          style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          <Plus size={16} />
          New Project
        </motion.button>
      </div>

      {projects.length === 0 ? (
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
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors duration-200"
          >
            Create Project
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      )}

      <CreateProjectModal open={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </div>
  )
}
