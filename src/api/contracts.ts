import type { components, paths } from './generated/schema'

export type ApiSchemas = components['schemas']
export type ApiPaths = paths

// Projects
export type ApiProject = ApiSchemas['dto.ProjectResponse']
export type ApiCreateProjectRequest = ApiSchemas['dto.CreateProjectRequest']
export type ApiUpdateProjectRequest = ApiSchemas['dto.UpdateProjectMetadataRequest']

// Targets
export type ApiTarget = ApiSchemas['dto.TargetResponse']
export type ApiCreateTargetRequest = ApiSchemas['dto.CreateTargetRequest']
export type ApiUpdateTargetRequest = ApiSchemas['dto.UpdateTargetRequest']
export type ApiRotateTargetCredentialsRequest = ApiSchemas['dto.RotateTargetCredentialsRequest']
export type ApiProvider = ApiSchemas['domain.Provider']

// Diagrams
export type ApiDiagram = ApiSchemas['dto.DiagramResponse']
export type ApiCreateDiagramRequest = ApiSchemas['dto.CreateDiagramRequest']
export type ApiUpdateDiagramMetadataRequest = ApiSchemas['dto.UpdateDiagramMetadataRequest']
export type ApiDiagramDataRequest = ApiSchemas['dto.DiagramDataRequest']
export type ApiNode = ApiSchemas['dto.NodeDTO']
export type ApiEdge = ApiSchemas['dto.EdgeDTO']
export type ApiPosition = ApiSchemas['dto.PositionDTO']
export type ApiResourceType = ApiSchemas['domain.ResourceType']
export type ApiValidationError = ApiSchemas['dto.ValidationErrorDTO']
export type ApiValidationResult = ApiSchemas['dto.ValidationResultRequest']

// Deployments
export type ApiDeployment = ApiSchemas['dto.DeploymentResponse']
export type ApiCreateDeploymentRequest = ApiSchemas['dto.CreateDeploymentRequest']
export type ApiDeploymentLinks = ApiSchemas['dto.DeploymentLinks']
export type ApiDeploymentLogEntry = ApiSchemas['dto.LogEntryResponse']

// Pagination helper
export interface ApiPaginatedResponse<T> {
  data?: T[] | null
  limit?: number
  page?: number
  total?: number
}
