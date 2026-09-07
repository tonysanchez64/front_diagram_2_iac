interface MockProject {
  id: number
  name: string
  description: string
}

interface MockNode {
  id: string
  type: string
  position: { x: number; y: number }
  properties: Record<string, unknown>
}

interface MockEdge {
  source_id: string
  target_id: string
}

interface MockDiagram {
  id: number
  projectId: number
  name: string
  status: string
  targetId?: number
  nodes: MockNode[]
  edges: MockEdge[]
}

interface MockTarget {
  id: number
  createdAt: string
  updatedAt: string
  name: string
  provider: string
  region: string
}

interface MockDeployment {
  id: number
  diagram_id: number
  target_id: number
  provider_id: string
  provider_operation_id: string
  status: string
  status_reason: string
  created_at: string
}

interface MockLog {
  timestamp: string
  message: string
  level: string
}

const projects: MockProject[] = [
  {
    id: 1,
    name: 'Production network',
    description: 'Core VPC, application subnet, security boundary, and compute.',
  },
  {
    id: 2,
    name: 'Platform sandbox',
    description: 'Safe workspace for validating infrastructure changes.',
  },
  {
    id: 3,
    name: 'Internal tools',
    description: 'Small AWS environments used by internal utilities.',
  },
]

const diagrams: MockDiagram[] = [
  {
    id: 1,
    projectId: 1,
    name: 'Primary application VPC',
    status: 'DEPLOYED',
    targetId: 1,
    nodes: [
      {
        id: 'vpc-production',
        type: 'aws_vpc',
        position: { x: 90, y: 180 },
        properties: { label: 'Production VPC', cidr_block: '10.20.0.0/16' },
      },
      {
        id: 'subnet-application',
        type: 'aws_subnet',
        position: { x: 390, y: 80 },
        properties: { label: 'Application subnet', cidr_block: '10.20.10.0/24' },
      },
      {
        id: 'sg-application',
        type: 'aws_security_group',
        position: { x: 390, y: 290 },
        properties: { label: 'Application security' },
      },
      {
        id: 'ec2-api',
        type: 'aws_ec2_instance',
        position: { x: 700, y: 170 },
        properties: {
          label: 'API instance',
          ami: 'ami-0c55b159cbfafe1f0',
          instance_type: 't3.micro',
        },
      },
    ],
    edges: [
      { source_id: 'subnet-application', target_id: 'vpc-production' },
      { source_id: 'sg-application', target_id: 'vpc-production' },
      { source_id: 'ec2-api', target_id: 'subnet-application' },
      { source_id: 'ec2-api', target_id: 'sg-application' },
    ],
  },
  {
    id: 2,
    projectId: 1,
    name: 'Worker environment',
    status: 'VALIDATED',
    targetId: 2,
    nodes: [
      {
        id: 'vpc-worker',
        type: 'aws_vpc',
        position: { x: 120, y: 160 },
        properties: { label: 'Worker VPC', cidr_block: '10.30.0.0/16' },
      },
      {
        id: 'subnet-worker',
        type: 'aws_subnet',
        position: { x: 420, y: 160 },
        properties: { label: 'Worker subnet', cidr_block: '10.30.10.0/24' },
      },
    ],
    edges: [{ source_id: 'subnet-worker', target_id: 'vpc-worker' }],
  },
  {
    id: 3,
    projectId: 2,
    name: 'Experiment',
    status: 'DRAFT',
    nodes: [
      {
        id: 'vpc-sandbox',
        type: 'aws_vpc',
        position: { x: 120, y: 140 },
        properties: { label: 'Sandbox VPC', cidr_block: '' },
      },
    ],
    edges: [],
  },
]

const targets: MockTarget[] = [
  {
    id: 1,
    createdAt: '2026-08-19T08:45:00Z',
    updatedAt: '2026-09-04T14:20:00Z',
    name: 'AWS account · 9012',
    provider: 'aws',
    region: 'eu-south-2',
  },
  {
    id: 2,
    createdAt: '2026-08-23T11:30:00Z',
    updatedAt: '2026-09-02T09:10:00Z',
    name: 'AWS account · 4567',
    provider: 'aws',
    region: 'eu-west-1',
  },
]

