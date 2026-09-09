import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import {
  assignDiagramTarget,
  getDiagram,
  renameDiagram,
  saveDiagram,
  validateDiagram,
} from '@/api/diagram-api'
import { errorMessage } from '@/api/http-client'
import { validateLocalDiagram } from '@/domain/diagram-validation'
import { DiagramEditor } from '@/components/diagram/diagram-editor'
import { useDeploymentStore } from '@/stores/deployment-store'
import { useDiagramStore } from '@/stores/diagram-store'
import { useTargetStore } from '@/stores/target-store'
import { useToastStore } from '@/stores/toast-store'
import type {
  Diagram,
  Deployment,
  DeploymentStatus,
  DiagramStatus,
} from '@/types'

const ACTIVE_DEPLOYMENT_STATUSES: DeploymentStatus[] = [
  'PENDING',
  'RUNNING',
  'DESTROYING',
]

export function DiagramPage() {
  const { projectId = '', diagramId = '' } = useParams<{
    projectId: string
    diagramId: string
  }>()
  const [diagram, setDiagram] = useState<Diagram | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${projectId}:${diagramId}:${reloadKey}`
  const [loadedRequestKey, setLoadedRequestKey] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [isDeploying, setIsDeploying] = useState(false)
  const loadGraph = useDiagramStore((state) => state.load)
  const resetGraph = useDiagramStore((state) => state.reset)
  const markSaved = useDiagramStore((state) => state.markSaved)
  const markValidationChecked = useDiagramStore((state) => state.markValidationChecked)
  const setValidationErrors = useDiagramStore((state) => state.setValidationErrors)
  const targets = useTargetStore((state) => state.targets)
  const loadTargets = useTargetStore((state) => state.loadTargets)
  const deployments = useDeploymentStore((state) => state.deployments)
  const loadDeployments = useDeploymentStore((state) => state.load)
  const deploy = useDeploymentStore((state) => state.deploy)
  const syncDeployment = useDeploymentStore((state) => state.sync)
  const resetDeployments = useDeploymentStore((state) => state.reset)
  const addToast = useToastStore((state) => state.addToast)

  useEffect(() => {
    let active = true
    resetGraph()
    resetDeployments()

    void Promise.all([
      getDiagram(projectId, diagramId),
      loadTargets(),
      loadDeployments(projectId, diagramId),
    ])
      .then(([loadedDiagram]) => {
        if (!active) return
        setDiagram(loadedDiagram)
        setLoadError(null)
        setLoadedRequestKey(requestKey)
        loadGraph(loadedDiagram.nodes, loadedDiagram.edges)
      })
      .catch((error) => {
        if (!active) return
        setLoadError(errorMessage(error, 'Unable to load the diagram'))
        setLoadedRequestKey(requestKey)
      })

    return () => {
      active = false
    }
  }, [
    diagramId,
    loadDeployments,
    loadGraph,
    loadTargets,
    projectId,
    requestKey,
    resetDeployments,
    resetGraph,
  ])

  useEffect(() => {
    const activeDeployments = deployments.filter((deployment) =>
      ACTIVE_DEPLOYMENT_STATUSES.includes(deployment.status),
    )
    if (activeDeployments.length === 0) return

    const interval = window.setInterval(() => {
      for (const deployment of activeDeployments) {
        void syncDeployment(projectId, diagramId, deployment.id).catch(() => undefined)
      }
    }, 5000)

    return () => window.clearInterval(interval)
  }, [deployments, diagramId, projectId, syncDeployment])

  async function persistGraph(showToast: boolean): Promise<Diagram> {
    const { nodes, edges } = useDiagramStore.getState()
    const savedDiagram = await saveDiagram(projectId, diagramId, nodes, edges)
    markSaved()
    setDiagram(savedDiagram)
    if (showToast) {
      addToast('Diagram saved', 'success')
    }
    return savedDiagram
  }

  async function handleSave() {
    if (isSaving) return
    setIsSaving(true)
    try {
      await persistGraph(true)
    } catch (error) {
      addToast(errorMessage(error, 'Unable to save the diagram'), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleValidate() {
    if (isValidating) return
    setIsValidating(true)
    setValidationErrors([])

    try {
      const { nodes, edges } = useDiagramStore.getState()

      // 1. Client-side pre-validation: Block request if local rules fail
      const localResult = validateLocalDiagram(nodes, edges)
      if (!localResult.valid) {
        setValidationErrors(localResult.errors)
        markValidationChecked()
        setDiagram((current) =>
          current ? { ...current, status: 'FAILED' } : current,
        )
        addToast(
          `${localResult.errors.length} validation issue${localResult.errors.length === 1 ? '' : 's'} found. Fix them before validating with the backend.`,
          'error',
        )
        return
      }

      // 2. Persist graph and run canonical backend validation
      await persistGraph(false)
      const result = await validateDiagram(projectId, diagramId, nodes, edges)
      setValidationErrors(result.errors)
      markValidationChecked()
      setDiagram((current) =>
        current
          ? { ...current, status: result.valid ? 'VALIDATED' : 'FAILED' }
          : current,
      )
      addToast(
        result.valid
          ? 'Diagram is valid and ready to deploy'
          : `${result.errors.length} validation issue${result.errors.length === 1 ? '' : 's'} found`,
        result.valid ? 'success' : 'error',
      )
    } catch (error) {
      addToast(errorMessage(error, 'Unable to validate the diagram'), 'error')
    } finally {
      setIsValidating(false)
    }
  }

  async function handleRename(nextName: string) {
    const updatedDiagram = await renameDiagram(projectId, diagramId, nextName)
    setDiagram(updatedDiagram)
  }

  async function handleTargetChange(targetId: string) {
    if (!targetId) return
    try {
      const updatedDiagram = await assignDiagramTarget(projectId, diagramId, targetId)
      setDiagram((current) =>
        current
          ? {
              ...updatedDiagram,
              status: current.status,
            }
          : updatedDiagram,
      )
      addToast(
        diagram?.status === 'VALIDATED'
          ? 'Deployment target changed. Validation remains valid.'
          : 'Deployment target assigned',
        'success',
      )
    } catch (error) {
      addToast(errorMessage(error, 'Unable to assign the target'), 'error')
    }
  }

  async function handleDeploy() {
    if (!diagram?.targetId || isDeploying) return
    setIsDeploying(true)
    try {
      await deploy(projectId, diagramId, diagram.targetId)
      setDiagram((current) =>
        current ? { ...current, status: 'DEPLOYING' } : current,
      )
      addToast('Deployment queued', 'success')
    } catch (error) {
      addToast(errorMessage(error, 'Unable to create the deployment'), 'error')
    } finally {
      setIsDeploying(false)
    }
  }

  if (loadedRequestKey !== requestKey) {
    return (
      <div className="h-screen flex items-center justify-center bg-surface">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <Loader2 size={16} className="animate-spin" />
          Loading diagram…
        </div>
      </div>
    )
  }

  if (!diagram || loadError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-surface">
        <p className="text-sm text-danger">{loadError ?? 'Diagram not found'}</p>
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="secondary-button"
        >
          Retry
        </button>
      </div>
    )
  }

  const latestDeployment = deployments.reduce<Deployment | null>(
    (latest, deployment) =>
      !latest || new Date(deployment.createdAt) > new Date(latest.createdAt)
        ? deployment
        : latest,
    null,
  )
  const visibleDiagramStatus = isValidating
    ? 'VALIDATING'
    : isDeploying
      ? 'DEPLOYING'
      : statusForDeployment(diagram.status, latestDeployment?.status)

  return (
    <div className="h-screen flex flex-col">
      <DiagramEditor
        projectId={projectId}
        diagramId={diagramId}
        diagramName={diagram.name}
        diagramStatus={visibleDiagramStatus}
        targetId={diagram.targetId}
        targets={targets}
        isSaving={isSaving}
        isValidating={isValidating}
        isDeploying={isDeploying}
        onNameChange={handleRename}
        onSave={handleSave}
        onValidate={handleValidate}
        onTargetChange={handleTargetChange}
        onDeploy={handleDeploy}
      />
    </div>
  )
}

function statusForDeployment(
  diagramStatus: DiagramStatus,
  deploymentStatus?: DeploymentStatus,
): DiagramStatus {
  if (
    (deploymentStatus === 'PENDING' || deploymentStatus === 'RUNNING') &&
    (diagramStatus === 'VALIDATED' || diagramStatus === 'DEPLOYING')
  ) {
    return 'DEPLOYING'
  }
  if (deploymentStatus === 'SUCCESS' && diagramStatus === 'DEPLOYING') {
    return 'DEPLOYED'
  }
  if (
    (deploymentStatus === 'FAILED' || deploymentStatus === 'CANCELLED') &&
    diagramStatus === 'DEPLOYING'
  ) {
    return 'FAILED'
  }
  if (deploymentStatus === 'DESTROYED' && diagramStatus === 'DEPLOYED') {
    return 'DRAFT'
  }
  return diagramStatus
}
