import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Calendar, Cloud, ArrowRight } from 'lucide-react'
import type { Project } from '@/types'

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-warning-muted text-warning',
  active: 'bg-accent-muted text-accent',
  deployed: 'bg-success-muted text-success',
  error: 'bg-danger-muted text-danger',
}

interface ProjectCardProps {
  project: Project
  index: number
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.06,
        ease: [0.23, 1, 0.32, 1],
      }}
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group bg-surface-secondary border border-border rounded-xl p-5 cursor-pointer transition-[border-color,box-shadow] duration-200 hover:border-border-hover hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
      style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <Cloud size={16} className="text-accent" />
          <span className="text-xs uppercase tracking-wider text-text-muted font-medium">
            {project.provider}
          </span>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[project.status]}`}>
          {project.status}
        </span>
      </div>

      <h3 className="text-base font-semibold text-text-primary mb-1.5 group-hover:text-accent-hover transition-colors duration-200">
        {project.name}
      </h3>
      <p className="text-sm text-text-secondary line-clamp-2 mb-4">
        {project.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Calendar size={12} />
          {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Pending'}
        </div>
        <ArrowRight
          size={16}
          className="text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all duration-200"
        />
      </div>
    </motion.div>
  )
}