const deployments: MockDeployment[] = [
  {
    id: 1,
    diagram_id: 1,
    target_id: 1,
    provider_id: 'arn:aws:cloudformation:eu-south-2:123456789012:stack/diagram2iac-production',
    provider_operation_id: 'demo-operation-current',
    status: 'SUCCESS',
    status_reason: 'CloudFormation stack completed successfully',
    created_at: '2026-09-07T09:42:00Z',
  },
  {
    id: 2,
    diagram_id: 1,
    target_id: 1,
    provider_id: 'arn:aws:cloudformation:eu-south-2:123456789012:stack/diagram2iac-production',
    provider_operation_id: 'demo-operation-previous',
    status: 'FAILED',
    status_reason: 'Previous deployment rolled back after an invalid AMI',
    created_at: '2026-09-05T16:18:00Z',
  },
]

const logs = new Map<number, MockLog[]>([
  [
    1,
    [
      {
        timestamp: '2026-09-07T09:42:03Z',
        level: 'INFO',
        message: '[AWS::CloudFormation::Stack] CREATE_IN_PROGRESS',
      },
      {
        timestamp: '2026-09-07T09:42:18Z',
        level: 'INFO',
        message: '[AWS::EC2::VPC] ProductionVPC CREATE_COMPLETE',
      },
      {
        timestamp: '2026-09-07T09:43:07Z',
        level: 'INFO',
        message: '[AWS::EC2::Instance] APIInstance CREATE_COMPLETE',
      },
    ],
  ],
])

const syncCounts = new Map<number, number>()

export async function mockRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  await delay(140)

  const url = new URL(path, 'http://diagram2iac.local')
  const segments = url.pathname.split('/').filter(Boolean)
  const method = (init.method ?? 'GET').toUpperCase()

  if (segments[0] === 'targets') {
    return handleTargets<T>(segments, method, init)
  }
  if (segments[0] === 'projects') {
    return handleProjects<T>(segments, method, init)
  }

  throw new Error(`Demo API route not implemented: ${method} ${url.pathname}`)
}

function handleProjects<T>(
  segments: string[],
  method: string,
  init: RequestInit,
): T {
  if (segments.length === 1) {
    if (method === 'GET') return paginated(projects) as T
    if (method === 'POST') {
      const input = readBody<{ name: string; description: string }>(init)
      const project = {
        id: nextId(projects),
        name: input.name,
        description: input.description,
      }
      projects.unshift(project)
      return clone(project) as T
    }
  }

  const projectId = numberSegment(segments[1], 'project')
  const project = projects.find((candidate) => candidate.id === projectId)
  if (!project) throw new Error('Project not found')

  if (segments.length === 2) {
    if (method === 'GET') return clone(project) as T
    if (method === 'PATCH') {
      Object.assign(project, readBody<Partial<MockProject>>(init))
      return clone(project) as T
    }
    if (method === 'DELETE') {
      removeById(projects, projectId)
      for (const diagram of diagrams.filter((item) => item.projectId === projectId)) {
        removeDeploymentsForDiagram(diagram.id)
      }
      removeWhere(diagrams, (diagram) => diagram.projectId === projectId)
      return undefined as T
    }
  }

  if (segments[2] !== 'diagrams') {
    throw new Error(`Demo API route not implemented: ${method} /${segments.join('/')}`)
  }

  if (segments.length === 3) {
    if (method === 'GET') {
      return paginated(diagrams.filter((diagram) => diagram.projectId === projectId)) as T
    }
    if (method === 'POST') {
      const input = readBody<{ name: string; targetId?: number }>(init)
      const diagram: MockDiagram = {
        id: nextId(diagrams),
        projectId,
        name: input.name,
        status: 'DRAFT',
        targetId: input.targetId,
        nodes: [],
        edges: [],
      }
      diagrams.push(diagram)
      return clone(diagram) as T
    }
  }

  const diagramId = numberSegment(segments[3], 'diagram')
  const diagram = diagrams.find(
    (candidate) => candidate.id === diagramId && candidate.projectId === projectId,
  )
  if (!diagram) throw new Error('Diagram not found')

  if (segments.length === 4) {
    if (method === 'GET') return clone(diagram) as T
    if (method === 'PATCH') {
      const input = readBody<{ name?: string; targetId?: number }>(init)
      if (input.name !== undefined) diagram.name = input.name
      if (input.targetId !== undefined) diagram.targetId = input.targetId
      return clone(diagram) as T
    }
    if (method === 'DELETE') {
      removeById(diagrams, diagramId)
      removeDeploymentsForDiagram(diagramId)
      return undefined as T
    }
  }

  if (segments[4] === 'data' && method === 'PUT') {
    const input = readBody<{ nodes: MockNode[]; edges: MockEdge[] }>(init)
    const semanticsChanged = !sameDeployableGraph(diagram, input)
    diagram.nodes = clone(input.nodes)
    diagram.edges = clone(input.edges)
    if (semanticsChanged) diagram.status = 'DRAFT'
    return clone(diagram) as T
  }

  if (segments[4] === 'validate' && method === 'PUT') {
    const input = readBody<{ nodes: MockNode[]; edges: MockEdge[] }>(init)
    const errors = validateGraph(input.nodes, input.edges)
    diagram.nodes = clone(input.nodes)
    diagram.edges = clone(input.edges)
    diagram.status = errors.length === 0 ? 'VALIDATED' : 'FAILED'
    return { valid: errors.length === 0, errors } as T
  }

  if (segments[4] === 'deployments') {
    return handleDeployments<T>(segments, method, init, diagram)
  }

  throw new Error(`Demo API route not implemented: ${method} /${segments.join('/')}`)
}

