import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Cloud,
  FolderKanban,
  Plus,
  Server,
} from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { useTargetStore } from '@/stores/target-store'

const EASE = [0.23, 1, 0.32, 1] as const

export function DashboardPage() {
  const projects = useProjectStore((state) => state.projects)
  const projectStatus = useProjectStore((state) => state.status)
  const targets = useTargetStore((state) => state.targets)
  const loadTargets = useTargetStore((state) => state.loadTargets)
  const navigate = useNavigate()

  useEffect(() => {
    void loadTargets()
  }, [loadTargets])

  const recentProjects = projects.slice(0, 4)
  const apiReady = projectStatus === 'success'
  const apiStatus =
    projectStatus === 'error'
      ? 'Unavailable'
      : apiReady
        ? 'Connected'
        : 'Checking connection'

  return (
    <div className="page-shell max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="page-heading flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 max-w-full">
          <h1>Infrastructure workspace</h1>
          <p className="max-w-full break-words">
            Build diagrams against the exact resource contract your API can deploy.
          </p>
        </div>
        <button onClick={() => navigate('/projects')} className="primary-button">
          <Plus size={15} />
          New project
        </button>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: EASE }}
        className="readiness-strip"
      >
        <ReadinessStep
          icon={Server}
          label="API connection"
          value={apiStatus}
          ready={apiReady}
        />
        <ReadinessStep
          icon={Cloud}
          label="AWS target"
          value={targets.length > 0 ? `${targets.length} registered` : 'Required before deploy'}
          ready={targets.length > 0}
        />
        <ReadinessStep
          icon={FolderKanban}
          label="Projects"
          value={projects.length > 0 ? `${projects.length} available` : 'Create the first project'}
          ready={projects.length > 0}
        />
      </motion.section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: EASE }}
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-text-primary">Recent projects</h2>
              <p className="mt-1 text-xs text-text-muted">Continue from the last infrastructure boundary.</p>
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="text-button hidden shrink-0 sm:inline-flex"
            >
              View all
              <ArrowRight size={13} />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <button onClick={() => navigate('/projects')} className="empty-action">
              <span className="resource-icon">
                <Plus size={18} />
              </span>
              <span>
                <strong>Create the first project</strong>
                <small>Projects contain the diagrams that will be validated and deployed.</small>
              </span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {recentProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="project-list-row"
                >
                  <div className="resource-icon">
                    <FolderKanban size={16} />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-medium text-text-primary">{project.name}</p>
                    <p className="mt-0.5 truncate text-xs text-text-muted">{project.description}</p>
                  </div>
                  <span className="hidden text-xs text-text-muted sm:inline">Open</span>
                  <ArrowRight size={15} className="hidden text-text-muted sm:block" />
                </button>
              ))}
            </div>
          )}
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASE }}
          className="workflow-note"
        >
          <h2>Deployment path</h2>
          <ol>
            <li><span>1</span> Draw supported AWS resources</li>
            <li><span>2</span> Save and validate dependencies</li>
            <li><span>3</span> Choose an encrypted AWS target</li>
            <li><span>4</span> Deploy and inspect provider activity</li>
          </ol>
        </motion.aside>
      </div>
    </div>
  )
}

function ReadinessStep({
  icon: Icon,
  label,
  value,
  ready,
}: {
  icon: typeof Server
  label: string
  value: string
  ready: boolean
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className={`resource-icon ${ready ? 'text-success' : 'text-warning'}`}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">{label}</p>
        <p className="truncate text-sm font-medium text-text-primary">{value}</p>
      </div>
    </div>
  )
}
