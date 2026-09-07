import type { AwsResourceType } from '@/types'

export interface ResourceField {
  key: string
  apiKey?: string
  label: string
  placeholder: string
  required?: boolean
}

export interface AwsResourceDefinition extends AwsResourceType {
  apiType: string
  description: string
  fields: ResourceField[]
}

export const AWS_RESOURCES: AwsResourceDefinition[] = [
  {
    id: 'vpc',
    apiType: 'aws_vpc',
    label: 'VPC',
    category: 'Networking',
    icon: 'vpc',
    description: 'Network boundary for subnets and security groups.',
    fields: [
      {
        key: 'cidrBlock',
        apiKey: 'cidr_block',
        label: 'CIDR block',
        placeholder: '10.0.0.0/16',
        required: true,
      },
    ],
  },
  {
    id: 'subnet',
    apiType: 'aws_subnet',
    label: 'Subnet',
    category: 'Networking',
    icon: 'subnet',
    description: 'Network segment that must connect to a VPC.',
    fields: [
      {
        key: 'cidrBlock',
        apiKey: 'cidr_block',
        label: 'CIDR block',
        placeholder: '10.0.1.0/24',
        required: true,
      },
    ],
  },
  {
    id: 'sg',
    apiType: 'aws_security_group',
    label: 'Security Group',
    category: 'Security',
    icon: 'sg',
    description: 'Security boundary that must connect to a VPC.',
    fields: [],
  },
  {
    id: 'ec2',
    apiType: 'aws_ec2_instance',
    label: 'EC2 Instance',
    category: 'Compute',
    icon: 'ec2',
    description: 'Compute instance that must connect to a subnet.',
    fields: [
      {
        key: 'ami',
        label: 'AMI ID',
        placeholder: 'ami-0c55b159cbfafe1f0',
        required: true,
      },
      {
        key: 'instanceType',
        apiKey: 'instance_type',
        label: 'Instance type',
        placeholder: 't3.micro',
        required: true,
      },
    ],
  },
]

export function getResourceById(id: string): AwsResourceDefinition | undefined {
  return AWS_RESOURCES.find((resource) => resource.id === id)
}

export function getResourceByApiType(apiType: string): AwsResourceDefinition | undefined {
  return AWS_RESOURCES.find((resource) => resource.apiType === apiType)
}

export function toApiProperties(
  resource: AwsResourceDefinition,
  data: Record<string, unknown>,
): Record<string, unknown> {
  const properties: Record<string, unknown> = {
    label: data.label,
  }

  for (const field of resource.fields) {
    const value = data[field.key]
    if (value !== undefined) {
      properties[field.apiKey ?? field.key] = value
    }
  }

  return properties
}

export function fromApiProperties(
  resource: AwsResourceDefinition,
  properties: Record<string, unknown>,
): Record<string, unknown> {
  const data: Record<string, unknown> = {}

  for (const field of resource.fields) {
    const value =
      properties[field.apiKey ?? field.key] ??
      properties[field.key]
    if (value !== undefined) {
      data[field.key] = value
    }
  }

  return data
}