function handleTargets<T>(
  segments: string[],
  method: string,
  init: RequestInit,
): T {
  if (segments.length === 1) {
    if (method === 'GET') return paginated(targets) as T
    if (method === 'POST') {
      const input = readBody<{
        name: string
        credentials: { region: string }
      }>(init)
      const now = new Date().toISOString()
      const target: MockTarget = {
        id: nextId(targets),
        createdAt: now,
        updatedAt: now,
        name: input.name,
        provider: 'aws',
        region: input.credentials.region,
      }
      targets.push(target)
      return clone(target) as T
    }
  }

  const targetId = numberSegment(segments[1], 'target')
  const target = targets.find((candidate) => candidate.id === targetId)
  if (!target) throw new Error('Deployment target not found')

  if (segments.length === 2) {
    if (method === 'GET') return clone(target) as T
    if (method === 'PUT') {
      const input = readBody<{ name?: string }>(init)
      if (input.name) target.name = input.name
      target.updatedAt = new Date().toISOString()
      return clone(target) as T
    }
    if (method === 'DELETE') {
      removeById(targets, targetId)
      return undefined as T
    }
  }

  if (segments[2] === 'rotate-credentials' && method === 'POST') {
    const input = readBody<{ credentials: { region: string } }>(init)
    target.region = input.credentials.region
    target.updatedAt = new Date().toISOString()
    return clone(target) as T
  }

  throw new Error(`Demo API route not implemented: ${method} /${segments.join('/')}`)
}

