import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  Cloud,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import {
  RegisterTargetModal,
  type TargetModalMode,
} from '@/components/targets/register-target-modal'
import { useTargetStore } from '@/stores/target-store'
import { useToastStore } from '@/stores/toast-store'
import type { DeploymentTarget } from '@/types'

const EASE = [0.23, 1, 0.32, 1] as const

export function TargetsPage() {
  const targets = useTargetStore((state) => state.targets)
  const status = useTargetStore((state) => state.status)
  const error = useTargetStore((state) => state.error)
  const deletingIds = useTargetStore((state) => state.deletingIds)
  const loadTargets = useTargetStore((state) => state.loadTargets)
  const removeTarget = useTargetStore((state) => state.removeTarget)
  const addToast = useToastStore((state) => state.addToast)
  const [modal, setModal] = useState<{
    mode: TargetModalMode
    target?: DeploymentTarget
  } | null>(null)

  useEffect(() => {
    void loadTargets()
  }, [loadTargets])

  async function handleDelete(targetId: string, targetName: string) {
    if (!window.confirm(`Delete deployment target "${targetName}"?`)) return

    try {
      await removeTarget(targetId)
      addToast('Deployment target deleted', 'success')
    } catch (requestError) {
      addToast(errorMessage(requestError, 'Unable to delete the target'), 'error')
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
          <h1>Targets</h1>
          <p>
            AWS accounts available for infrastructure deployment.
          </p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: EASE }}
          onClick={() => setModal({ mode: 'register' })}
          className="primary-button"
        >
          <Plus size={16} />
          Register Target
        </motion.button>
      </div>

      {status === 'loading' && targets.length === 0 ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-text-muted">
          <Loader2 size={16} className="animate-spin" />
          Loading targets...
        </div>
      ) : status === 'error' && targets.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-danger mb-4">{error}</p>
          <button
            onClick={() => void loadTargets()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-text-secondary hover:text-text-primary hover:border-border-hover transition-colors"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      ) : targets.length === 0 ? (
        <div className="border border-border border-dashed rounded-lg py-16 flex flex-col items-center text-center">
          <Cloud size={32} className="text-text-muted mb-3" />
          <h2 className="text-base font-medium text-text-primary mb-1">No deployment targets</h2>
          <p className="text-sm text-text-secondary mb-5">
            Register an AWS account to make it available for deployments.
          </p>
          <button
            onClick={() => setModal({ mode: 'register' })}
            className="primary-button"
          >
            Register Target
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {targets.map((target, index) => {
            const isDeleting = deletingIds.includes(target.id)

            return (
              <motion.article
                key={target.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: EASE }}
                className="bg-surface-secondary border border-border rounded-lg p-5 hover:border-border-hover transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-accent-muted">
                      <Cloud size={17} className="text-accent" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-text-primary truncate">
                        {target.name}
                      </h2>
                      <p className="text-xs text-text-muted uppercase">{target.provider}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setModal({ mode: 'rename', target })}
                      title="Rename target"
                      className="icon-button"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setModal({ mode: 'rotate', target })}
                      title="Rotate credentials"
                      className="icon-button"
                    >
                      <RotateCw size={14} />
                    </button>
                    <button
                      onClick={() => void handleDelete(target.id, target.name)}
                      disabled={isDeleting}
                      title="Delete target"
                      className="icon-button danger-icon-button"
                    >
                      {isDeleting ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin size={13} className="text-text-muted" />
                    <span className="text-text-secondary">{target.region}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <ShieldCheck size={13} className="text-success" />
                    <span className="text-text-secondary">Credentials encrypted by the API</span>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      <RegisterTargetModal
        key={`${modal?.mode ?? 'closed'}-${modal?.target?.id ?? 'new'}`}
        open={modal !== null}
        mode={modal?.mode ?? 'register'}
        target={modal?.target}
        onClose={() => setModal(null)}
      />
    </div>
  )
}
