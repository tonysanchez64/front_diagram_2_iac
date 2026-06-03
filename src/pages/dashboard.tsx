import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { FolderKanban, FileCode2, Cloud, Rocket, ArrowRight, Plus } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'

const STAGGER_DELAY = 0.06
const EASE = [0.23, 1, 0.32, 1] as const

export function DashboardPage() {
  const projects = useProjectStore((s) => s.projects)
  const navigate = useNavigate()

  const totalDiagrams = projects.reduce((acc, p) => acc + p.diagrams.length, 0)
  const deployedCount = projects.filter((p) => p.status === 'deployed').length
  const recentProjects = projects.slice(0, 3)

  const stats = [
    { label: 'Projects', value: projects.length, icon: FolderKanban, color: 'text-accent' },
    { label: 'Diagrams', value: totalDiagrams, icon: FileCode2, color: 'text-accent' },
    { label: 'Providers', value: projects.length > 0 ? 1 : 0, icon: Cloud, color: 'text-accent' },
    { label: 'Deployed', value: deployedCount, icon: Rocket, color: 'text-success' },
  ]

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="mb-8"
      >
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Overview of your infrastructure projects.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * STAGGER_DELAY, ease: EASE }}
            className="bg-surface-secondary border border-border rounded-xl p-5 transition-[border-color] duration-200 hover:border-border-hover"
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-accent-muted">
                <stat.icon size={16} className={stat.color} />
              </div>
              <span className="text-xs font-medium text-text-muted uppercase tracking-wide">
                {stat.label}
              </span>
            </div>
            <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
          className="lg:col-span-2 bg-surface-secondary border border-border rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-text-primary">Recent Projects</h2>
            <button
              onClick={() => navigate('/projects')}
              className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-accent transition-colors duration-200"
            >
              View all
              <ArrowRight size={12} />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-text-muted mb-4">No projects yet.</p>
              <button
                onClick={() => navigate('/projects')}
                className="px-4 py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors duration-200"
              >
                Create your first project
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="flex items-center justify-between p-3.5 rounded-lg cursor-pointer hover:bg-surface-tertiary transition-colors duration-200"
                  style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent-muted">
                      <FolderKanban size={14} className="text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">{project.name}</p>
                      <p className="text-xs text-text-muted">
                        {project.diagrams.length} diagram{project.diagrams.length !== 1 && 's'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-text-muted capitalize">{project.status}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.36, ease: EASE }}
          className="bg-surface-secondary border border-border rounded-xl p-6"
        >
          <h2 className="text-base font-semibold text-text-primary mb-5">Quick Actions</h2>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/projects')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left bg-accent-muted hover:bg-accent/20 transition-colors duration-200"
              style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            >
              <Plus size={16} className="text-accent" />
              <span className="text-sm font-medium text-accent">New Project</span>
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left hover:bg-surface-tertiary transition-colors duration-200"
              style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            >
              <Cloud size={16} className="text-text-muted" />
              <span className="text-sm font-medium text-text-secondary">Configure defaults</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
