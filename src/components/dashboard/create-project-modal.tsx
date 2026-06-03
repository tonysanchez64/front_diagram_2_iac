import { useState } from 'react'
import { motion } from 'motion/react'
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import type { CloudProvider, AwsCredentials, Project } from '@/types'
import { useProjectStore } from '@/stores/project-store'

interface CreateProjectModalProps {
  open: boolean
  onClose: () => void
}

type WizardStep = 1 | 2 | 3

export function CreateProjectModal({ open, onClose }: CreateProjectModalProps) {
  const [step, setStep] = useState<WizardStep>(1)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [provider, setProvider] = useState<CloudProvider>('aws')
  const [credentials, setCredentials] = useState<AwsCredentials>({
    method: 'iam_role',
    roleArn: '',
    region: 'us-east-1',
  })

  const addProject = useProjectStore((s) => s.addProject)

  if (!open) return null

  const canProceedStep1 = name.trim().length > 0
  const canProceedStep2 = provider === 'aws'
  const canSubmit =
    credentials.method === 'iam_role'
      ? credentials.roleArn!.trim().length > 0
      : credentials.accessKeyId!.trim().length > 0 &&
        credentials.secretAccessKey!.trim().length > 0

  function handleSubmit() {
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      provider,
      credentials,
      status: 'draft',
      diagrams: [],
    }
    addProject(project)
    resetAndClose()
  }

  function resetAndClose() {
    setStep(1)
    setName('')
    setDescription('')
    setProvider('aws')
    setCredentials({ method: 'iam_role', roleArn: '', region: 'us-east-1' })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={resetAndClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="relative bg-surface-secondary border border-border rounded-2xl w-full max-w-lg shadow-2xl"
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-text-primary">Create New Project</h2>
          <button onClick={resetAndClose} className="text-text-muted hover:text-text-primary transition-colors">
            <X size={20} />
          </button>
        </div>

        <StepIndicator current={step} />

        <div className="p-6">
          {step === 1 && (
            <Step1
              name={name}
              description={description}
              onNameChange={setName}
              onDescriptionChange={setDescription}
            />
          )}
          {step === 2 && <Step2 provider={provider} onProviderChange={setProvider} />}
          {step === 3 && (
            <Step3 credentials={credentials} onCredentialsChange={setCredentials} />
          )}
        </div>

        <div className="flex items-center justify-between p-6 border-t border-border">
          <button
            onClick={() => setStep((s) => (s - 1) as WizardStep)}
            disabled={step === 1}
            className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep((s) => (s + 1) as WizardStep)}
              disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}
              className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex items-center gap-2 px-5 py-2.5 bg-success text-white text-sm font-medium rounded-lg hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Check size={16} />
              Create Project
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function StepIndicator({ current }: { current: WizardStep }) {
  const steps = ['Details', 'Provider', 'Credentials']
  return (
    <div className="flex items-center px-6 pt-4 gap-2">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center gap-2 flex-1">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
              i + 1 <= current
                ? 'bg-accent text-white'
                : 'bg-surface-tertiary text-text-muted'
            }`}
          >
            {i + 1}
          </div>
          <span
            className={`text-xs ${
              i + 1 <= current ? 'text-text-primary' : 'text-text-muted'
            }`}
          >
            {label}
          </span>
          {i < steps.length - 1 && (
            <div className="flex-1 h-px bg-border ml-2" />
          )}
        </div>
      ))}
    </div>
  )
}

function Step1({
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: {
  name: string
  description: string
  onNameChange: (v: string) => void
  onDescriptionChange: (v: string) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Project Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Production VPC Setup"
          className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Brief description of the infrastructure..."
          rows={3}
          className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors resize-none"
        />
      </div>
    </div>
  )
}

function Step2({
  provider,
  onProviderChange,
}: {
  provider: CloudProvider
  onProviderChange: (v: CloudProvider) => void
}) {
  const providers: { id: CloudProvider; label: string; available: boolean }[] = [
    { id: 'aws', label: 'Amazon Web Services', available: true },
    { id: 'azure', label: 'Microsoft Azure', available: false },
    { id: 'gcp', label: 'Google Cloud Platform', available: false },
  ]

  return (
    <div className="space-y-3">
      <p className="text-sm text-text-secondary mb-4">
        Select the cloud provider for this project.
      </p>
      {providers.map((p) => (
        <button
          key={p.id}
          onClick={() => p.available && onProviderChange(p.id)}
          disabled={!p.available}
          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-lg border text-left transition-all ${
            provider === p.id && p.available
              ? 'border-accent bg-accent-muted'
              : p.available
                ? 'border-border hover:border-border-hover bg-surface-tertiary'
                : 'border-border bg-surface-tertiary opacity-40 cursor-not-allowed'
          }`}
        >
          <span className="text-sm font-medium text-text-primary">{p.label}</span>
          {!p.available && (
            <span className="text-xs text-text-muted bg-surface-secondary px-2 py-0.5 rounded">
              Coming Soon
            </span>
          )}
          {provider === p.id && p.available && (
            <Check size={16} className="text-accent" />
          )}
        </button>
      ))}
    </div>
  )
}

function Step3({
  credentials,
  onCredentialsChange,
}: {
  credentials: AwsCredentials
  onCredentialsChange: (v: AwsCredentials) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-2">
          Authentication Method
        </label>
        <div className="flex gap-2">
          <button
            onClick={() =>
              onCredentialsChange({ ...credentials, method: 'iam_role', accessKeyId: undefined, secretAccessKey: undefined })
            }
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
              credentials.method === 'iam_role'
                ? 'border-accent bg-accent-muted text-accent'
                : 'border-border text-text-secondary hover:border-border-hover'
            }`}
          >
            IAM Role ARN
          </button>
          <button
            onClick={() =>
              onCredentialsChange({ ...credentials, method: 'access_keys', roleArn: undefined })
            }
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
              credentials.method === 'access_keys'
                ? 'border-accent bg-accent-muted text-accent'
                : 'border-border text-text-secondary hover:border-border-hover'
            }`}
          >
            Access Keys
          </button>
        </div>
      </div>

      {credentials.method === 'iam_role' ? (
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">
            IAM Role ARN *
          </label>
          <input
            type="text"
            value={credentials.roleArn ?? ''}
            onChange={(e) => onCredentialsChange({ ...credentials, roleArn: e.target.value })}
            placeholder="arn:aws:iam::123456789012:role/DeployRole"
            className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors font-mono"
          />
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Access Key ID *
            </label>
            <input
              type="text"
              value={credentials.accessKeyId ?? ''}
              onChange={(e) => onCredentialsChange({ ...credentials, accessKeyId: e.target.value })}
              placeholder="AKIAIOSFODNN7EXAMPLE"
              className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Secret Access Key *
            </label>
            <input
              type="password"
              value={credentials.secretAccessKey ?? ''}
              onChange={(e) => onCredentialsChange({ ...credentials, secretAccessKey: e.target.value })}
              placeholder="••••••••••••••••"
              className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors font-mono"
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Default Region
        </label>
        <select
          value={credentials.region}
          onChange={(e) => onCredentialsChange({ ...credentials, region: e.target.value })}
          className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
        >
          <option value="us-east-1">US East (N. Virginia)</option>
          <option value="us-west-2">US West (Oregon)</option>
          <option value="eu-west-1">EU (Ireland)</option>
          <option value="eu-central-1">EU (Frankfurt)</option>
          <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
          <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
        </select>
      </div>
    </div>
  )
}
