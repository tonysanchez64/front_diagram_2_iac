import type { AwsResourceType } from '@/types'

const AWS_RESOURCES: AwsResourceType[] = [
  { id: 'vpc', label: 'VPC', category: 'Networking', icon: 'vpc' },
  { id: 'subnet', label: 'Subnet', category: 'Networking', icon: 'subnet' },
  { id: 'igw', label: 'Internet Gateway', category: 'Networking', icon: 'igw' },
  { id: 'nat', label: 'NAT Gateway', category: 'Networking', icon: 'nat' },
  { id: 'alb', label: 'Load Balancer', category: 'Networking', icon: 'alb' },
  { id: 'ec2', label: 'EC2 Instance', category: 'Compute', icon: 'ec2' },
  { id: 'lambda', label: 'Lambda', category: 'Compute', icon: 'lambda' },
  { id: 'ecs', label: 'ECS', category: 'Compute', icon: 'ecs' },
  { id: 'eks', label: 'EKS', category: 'Compute', icon: 'eks' },
  { id: 's3', label: 'S3 Bucket', category: 'Storage', icon: 's3' },
  { id: 'ebs', label: 'EBS Volume', category: 'Storage', icon: 'ebs' },
  { id: 'efs', label: 'EFS', category: 'Storage', icon: 'efs' },
  { id: 'rds', label: 'RDS', category: 'Database', icon: 'rds' },
  { id: 'dynamodb', label: 'DynamoDB', category: 'Database', icon: 'dynamodb' },
  { id: 'elasticache', label: 'ElastiCache', category: 'Database', icon: 'elasticache' },
  { id: 'sqs', label: 'SQS', category: 'Integration', icon: 'sqs' },
  { id: 'sns', label: 'SNS', category: 'Integration', icon: 'sns' },
  { id: 'api-gw', label: 'API Gateway', category: 'Integration', icon: 'api-gw' },
  { id: 'cloudfront', label: 'CloudFront', category: 'CDN', icon: 'cloudfront' },
  { id: 'route53', label: 'Route 53', category: 'CDN', icon: 'route53' },
  { id: 'sg', label: 'Security Group', category: 'Security', icon: 'sg' },
  { id: 'iam', label: 'IAM Role', category: 'Security', icon: 'iam' },
  { id: 'waf', label: 'WAF', category: 'Security', icon: 'waf' },
]

export function useAwsResources() {
  const categories = [...new Set(AWS_RESOURCES.map((r) => r.category))]

  const getByCategory = (category: string) =>
    AWS_RESOURCES.filter((r) => r.category === category)

  return { resources: AWS_RESOURCES, categories, getByCategory }
}
