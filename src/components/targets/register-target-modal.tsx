import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Eye, EyeOff, Loader2, X } from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import { useTargetStore } from '@/stores/target-store'
import type { DeploymentTarget } from '@/types'

export type TargetModalMode = 'register' | 'rename' | 'rotate'

interface RegisterTargetModalProps {
  open: boolean
  mode: TargetModalMode
  target?: DeploymentTarget
  onClose: () => void
}

const INITIAL_REGION = 'eu-south-2'

export function RegisterTargetModal({
  open,
  mode,
  target,
  onClose,
}: RegisterTargetModalProps) {
  const [name, setName] = useState(target?.name ?? '')
  const [accessKey, setAccessKey] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [region, setRegion] = useState(
    target?.region && target.region !== 'Unknown' ? target.region : INITIAL_REGION,
  )
  const [showSecret, setShowSecret] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const registerTarget = useTargetStore((state) => state.registerTarget)
  const renameTarget = useTargetStore((state) => state.renameTarget)
  const rotateCredentials = useTargetStore((state) => state.rotateCredentials)
  const titleId = useId()

  if (!open) return null

  const needsName = mode === 'register' || mode === 'rename'
  const needsCredentials = mode === 'register' || mode === 'rotate'
  const canSubmit =
    (!needsName || name.trim().length >= 3) &&
    (!needsCredentials ||
      (accessKey.trim().length > 0 && secretKey.length > 0 && region.length > 0))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!canSubmit || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      if (mode === 'register') {
        await registerTarget({
          name: name.trim(),
          accessKey: accessKey.trim(),
          secretKey,
          region,
        })
      } else if (mode === 'rename' && target) {
        await renameTarget(target.id, name.trim())
      } else if (mode === 'rotate' && target) {
        await rotateCredentials(target.id, {
          accessKey: accessKey.trim(),
          secretKey,
          region,
        })
      }
      resetAndClose()
    } catch (error) {
      setSubmitError(errorMessage(error, 'Unable to save the deployment target'))
      setIsSubmitting(false)
    }
  }

  function resetAndClose() {
    setName('')
    setAccessKey('')
    setSecretKey('')
    setRegion(INITIAL_REGION)
    setShowSecret(false)
    setSubmitError(null)
    setIsSubmitting(false)
    onClose()
  }

  const title =
    mode === 'register'
      ? 'Register AWS target'
      : mode === 'rename'
        ? 'Rename target'
        : 'Rotate AWS credentials'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={isSubmitting ? undefined : resetAndClose}
      />
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="relative bg-surface-secondary border border-border rounded-xl w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-border">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-text-primary">{title}</h2>
            <p className="text-xs leading-5 text-text-muted mt-1">
              {mode === 'rename'
                ? 'Change the label used throughout Diagram2IaC.'
                : 'Credentials are sent directly to the API and never retained by the browser.'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSubmitting}
            title="Close"
            className="icon-button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {needsName && (
            <label className="block">
              <span className="field-label">Target name</span>
              <input
                autoFocus
                required
                type="text"
                minLength={3}
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Production AWS"
                className="field-input"
              />
            </label>
          )}

          {needsCredentials && (
            <>
              <label className="block">
                <span className="field-label">Access key ID</span>
                <input
                  autoFocus={mode === 'rotate'}
                  required
                  type="text"
                  autoComplete="off"
                  value={accessKey}
                  onChange={(event) => setAccessKey(event.target.value)}
                  placeholder="AKIA…"
                  className="field-input font-mono"
                />
              </label>

              <label className="block">
                <span className="field-label">Secret access key</span>
                <div className="relative">
                  <input
                    required
                    type={showSecret ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={secretKey}
                    onChange={(event) => setSecretKey(event.target.value)}
                    placeholder="Enter secret key"
                    className="field-input pr-11 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((visible) => !visible)}
                    title={showSecret ? 'Hide secret key' : 'Show secret key'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 icon-button"
                  >
                    {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="field-label">AWS region</span>
                <select
                  required
                  value={region}
                  onChange={(event) => setRegion(event.target.value)}
                  className="field-input"
                >
                  <option value="us-east-1">US East (N. Virginia)</option>
                  <option value="us-east-2">US East (Ohio)</option>
                  <option value="us-west-1">US West (N. California)</option>
                  <option value="us-west-2">US West (Oregon)</option>
                  <option value="eu-west-1">Europe (Ireland)</option>
                  <option value="eu-west-2">Europe (London)</option>
                  <option value="eu-central-1">Europe (Frankfurt)</option>
                  <option value="eu-south-2">Europe (Spain)</option>
                  <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                  <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
                </select>
              </label>
            </>
          )}

          {submitError && (
            <p role="alert" className="text-sm text-danger">
              {submitError}
            </p>
          )}
        </div>

        <div className="flex justify-end p-6 border-t border-border">
          <button type="submit" disabled={!canSubmit || isSubmitting} className="primary-button">
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {mode === 'register'
              ? 'Register target'
              : mode === 'rename'
                ? 'Save name'
                : 'Rotate credentials'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
