import { useState } from 'react'
import {
  Ban,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  Server,
  TerminalSquare,
  X,
} from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import { useDeploymentStore } from '@/stores/deployment-store'
import { useDiagramStore } from '@/stores/diagram-store'
import { useToastStore } from '@/stores/toast-store'
import { DeploymentTargetPicker } from './deployment-target-picker'
import type {
  Deployment,
  DeploymentStatus,
  DeploymentTarget,
  DiagramStatus,
} from '@/types'

interface DeploymentPanelProps {
  projectId: string
  diagramId: string
  diagramStatus: DiagramStatus
  targetId: string | null
  targets: DeploymentTarget[]
  isDeploying: boolean
  onTargetChange: (targetId: string) => Promise<void>
  onDeploy: () => Promise<void>
  onClose: () => void
}

type DeploymentTab = 'deploy' | 'history'

const ACTIVE_STATUSES: DeploymentStatus[] = ['PENDING', 'RUNNING', 'DESTROYING']

export function DeploymentPanel({
  projectId,
  diagramId,
  diagramStatus,
  targetId,
  targets,
  isDeploying,
  onTargetChange,
  onDeploy,
  onClose,
}: DeploymentPanelProps) {
  const deployments = useDeploymentStore((state) => state.deployments)
  const status = useDeploymentStore((state) => state.status)
  const error = useDeploymentStore((state) => state.error)
  const sync = useDeploymentStore((state) => state.sync)
  const cancel = useDeploymentStore((state) => state.cancel)
  const destroy = useDeploymentStore((state) => state.destroy)
  const loadLogs = useDeploymentStore((state) => state.loadLogs)
  const logsByDeployment = useDeploymentStore((state) => state.logsByDeployment)
  const addToast = useToastStore((state) => state.addToast)
  const dirty = useDiagramStore((state) => state.dirty)
  const [activeTab, setActiveTab] = useState<DeploymentTab>('deploy')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const canDeploy =
    diagramStatus === 'VALIDATED' &&
    !dirty &&
    Boolean(targetId) &&
    !isDeploying
  const targetLocked = ['VALIDATING', 'DEPLOYING', 'DEPLOYED'].includes(diagramStatus)
  const activeInfrastructure = activeInfrastructureDeployments(deployments)
  const activeDeploymentIds = new Set(
    activeInfrastructure.map((deployment) => deployment.id),
  )

  async function runAction(key: string, action: () => Promise<unknown>) {
    setPendingAction(key)
    try {
      await action()
    } catch (actionError) {
      addToast(errorMessage(actionError, 'Deployment action failed'), 'error')
    } finally {
      setPendingAction(null)
    }
  }

  async function openLogs(deployment: Deployment) {
    setActiveTab('history')
    setExpandedId(deployment.id)
    if (!logsByDeployment[deployment.id]) {
      await runAction(`logs:${deployment.id}`, () =>
        loadLogs(projectId, diagramId, deployment.id),
      )
    }
  }

  async function toggleLogs(deployment: Deployment) {
    if (expandedId === deployment.id) {
      setExpandedId(null)
      return
    }
    await openLogs(deployment)
  }

  return (
    <aside className="deployment-panel">
      <div className="flex items-start justify-between gap-4 border-b border-border p-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Deployments</h2>
          <p className="mt-1 text-[11px] leading-4 text-text-muted">
            Deploy the validated diagram and inspect provider activity.
          </p>
        </div>
        <button onClick={onClose} className="icon-button" title="Close deployments">
          <X size={16} />
        </button>
      </div>

      <div className="deployment-tabs" role="tablist" aria-label="Deployment panel">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'deploy'}
          className={
            activeTab === 'deploy'
              ? 'deployment-tab deployment-tab-active'
              : 'deployment-tab'
          }
          onClick={() => setActiveTab('deploy')}
        >
          <CloudUpload size={14} />
          Deploy
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          className={
            activeTab === 'history'
              ? 'deployment-tab deployment-tab-active'
              : 'deployment-tab'
          }
          onClick={() => setActiveTab('history')}
        >
          <History size={14} />
          History
          <span className="deployment-tab-count">{deployments.length}</span>
        </button>
      </div>

      {activeTab === 'deploy' ? (
        <div className="deployment-tab-content">
          <section className="deployment-overview-card">
            <div>
              <h3 className="text-xs font-semibold text-text-primary">
                Deploy current diagram
              </h3>
              <p className="mt-1 text-[11px] leading-4 text-text-muted">
                Choose the infrastructure connection for this deployment.
              </p>
            </div>

            <DeploymentTargetPicker
              targetId={targetId}
              targets={targets}
              locked={targetLocked}
              deployed={diagramStatus === 'DEPLOYED'}
              onChange={onTargetChange}
            />

            <button
              type="button"
              onClick={() => void onDeploy()}
              disabled={!canDeploy}
              className="primary-button w-full"
              title={deploymentActionHint(diagramStatus, dirty, targetId)}
            >
              {isDeploying ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CloudUpload size={14} />
              )}
              {isDeploying ? 'Deploying' : 'Deploy'}
            </button>
            <p className="text-[10px] leading-4 text-text-muted">
              {deploymentActionHint(diagramStatus, dirty, targetId)}
            </p>

            {activeInfrastructure.length > 0 && (
              <div className="current-infrastructure">
                <div className="current-infrastructure-title">
                  <Server size={14} />
                  <span>Current infrastructure</span>
                  {activeInfrastructure.length > 1 && (
                    <span className="deployment-tab-count">
                      {activeInfrastructure.length}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {activeInfrastructure.map((deployment) => {
                    const target = targets.find(
                      (candidate) => candidate.id === deployment.targetId,
                    )
                    const destroying = deployment.status === 'DESTROYING'
                    const updating = deployment.status === 'RUNNING'

                    return (
                      <article key={deployment.id} className="active-infrastructure-row">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <StatusDot status={deployment.status} />
                            <span className="text-xs font-semibold text-text-primary">
                              {destroying
                                ? 'Destroying infrastructure'
                                : updating
                                  ? 'Updating infrastructure'
                                  : 'Infrastructure active'}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[10px] text-text-secondary">
                            {target
                              ? `${target.name} · ${target.region}`
                              : `Target ${deployment.targetId}`}
                          </p>
                          <p className="mt-1 text-[10px] text-text-muted">
                            Latest execution {formatDeploymentDate(deployment.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => void openLogs(deployment)}
                            className="secondary-button compact-button"
                          >
                            <History size={13} />
                            Logs
                          </button>
                          <button
                            type="button"
                            disabled={
                              deployment.status !== 'SUCCESS' ||
                              pendingAction === `destroy:${deployment.id}`
                            }
                            onClick={() =>
                              void runAction(`destroy:${deployment.id}`, () =>
                                destroy(projectId, diagramId, deployment.id),
                              )
                            }
                            className="secondary-button compact-button text-danger"
                          >
                            {destroying ||
                            pendingAction === `destroy:${deployment.id}` ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <RotateCcw size={13} />
                            )}
                            {destroying ? 'Destroying' : updating ? 'Updating' : 'Destroy'}
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="deployment-tab-content">
          {status === 'loading' && deployments.length === 0 ? (
            <div className="grid h-40 place-items-center text-sm text-text-muted">
              <Loader2 size={18} className="animate-spin" />
            </div>
          ) : error && deployments.length === 0 ? (
            <p className="p-4 text-sm text-danger">{error}</p>
          ) : deployments.length === 0 ? (
            <div className="py-16 text-center">
              <TerminalSquare size={26} className="mx-auto mb-3 text-text-muted" />
              <p className="text-sm font-medium text-text-primary">
                No deployments yet
              </p>
              <p className="mx-auto mt-1 max-w-[28ch] text-xs leading-5 text-text-muted">
                Validate the diagram, select a target, and create the first deployment.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {deployments.map((deployment) => {
                const active = ACTIVE_STATUSES.includes(deployment.status)
                const logs = logsByDeployment[deployment.id]
                const logsOpen = expandedId === deployment.id
                const target = targets.find(
                  (candidate) => candidate.id === deployment.targetId,
                )
                const isActiveInfrastructure = activeDeploymentIds.has(deployment.id)

                return (
                  <article key={deployment.id} className="deployment-row">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusDot status={deployment.status} />
                          <span className="text-xs font-semibold text-text-primary">
                            {deploymentStatusLabel(deployment.status)}
                          </span>
                          {isActiveInfrastructure && (
                            <span className="deployment-current-badge">Current</span>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] text-text-muted">
                          {formatDeploymentDate(deployment.createdAt)}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-text-secondary">
                          {target
                            ? `${target.name} · ${target.region}`
                            : `Target ${deployment.targetId}`}
                        </p>
                      </div>
                      {active && (
                        <button
                          onClick={() =>
                            void runAction(`sync:${deployment.id}`, () =>
                              sync(projectId, diagramId, deployment.id),
                            )
                          }
                          className="icon-button"
                          title="Refresh status"
                        >
                          {pendingAction === `sync:${deployment.id}` ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <RefreshCw size={14} />
                          )}
                        </button>
                      )}
                    </div>

                    {deployment.statusReason && (
                      <p className="mt-3 text-xs leading-5 text-text-secondary">
                        {deployment.statusReason}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => void toggleLogs(deployment)}
                        className="secondary-button compact-button"
                      >
                        {logsOpen ? (
                          <ChevronDown size={13} />
                        ) : (
                          <ChevronRight size={13} />
                        )}
                        Logs
                      </button>
                      {deployment.links.cancel && active && (
                        <button
                          onClick={() =>
                            void runAction(`cancel:${deployment.id}`, () =>
                              cancel(projectId, diagramId, deployment.id),
                            )
                          }
                          className="secondary-button compact-button text-warning"
                        >
                          <Ban size={13} />
                          Cancel
                        </button>
                      )}
                    </div>

                    {logsOpen && (
                      <div className="deployment-logs">
                        {pendingAction === `logs:${deployment.id}` ? (
                          <Loader2 size={14} className="animate-spin text-text-muted" />
                        ) : logs?.length ? (
                          logs.map((entry, index) => (
                            <div key={`${entry.timestamp ?? 'log'}-${index}`}>
                              <span className="text-text-muted">
                                {entry.timestamp
                                  ? new Date(entry.timestamp).toLocaleTimeString()
                                  : '--:--:--'}
                              </span>{' '}
                              {entry.message}
                            </div>
                          ))
                        ) : (
                          <p className="text-text-muted">
                            No log entries are available for this execution.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  )
}

function deploymentActionHint(
  status: DiagramStatus,
  dirty: boolean,
  targetId: string | null,
): string {
  if (!targetId) return 'Choose a target before deploying.'
  if (dirty) return 'Save the diagram before deploying.'
  if (status === 'DEPLOYED') {
    return 'Destroy the active infrastructure before deploying this diagram again.'
  }
  if (status === 'DEPLOYING') return 'A deployment is already in progress.'
  if (status !== 'VALIDATED') return 'Validate the diagram before deploying.'
  return 'Create or update the infrastructure in the selected target.'
}

function activeInfrastructureDeployments(deployments: Deployment[]): Deployment[] {
  const activeByProviderResource = new Map<string, Deployment>()
  const ordered = [...deployments].sort((left, right) => {
    const timeDifference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
    return timeDifference || Number(left.id) - Number(right.id)
  })

  for (const deployment of ordered) {
    if (!deployment.providerId) continue
    const key = `${deployment.targetId}:${deployment.providerId}`
    if (deployment.status === 'DESTROYED') {
      activeByProviderResource.delete(key)
      continue
    }
    if (
      deployment.status === 'RUNNING' ||
      deployment.status === 'SUCCESS' ||
      deployment.status === 'DESTROYING'
    ) {
      activeByProviderResource.set(key, deployment)
    }
  }

  return [...activeByProviderResource.values()]
}

function StatusDot({ status }: { status: DeploymentStatus }) {
  const className =
    status === 'SUCCESS'
      ? 'bg-success'
      : status === 'FAILED' || status === 'CANCELLED'
        ? 'bg-danger'
        : status === 'DESTROYED'
          ? 'bg-text-muted'
          : 'bg-warning'

  return <span className={`h-2 w-2 rounded-full ${className}`} />
}

function deploymentStatusLabel(status: DeploymentStatus): string {
  const labels: Record<DeploymentStatus, string> = {
    PENDING: 'Queued',
    RUNNING: 'Deploying',
    SUCCESS: 'Deployed',
    DESTROYING: 'Destroying',
    DESTROYED: 'Destroyed',
    FAILED: 'Deployment failed',
    CANCELLED: 'Cancelled',
    UNKNOWN: 'Unknown status',
  }
  return labels[status]
}

function formatDeploymentDate(createdAt: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(createdAt))
}
