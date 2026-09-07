import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { FolderKanban, ArrowRight, Pencil, Trash2 } from 'lucide-react'
import type { Project } from '@/types'

interface ProjectCardProps {
  project: Project
  index: number
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}

export function ProjectCard({ project, index, onEdit, onDelete }: ProjectCardProps) {
  const navigate = useNavigate()

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.06,
        ease: [0.23, 1, 0.32, 1],
      }}
      className="group bg-surface-secondary border border-border rounded-xl p-5 transition-[border-color,box-shadow] duration-200 hover:border-border-hover hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
      style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <FolderKanban size={16} className="text-accent" />
          <span className="text-xs uppercase tracking-wider text-text-muted font-medium">
            Project
          </span>
        </div>
        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            onClick={() => {
              onEdit(project)
            }}
            className="icon-button"
            title="Edit project"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => {
              onDelete(project)
            }}
            className="icon-button danger-icon-button"
            title="Delete project"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate(`/projects/${project.id}`)}
        className="block w-full text-left"
      >
        <h3 className="text-base font-semibold text-text-primary mb-1.5 group-hover:text-accent-hover transition-colors duration-200">
          {project.name}
        </h3>
        <p className="text-sm text-text-secondary line-clamp-2 mb-4">
          {project.description}
        </p>

        <span className="flex items-center justify-between">
          <span className="text-xs text-text-muted">Open project</span>
          <ArrowRight
            size={16}
            className="text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all duration-200"
          />
        </span>
      </button>
    </motion.article>
  )
}
