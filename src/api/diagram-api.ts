import type { ValidationResult } from '@/types'
import type { Node, Edge } from '@xyflow/react'

const API_BASE = '/api/v1'

export async function validateDiagram(
  projectId: string,
  nodes: Node[],
  edges: Edge[],
): Promise<ValidationResult> {
  const response = await fetch(`${API_BASE}/projects/${projectId}/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges }),
  })

  if (!response.ok) {
    throw new Error(`Validation failed: ${response.statusText}`)
  }

  return response.json()
}

export async function deployDiagram(
  projectId: string,
  nodes: Node[],
  edges: Edge[],
): Promise<{ deploymentId: string; status: string }> {
  const response = await fetch(`${API_BASE}/projects/${projectId}/deploy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges }),
  })

  if (!response.ok) {
    throw new Error(`Deployment failed: ${response.statusText}`)
  }

  return response.json()
}