function handleDeployments<T>(
  segments: string[],
  method: string,
  init: RequestInit,
  diagram: MockDiagram,
): T {
  if (segments.length === 5) {
    if (method === 'GET') {
      return paginated(
        deployments
          .filter((deployment) => deployment.diagram_id === diagram.id)
          .map((deployment) => deploymentResponse(deployment, diagram.projectId)),
      ) as T
    }
    if (method === 'POST') {
      if (diagram.status !== 'VALIDATED') {
        throw new Error('Diagram must be validated before deployment')
      }
      const input = readBody<{ target_id: number }>(init)
      const deployment: MockDeployment = {
        id: nextId(deployments),
        diagram_id: diagram.id,
        target_id: input.target_id,
        provider_id: `demo-stack-${diagram.id}`,
        provider_operation_id: `demo-operation-${Date.now()}`,
        status: 'PENDING',
        status_reason: 'Deployment queued',
        created_at: new Date().toISOString(),
      }
      deployments.unshift(deployment)
      diagram.status = 'DEPLOYING'
      syncCounts.set(deployment.id, 0)
      logs.set(deployment.id, [
        {
          timestamp: new Date().toISOString(),
          level: 'INFO',
          message: 'Deployment accepted by the demo CloudFormation provider',
        },
      ])
      return deploymentResponse(deployment, diagram.projectId) as T
    }
  }

  const deploymentId = numberSegment(segments[5], 'deployment')
  const deployment = deployments.find(
    (candidate) =>
      candidate.id === deploymentId && candidate.diagram_id === diagram.id,
  )
  if (!deployment) throw new Error('Deployment not found')

  if (segments.length === 6 && method === 'GET') {
    return deploymentResponse(deployment, diagram.projectId) as T
  }

  const action = segments[6]
  if (action === 'status' && method === 'GET') {
    advanceDeployment(deployment, diagram)
    return deploymentResponse(deployment, diagram.projectId) as T
  }
  if (action === 'cancel' && method === 'POST') {
    if (!['PENDING', 'RUNNING'].includes(deployment.status)) {
      throw new Error(`Cannot cancel deployment with status ${deployment.status}`)
    }
    deployment.status = 'CANCELLED'
    deployment.status_reason = 'Cancelled in demo mode'
    diagram.status = 'FAILED'
    return { message: 'Deployment cancelled successfully' } as T
  }
  if (action === 'destroy' && method === 'POST') {
    if (
      deployment.status !== 'SUCCESS' ||
      isMockDeploymentSuperseded(deployment)
    ) {
      throw new Error('Historical deployments cannot be destroyed')
    }
    deployment.status = 'DESTROYING'
    deployment.status_reason = 'Infrastructure deletion requested'
    syncCounts.set(deployment.id, 0)
    return deploymentResponse(deployment, diagram.projectId) as T
  }
  if (action === 'logs' && method === 'GET') {
    return clone(logs.get(deployment.id) ?? []) as T
  }

  throw new Error(`Demo API route not implemented: ${method} /${segments.join('/')}`)
}

function isMockDeploymentSuperseded(deployment: MockDeployment): boolean {
  return deployments.some(
    (candidate) =>
      candidate.id !== deployment.id &&
      candidate.diagram_id === deployment.diagram_id &&
      candidate.target_id === deployment.target_id &&
      candidate.provider_id === deployment.provider_id &&
      (new Date(candidate.created_at).getTime() >
        new Date(deployment.created_at).getTime() ||
        (candidate.created_at === deployment.created_at &&
          candidate.id > deployment.id)) &&
      ['RUNNING', 'SUCCESS', 'DESTROYING', 'DESTROYED'].includes(candidate.status),
  )
}

function sameDeployableGraph(
  diagram: MockDiagram,
  next: { nodes: MockNode[]; edges: MockEdge[] },
): boolean {
  if (
    diagram.nodes.length !== next.nodes.length ||
    diagram.edges.length !== next.edges.length
  ) {
    return false
  }

  const currentNodes = new Map(diagram.nodes.map((node) => [node.id, node]))
  for (const node of next.nodes) {
    const current = currentNodes.get(node.id)
    if (
      !current ||
      current.type !== node.type ||
      stableProperties(current.properties) !== stableProperties(node.properties)
    ) {
      return false
    }
  }

  return edgeCounts(diagram.edges) === edgeCounts(next.edges)
}

function stableProperties(properties: Record<string, unknown>): string {
  return JSON.stringify(
    Object.entries(properties).sort(([left], [right]) => left.localeCompare(right)),
  )
}

