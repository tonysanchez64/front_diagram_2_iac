import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Loader2, X } from 'lucide-react'
import { errorMessage } from '@/api/http-client'
import { useProjectStore } from '@/stores/project-store'
import type { Project } from '@/types'

interface CreateProjectModalProps {
  open: boolean
  project?: Project
  onClose: () => void
}

export function CreateProjectModal({ open, project, onClose }: CreateProjectModalProps) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const createProject = useProjectStore((state) => state.createProject)
  const updateProject = useProjectStore((state) => state.updateProject)
  const titleId = useId()
  const nameId = useId()
  const descriptionId = useId()

  if (!open) return null

  const canSubmit = name.trim().length >= 3 && description.trim().length >= 3

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!canSubmit || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const input = {
        name: name.trim(),
        description: description.trim(),
      }
      if (project) {
        await updateProject(project.id, input)
      } else {
        await createProject(input)
      }
      resetAndClose()
    } catch (error) {
      setSubmitError(
        errorMessage(error, project ? 'Unable to update the project' : 'Unable to create the project'),
      )
      setIsSubmitting(false)
    }
  }

  function resetAndClose() {
    setName('')
    setDescription('')
    setSubmitError(null)
    setIsSubmitting(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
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
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="relative bg-surface-secondary border border-border rounded-lg w-full max-w-lg shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-text-primary">
              {project ? 'Edit project' : 'Create project'}
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              A project groups diagrams that belong to the same infrastructure goal.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSubmitting}
            className="p-1 text-text-muted hover:text-text-primary disabled:opacity-40 transition-colors"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label htmlFor={nameId} className="block text-sm font-medium text-text-secondary mb-1.5">
              Project Name *
            </label>
            <input
              id={nameId}
              autoFocus
              required
              type="text"
              minLength={3}
              maxLength={50}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Production VPC Setup"
              className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>
          <div>
            <label htmlFor={descriptionId} className="block text-sm font-medium text-text-secondary mb-1.5">
              Description *
            </label>
            <textarea
              id={descriptionId}
              required
              minLength={3}
              maxLength={400}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief description of the infrastructure..."
              rows={4}
              className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors resize-none"
            />
          </div>
          {submitError && (
            <p role="alert" className="text-sm text-danger">
              {submitError}
            </p>
          )}
        </div>

        <div className="flex justify-end p-6 border-t border-border">
          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="primary-button"
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {project ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
