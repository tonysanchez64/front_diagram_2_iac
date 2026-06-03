import {
  ArchitectureGroupVirtualprivatecloudVPC,
  ArchitectureGroupPublicsubnet,
  ResourceAmazonVPCInternetGateway,
  ResourceAmazonVPCNATGateway,
  ResourceElasticLoadBalancingApplicationLoadBalancer,
  ArchitectureServiceAmazonEC2,
  ArchitectureServiceAWSLambda,
  ArchitectureServiceAmazonElasticContainerService,
  ArchitectureServiceAmazonElasticKubernetesService,
  ArchitectureServiceAmazonSimpleStorageService,
  ArchitectureServiceAmazonElasticBlockStore,
  ArchitectureServiceAmazonEFS,
  ArchitectureServiceAmazonRDS,
  ArchitectureServiceAmazonDynamoDB,
  ArchitectureServiceAmazonElastiCache,
  ArchitectureServiceAmazonSimpleQueueService,
  ArchitectureServiceAmazonSimpleNotificationService,
  ArchitectureServiceAmazonAPIGateway,
  ArchitectureServiceAmazonCloudFront,
  ArchitectureServiceAmazonRoute53,
  ArchitectureServiceAWSWAF,
  ArchitectureServiceAWSIAMIdentityCenter,
} from 'aws-react-icons'

const ICON_MAP: Record<string, React.ComponentType<{ size?: string }>> = {
  vpc: ArchitectureGroupVirtualprivatecloudVPC,
  subnet: ArchitectureGroupPublicsubnet,
  igw: ResourceAmazonVPCInternetGateway,
  nat: ResourceAmazonVPCNATGateway,
  alb: ResourceElasticLoadBalancingApplicationLoadBalancer,
  ec2: ArchitectureServiceAmazonEC2,
  lambda: ArchitectureServiceAWSLambda,
  ecs: ArchitectureServiceAmazonElasticContainerService,
  eks: ArchitectureServiceAmazonElasticKubernetesService,
  s3: ArchitectureServiceAmazonSimpleStorageService,
  ebs: ArchitectureServiceAmazonElasticBlockStore,
  efs: ArchitectureServiceAmazonEFS,
  rds: ArchitectureServiceAmazonRDS,
  dynamodb: ArchitectureServiceAmazonDynamoDB,
  elasticache: ArchitectureServiceAmazonElastiCache,
  sqs: ArchitectureServiceAmazonSimpleQueueService,
  sns: ArchitectureServiceAmazonSimpleNotificationService,
  'api-gw': ArchitectureServiceAmazonAPIGateway,
  cloudfront: ArchitectureServiceAmazonCloudFront,
  route53: ArchitectureServiceAmazonRoute53,
  sg: ArchitectureServiceAWSWAF,
  iam: ArchitectureServiceAWSIAMIdentityCenter,
  waf: ArchitectureServiceAWSWAF,
}

interface AwsIconProps {
  icon: string
  size?: number
  className?: string
}

export function AwsIcon({ icon, size = 20, className = '' }: AwsIconProps) {
  const IconComponent = ICON_MAP[icon]
  if (!IconComponent) {
    return <div className={`w-[${size}px] h-[${size}px] ${className}`} />
  }
  return (
    <span className={className}>
      <IconComponent size={String(size)} />
    </span>
  )
}