function edgeCounts(edges: MockEdge[]): string {
  const counts = new Map<string, number>()
  for (const edge of edges) {
    const key = `${edge.source_id}\u0000${edge.target_id}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return JSON.stringify([...counts.entries()].sort(([left], [right]) => left.localeCompare(right)))
}

function advanceDeployment(
  deployment: MockDeployment,
  diagram: MockDiagram,
): void {
  const count = (syncCounts.get(deployment.id) ?? 0) + 1
  syncCounts.set(deployment.id, count)

  if (deployment.status === 'PENDING') {
    deployment.status = 'RUNNING'
    deployment.status_reason = 'CloudFormation stack creation in progress'
    appendLog(deployment.id, 'Stack CREATE_IN_PROGRESS')
    return
  }
  if (deployment.status === 'RUNNING') {
    deployment.status = 'SUCCESS'
    deployment.status_reason = 'CloudFormation stack completed successfully'
    diagram.status = 'DEPLOYED'
    appendLog(deployment.id, 'Stack CREATE_COMPLETE')
    return
  }
  if (deployment.status === 'DESTROYING') {
    deployment.status = 'DESTROYED'
    deployment.status_reason = 'CloudFormation stack deleted'
    diagram.status = 'DRAFT'
    appendLog(deployment.id, 'Stack DELETE_COMPLETE')
  }
}

function validateGraph(nodes: MockNode[], edges: MockEdge[]) {
  const errors: Array<{ node_id: string; type: string; message: string }> = []
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  for (const node of nodes) {
    if (
      (node.type === 'aws_vpc' || node.type === 'aws_subnet') &&
      !stringValue(node.properties.cidr_block)
    ) {
      errors.push({
        node_id: node.id,
        type: 'required_property',
        message: 'CIDR block is required.',
      })
    }
    if (
      node.type === 'aws_ec2_instance' &&
      (!stringValue(node.properties.ami) ||
        !stringValue(node.properties.instance_type))
    ) {
      errors.push({
        node_id: node.id,
        type: 'required_property',
        message: 'AMI ID and instance type are required.',
      })
    }

    const requiredType =
      node.type === 'aws_subnet' || node.type === 'aws_security_group'
        ? 'aws_vpc'
        : node.type === 'aws_ec2_instance'
          ? 'aws_subnet'
          : undefined
    if (
      requiredType &&
      !edges.some(
        (edge) =>
          edge.source_id === node.id &&
          nodeById.get(edge.target_id)?.type === requiredType,
      )
    ) {
      errors.push({
        node_id: node.id,
        type: 'required_connection',
        message: `${displayType(node.type)} must connect to ${displayType(requiredType)}.`,
      })
    }
  }

  return errors
}

function deploymentResponse(deployment: MockDeployment, projectId: number) {
  const base = `/api/v1/projects/${projectId}/diagrams/${deployment.diagram_id}/deployments/${deployment.id}`
  return {
    ...clone(deployment),
    _links: {
      self: base,
      status: `${base}/status`,
      logs: `${base}/logs`,
      ...(['PENDING', 'RUNNING'].includes(deployment.status)
        ? { cancel: `${base}/cancel` }
        : {}),
    },
  }
}

function appendLog(deploymentId: number, message: string): void {
  logs.set(deploymentId, [
    ...(logs.get(deploymentId) ?? []),
    {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message,
    },
  ])
}

function removeDeploymentsForDiagram(diagramId: number): void {
  removeWhere(deployments, (deployment) => deployment.diagram_id === diagramId)
}

function readBody<T>(init: RequestInit): T {
  if (typeof init.body !== 'string') {
    throw new Error('Demo API expected a JSON request body')
  }
  return JSON.parse(init.body) as T
}

function paginated<T>(data: T[]) {
  return {
    total: data.length,
    page: 1,
    limit: 100,
    data: clone(data),
  }
}

function numberSegment(value: string | undefined, label: string): number {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${label} identifier`)
  }
  return parsed
}

function nextId(items: Array<{ id: number }>): number {
  return items.reduce((largest, item) => Math.max(largest, item.id), 0) + 1
}

function removeById(items: Array<{ id: number }>, id: number): void {
  removeWhere(items, (item) => item.id === id)
}

function removeWhere<T>(items: T[], predicate: (item: T) => boolean): void {
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (predicate(items[index])) items.splice(index, 1)
  }
}

function displayType(type: string): string {
  return type
    .replace('aws_', '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function stringValue(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function clone<T>(value: T): T {
  return structuredClone(value)
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}
