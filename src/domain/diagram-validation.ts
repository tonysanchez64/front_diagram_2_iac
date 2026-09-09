import type { DiagramEdge, DiagramNode, ValidationError, ValidationResult } from '@/types'
import { getResourceById } from './aws-resources'

const CIDR_REGEX =
  /^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/(3[0-2]|[12]?[0-9])$/

export function validateLocalDiagram(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
): ValidationResult {
  const errors: ValidationError[] = []
  const nodeById = new Map<string, DiagramNode>(nodes.map((n) => [n.id, n]))

  for (const node of nodes) {
    const resourceId = node.data.resourceType
    const resourceDef = getResourceById(resourceId)
    const apiType = resourceDef?.apiType ?? resourceId

    // 1. Property validation: Required & Format
    if (apiType === 'aws_vpc' || apiType === 'aws_subnet') {
      const cidr = String(node.data.cidrBlock ?? '').trim()
      if (!cidr) {
        errors.push({
          nodeId: node.id,
          type: 'required_property',
          message: `${node.data.label || 'Node'}: CIDR block is required.`,
        })
      } else if (!CIDR_REGEX.test(cidr)) {
        errors.push({
          nodeId: node.id,
          type: 'invalid_format',
          message: `${node.data.label || 'Node'}: Invalid CIDR block format (e.g. 10.0.0.0/16).`,
        })
      }
    }

    if (apiType === 'aws_ec2_instance') {
      const ami = String(node.data.ami ?? '').trim()
      const instanceType = String(node.data.instanceType ?? '').trim()

      if (!ami) {
        errors.push({
          nodeId: node.id,
          type: 'required_property',
          message: `${node.data.label || 'EC2'}: AMI ID is required.`,
        })
      } else if (!/^ami-[a-f0-9]+$/i.test(ami)) {
        errors.push({
          nodeId: node.id,
          type: 'invalid_format',
          message: `${node.data.label || 'EC2'}: Invalid AMI ID format (must start with ami-).`,
        })
      }

      if (!instanceType) {
        errors.push({
          nodeId: node.id,
          type: 'required_property',
          message: `${node.data.label || 'EC2'}: Instance type is required (e.g. t3.micro).`,
        })
      }
    }

    // 2. Structural connection validation
    // Edges point from source (dependent) to target (dependency):
    // Subnet -> VPC
    // Security Group -> VPC
    // EC2 -> Subnet
    let requiredTargetType: string | undefined
    let requiredTargetLabel: string | undefined

    if (apiType === 'aws_subnet' || apiType === 'aws_security_group') {
      requiredTargetType = 'aws_vpc'
      requiredTargetLabel = 'VPC'
    } else if (apiType === 'aws_ec2_instance') {
      requiredTargetType = 'aws_subnet'
      requiredTargetLabel = 'Subnet'
    }

    if (requiredTargetType) {
      const outgoingEdges = edges.filter((e) => e.source === node.id)
      const hasRequiredConnection = outgoingEdges.some((edge) => {
        const targetNode = nodeById.get(edge.target)
        if (!targetNode) return false
        const targetApiType =
          getResourceById(targetNode.data.resourceType)?.apiType ?? targetNode.data.resourceType
        return targetApiType === requiredTargetType
      })

      if (!hasRequiredConnection) {
        errors.push({
          nodeId: node.id,
          type: 'required_connection',
          message: `${node.data.label || 'Resource'} must connect to a ${requiredTargetLabel}.`,
        })
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
