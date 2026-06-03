import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import type { Node } from '@xyflow/react'
import { AwsIcon } from '@/components/shared/aws-icon'
import { useDiagramStore } from '@/stores/diagram-store'

interface NodePropertiesPanelProps {
  node: Node | null
  onClose: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const

interface FieldDef {
  label: string
  placeholder: string
  field: string
  isName?: boolean
}

const RESOURCE_FIELDS: Record<string, FieldDef[]> = {
  ec2: [
    { label: 'Instance Name', placeholder: 'web-server-01', field: 'instanceName', isName: true },
    { label: 'Instance Type', placeholder: 't3.micro', field: 'instanceType' },
    { label: 'AMI ID', placeholder: 'ami-0c55b159cbfafe1f0', field: 'amiId' },
  ],
  s3: [
    { label: 'Bucket Name', placeholder: 'my-app-assets', field: 'bucketName', isName: true },
    { label: 'Versioning', placeholder: 'enabled', field: 'versioning' },
  ],
  rds: [
    { label: 'DB Identifier', placeholder: 'prod-postgres', field: 'dbIdentifier', isName: true },
    { label: 'Engine', placeholder: 'postgres', field: 'engine' },
    { label: 'Instance Class', placeholder: 'db.t3.medium', field: 'instanceClass' },
  ],
  lambda: [
    { label: 'Function Name', placeholder: 'process-orders', field: 'functionName', isName: true },
    { label: 'Runtime', placeholder: 'nodejs20.x', field: 'runtime' },
    { label: 'Memory (MB)', placeholder: '256', field: 'memory' },
  ],
  vpc: [
    { label: 'VPC Name', placeholder: 'main-vpc', field: 'vpcName', isName: true },
    { label: 'CIDR Block', placeholder: '10.0.0.0/16', field: 'cidrBlock' },
  ],
  subnet: [
    { label: 'Subnet Name', placeholder: 'public-subnet-1a', field: 'subnetName', isName: true },
    { label: 'CIDR Block', placeholder: '10.0.1.0/24', field: 'cidrBlock' },
    { label: 'Availability Zone', placeholder: 'us-east-1a', field: 'az' },
  ],
  dynamodb: [
    { label: 'Table Name', placeholder: 'users', field: 'tableName', isName: true },
    { label: 'Partition Key', placeholder: 'userId', field: 'partitionKey' },
    { label: 'Billing Mode', placeholder: 'PAY_PER_REQUEST', field: 'billingMode' },
  ],
  sqs: [
    { label: 'Queue Name', placeholder: 'order-events', field: 'queueName', isName: true },
    { label: 'Visibility Timeout (s)', placeholder: '30', field: 'visibilityTimeout' },
  ],
  sns: [
    { label: 'Topic Name', placeholder: 'notifications', field: 'topicName', isName: true },
  ],
  alb: [
    { label: 'Load Balancer Name', placeholder: 'api-lb', field: 'lbName', isName: true },
    { label: 'Scheme', placeholder: 'internet-facing', field: 'scheme' },
  ],
  ecs: [
    { label: 'Cluster Name', placeholder: 'app-cluster', field: 'clusterName', isName: true },
    { label: 'Service Name', placeholder: 'api-service', field: 'serviceName' },
  ],
  eks: [
    { label: 'Cluster Name', placeholder: 'k8s-prod', field: 'clusterName', isName: true },
    { label: 'Version', placeholder: '1.29', field: 'k8sVersion' },
  ],
  igw: [
    { label: 'Gateway Name', placeholder: 'main-igw', field: 'gatewayName', isName: true },
  ],
  nat: [
    { label: 'NAT Name', placeholder: 'nat-public', field: 'natName', isName: true },
  ],
  cloudfront: [
    { label: 'Distribution Name', placeholder: 'cdn-prod', field: 'distributionName', isName: true },
    { label: 'Origin Domain', placeholder: 'api.example.com', field: 'originDomain' },
  ],
  route53: [
    { label: 'Zone Name', placeholder: 'example.com', field: 'zoneName', isName: true },
  ],
  sg: [
    { label: 'Security Group Name', placeholder: 'web-sg', field: 'sgName', isName: true },
    { label: 'Description', placeholder: 'Allow HTTP/HTTPS', field: 'sgDescription' },
  ],
  iam: [
    { label: 'Role Name', placeholder: 'lambda-exec-role', field: 'roleName', isName: true },
  ],
  waf: [
    { label: 'Web ACL Name', placeholder: 'api-waf', field: 'aclName', isName: true },
  ],
  ebs: [
    { label: 'Volume Name', placeholder: 'data-vol', field: 'volumeName', isName: true },
    { label: 'Size (GB)', placeholder: '100', field: 'size' },
    { label: 'Type', placeholder: 'gp3', field: 'volumeType' },
  ],
  efs: [
    { label: 'File System Name', placeholder: 'shared-fs', field: 'fsName', isName: true },
  ],
  elasticache: [
    { label: 'Cluster Name', placeholder: 'session-cache', field: 'clusterName', isName: true },
    { label: 'Engine', placeholder: 'redis', field: 'engine' },
    { label: 'Node Type', placeholder: 'cache.t3.micro', field: 'nodeType' },
  ],
  'api-gw': [
    { label: 'API Name', placeholder: 'rest-api', field: 'apiName', isName: true },
    { label: 'Protocol', placeholder: 'HTTP', field: 'protocol' },
  ],
}

export function NodePropertiesPanel({ node, onClose }: NodePropertiesPanelProps) {
  const nodes = useDiagramStore((s) => s.nodes)
  const setNodes = useDiagramStore((s) => s.setNodes)
  const setValidationState = useDiagramStore((s) => s.setValidationState)

  const currentNode = node ? nodes.find((n) => n.id === node.id) : null
  const nodeData = (currentNode?.data ?? {}) as Record<string, unknown>
  const resourceType = nodeData.resourceType as string | undefined
  const fields = resourceType ? RESOURCE_FIELDS[resourceType] ?? [] : []
  const nameField = fields.find((f) => f.isName)
  const configFields = fields.filter((f) => !f.isName)

  function updateField(field: string, value: string) {
    if (!currentNode) return
    const updatedData = { ...currentNode.data, [field]: value }

    // If the name field changes, also update the label shown on canvas
    if (nameField && field === nameField.field && value.trim().length > 0) {
      updatedData.label = value
    }

    setNodes(
      nodes.map((n) =>
        n.id === currentNode.id ? { ...n, data: updatedData } : n,
      ),
    )
    setValidationState('idle')
  }

  return (
    <AnimatePresence>
      {currentNode && (
        <motion.aside
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="w-72 bg-surface-secondary border-l border-border flex flex-col h-full overflow-hidden"
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <AwsIcon icon={resourceType ?? ''} size={20} />
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  {(nameField ? nodeData[nameField.field] as string : null) || nodeData.label as string}
                </h3>
                <p className="text-[10px] text-text-muted capitalize">{resourceType}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-surface-tertiary text-text-muted hover:text-text-primary transition-colors duration-150"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {nameField && (
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  {nameField.label}
                </label>
                <input
                  type="text"
                  value={(nodeData[nameField.field] as string) ?? ''}
                  onChange={(e) => updateField(nameField.field, e.target.value)}
                  placeholder={nameField.placeholder}
                  className="w-full px-3 py-2 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors duration-150"
                />
                <p className="text-[10px] text-text-muted mt-1">
                  Shown on canvas and used in generated IaC
                </p>
              </div>
            )}

            {configFields.length > 0 && (
              <div className="pt-2 border-t border-border space-y-3">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wide">
                  Configuration
                </p>
                {configFields.map((f) => (
                  <div key={f.field}>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      {f.label}
                    </label>
                    <input
                      type="text"
                      value={(nodeData[f.field] as string) ?? ''}
                      onChange={(e) => updateField(f.field, e.target.value)}
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2 bg-surface-tertiary border border-border rounded-lg text-xs text-text-primary placeholder:text-text-muted font-mono focus:outline-none focus:border-accent transition-colors duration-150"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-border">
              <p className="text-[10px] text-text-muted">
                Type: <span className="font-mono text-text-secondary">{resourceType}</span>
              </p>
              <p className="text-[10px] text-text-muted">
                ID: <span className="font-mono text-text-secondary">{currentNode.id}</span>
              </p>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
