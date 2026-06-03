import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Plus, FileCode2, Settings2, Calendar } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'

const EASE = [0.23, 1, 0.32, 1] as const

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const project = useProjectStore((s) => s.getProject(projectId ?? ''))

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-text-secondary">Project not found.</p>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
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
        className="flex items-start justify-between mb-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{project.name}</h1>
          <p className="text-sm text-text-secondary mt-1">{project.description}</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-text-secondary hover:text-text-primary hover:border-border-hover transition-[color,border-color] duration-200">
          <Settings2 size={15} />
          Settings
        </button>
      </motion.div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Provider', value: project.provider.toUpperCase() },
          { label: 'Region', value: project.credentials.region },
          { label: 'Status', value: project.status },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.06, ease: EASE }}
            className="p-4 bg-surface-secondary border border-border rounded-xl transition-[border-color] duration-200 hover:border-border-hover"
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
          >
            <p className="text-xs text-text-muted mb-1">{item.label}</p>
            <p className="text-sm font-medium text-text-primary capitalize">{item.value}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Diagrams</h2>
          <button
            onClick={() => navigate(`/projects/${project.id}/diagram/new`)}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-[background-color,box-shadow] duration-200 shadow-lg shadow-accent/20 hover:shadow-xl hover:shadow-accent/30"
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
          >
            <Plus size={15} />
            New Diagram
          </button>
        </div>

        {project.diagrams.length === 0 ? (
          <div className="border border-border border-dashed rounded-xl p-12 flex flex-col items-center text-center">
            <FileCode2 size={32} className="text-text-muted mb-3" />
            <p className="text-sm text-text-secondary mb-4">
              No diagrams yet. Create one to start designing your infrastructure.
            </p>
            <button
              onClick={() => navigate(`/projects/${project.id}/diagram/new`)}
              className="px-4 py-2 bg-accent text-white text-sm rounded-lg hover:bg-accent-hover transition-colors duration-200"
            >
              Create Diagram
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {project.diagrams.map((diagram, i) => (
              <motion.div
                key={diagram.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.35 + i * 0.05, ease: EASE }}
                onClick={() => navigate(`/projects/${project.id}/diagram/${diagram.id}`)}
                className="flex items-center justify-between p-4 bg-surface-secondary border border-border rounded-xl cursor-pointer transition-[border-color,box-shadow] duration-200 hover:border-border-hover hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
                style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
              >
                <div className="flex items-center gap-3">
                  <FileCode2 size={18} className="text-accent" />
                  <span className="text-sm font-medium text-text-primary">{diagram.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <Calendar size={12} />
                  {diagram.updatedAt ? new Date(diagram.updatedAt).toLocaleDateString() : '—'}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
