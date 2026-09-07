import {
  ArchitectureGroupVirtualprivatecloudVPC,
  ArchitectureGroupPublicsubnet,
  ArchitectureServiceAmazonEC2,
  ArchitectureServiceAWSWAF,
} from 'aws-react-icons'

const ICON_MAP: Record<string, React.ComponentType<{ size?: string }>> = {
  vpc: ArchitectureGroupVirtualprivatecloudVPC,
  subnet: ArchitectureGroupPublicsubnet,
  ec2: ArchitectureServiceAmazonEC2,
  sg: ArchitectureServiceAWSWAF,
}

interface AwsIconProps {
  icon: string
  size?: number
  className?: string
}

export function AwsIcon({ icon, size = 20, className = '' }: AwsIconProps) {
  const IconComponent = ICON_MAP[icon]
  if (!IconComponent) {
    return <span aria-hidden className={className} style={{ width: size, height: size }} />
  }
  return (
    <span className={className}>
      <IconComponent size={String(size)} />
    </span>
  )
}
