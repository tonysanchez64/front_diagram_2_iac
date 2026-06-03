export type CloudProvider = 'aws' | 'azure' | 'gcp'

export type ProjectStatus = 'draft' | 'active' | 'deployed' | 'error'

export interface AwsCredentials {
  method: 'iam_role' | 'access_keys'
  roleArn?: string
  accessKeyId?: string
  secretAccessKey?: string
  region: string
}

export interface Project {
  id: string
  name: string
  description: string
  provider: CloudProvider
  credentials: AwsCredentials
  status: ProjectStatus
  createdAt?: string
  updatedAt?: string
  diagrams: Diagram[]
}

export interface Diagram {
  id: string
  projectId: string
  name: string
  createdAt?: string
  updatedAt?: string
}

export interface AwsResourceType {
  id: string
  label: string
  category: string
  icon: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
}

export interface ValidationError {
  nodeId: string
  message: string
}

export interface ValidationWarning {
  nodeId: string
  message: string
}
