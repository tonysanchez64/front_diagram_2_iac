# diagram2IaC — Backend API Specification

This document defines the REST API contract that the Go backend must implement to work with the diagram2IaC frontend. All endpoints are prefixed with `/api/v1`.

## Base Configuration

| Property | Value |
|----------|-------|
| Base URL | `http://localhost:8080/api/v1` |
| Content-Type | `application/json` |
| Authentication | Per-project AWS credentials sent in request body (no session auth required for MVP) |

---

## Data Models

### Project

```json
{
  "id": "uuid-string",
  "name": "Production VPC Setup",
  "description": "Main production infrastructure with multi-AZ deployment",
  "provider": "aws",
  "credentials": {
    "method": "iam_role | access_keys",
    "role_arn": "arn:aws:iam::123456789012:role/DeployRole",
    "access_key_id": "AKIAIOSFODNN7EXAMPLE",
    "secret_access_key": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    "region": "us-east-1"
  },
  "status": "draft | active | deployed | error",
  "created_at": "2025-05-20T10:00:00Z",
  "updated_at": "2025-05-28T15:30:00Z",
  "diagrams": []
}
```

**Notes:**
- `credentials.method` determines which fields are present:
  - `iam_role`: only `role_arn` and `region` are set
  - `access_keys`: only `access_key_id`, `secret_access_key`, and `region` are set
- Credentials should be stored encrypted at rest

### Diagram

```json
{
  "id": "uuid-string",
  "project_id": "uuid-string",
  "name": "Main Architecture",
  "created_at": "2025-05-20T10:00:00Z",
  "updated_at": "2025-05-28T15:30:00Z"
}
```

### DiagramNode (ReactFlow Node)

```json
{
  "id": "ec2-1717000000000",
  "type": "awsResource",
  "position": { "x": 250, "y": 100 },
  "data": {
    "label": "EC2 Instance",
    "icon": "ec2",
    "resourceType": "ec2"
  }
}
```

### DiagramEdge (ReactFlow Edge)

```json
{
  "id": "reactflow__edge-ec2-123source-rds-456target",
  "source": "ec2-123",
  "target": "rds-456",
  "animated": true
}
```

### ValidationResult

```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

Error/warning entries:

```json
{
  "node_id": "ec2-1717000000000",
  "message": "EC2 instance requires a VPC and subnet to be deployed"
}
```

### DeploymentResult

```json
{
  "deployment_id": "uuid-string",
  "status": "initiated | in_progress | completed | failed",
  "iac_output": "terraform HCL string or file path",
  "created_at": "2025-05-31T12:00:00Z"
}
```

---

## Endpoints

### Projects

#### `GET /projects`

List all projects for the current user.

**Response:** `200 OK`
```json
{
  "projects": [Project]
}
```

---

#### `POST /projects`

Create a new project.

**Request Body:**
```json
{
  "name": "Production VPC Setup",
  "description": "Main production infrastructure",
  "provider": "aws",
  "credentials": {
    "method": "iam_role",
    "role_arn": "arn:aws:iam::123456789012:role/DeployRole",
    "region": "us-east-1"
  }
}
```

**Response:** `201 Created`
```json
{
  "project": Project
}
```

**Errors:**
- `400` — Invalid provider or missing required fields
- `422` — Credential validation failed (unable to assume role / invalid keys)

---

#### `GET /projects/:project_id`

Get a single project with its diagrams.

**Response:** `200 OK`
```json
{
  "project": Project
}
```

**Errors:**
- `404` — Project not found

---

#### `PUT /projects/:project_id`

Update project settings (name, description, credentials, region).

**Request Body:** Partial project fields (same schema as create, all fields optional except `id`).

**Response:** `200 OK`
```json
{
  "project": Project
}
```

---

#### `DELETE /projects/:project_id`

Delete a project and all associated diagrams.

**Response:** `204 No Content`

---

### Diagrams

#### `GET /projects/:project_id/diagrams`

List diagrams within a project.

**Response:** `200 OK`
```json
{
  "diagrams": [Diagram]
}
```

---

#### `POST /projects/:project_id/diagrams`

Create a new diagram.

**Request Body:**
```json
{
  "name": "Main Architecture"
}
```

**Response:** `201 Created`
```json
{
  "diagram": Diagram
}
```

---

#### `GET /projects/:project_id/diagrams/:diagram_id`

Get a diagram including its nodes and edges.

**Response:** `200 OK`
```json
{
  "diagram": Diagram,
  "nodes": [DiagramNode],
  "edges": [DiagramEdge]
}
```

---

#### `PUT /projects/:project_id/diagrams/:diagram_id`

Save/update diagram nodes and edges.

**Request Body:**
```json
{
  "name": "Main Architecture",
  "nodes": [DiagramNode],
  "edges": [DiagramEdge]
}
```

**Response:** `200 OK`
```json
{
  "diagram": Diagram
}
```

---

#### `DELETE /projects/:project_id/diagrams/:diagram_id`

Delete a diagram.

**Response:** `204 No Content`

---

### Validation & Deployment

#### `POST /projects/:project_id/validate`

Validate the architecture diagram against AWS constraints. Checks that:
- All resources have required dependencies (e.g., EC2 needs VPC/Subnet)
- Connections between resources are valid
- No circular dependencies exist
- Credentials have sufficient permissions for the resources defined

**Request Body:**
```json
{
  "nodes": [DiagramNode],
  "edges": [DiagramEdge]
}
```

**Response:** `200 OK`
```json
{
  "valid": true,
  "errors": [],
  "warnings": [
    {
      "node_id": "s3-1717000000",
      "message": "S3 bucket has no bucket policy attached — it will be private by default"
    }
  ]
}
```

**Validation failure response:** `200 OK`
```json
{
  "valid": false,
  "errors": [
    {
      "node_id": "ec2-1717000000",
      "message": "EC2 instance must be placed inside a VPC subnet"
    },
    {
      "node_id": "rds-1717000001",
      "message": "RDS requires at least two subnets in different availability zones"
    }
  ],
  "warnings": []
}
```

**Errors:**
- `400` — Malformed request body
- `401` — Credential validation failed

---

#### `POST /projects/:project_id/deploy`

Generate IaC (Terraform/CloudFormation) and optionally trigger deployment. This endpoint should only be called after a successful validation.

**Request Body:**
```json
{
  "nodes": [DiagramNode],
  "edges": [DiagramEdge]
}
```

**Response:** `202 Accepted`
```json
{
  "deployment_id": "deploy-uuid-string",
  "status": "initiated",
  "iac_output": "# Generated Terraform\nresource \"aws_instance\" \"ec2_main\" {\n  ami           = \"ami-0c55b159cbfafe1f0\"\n  instance_type = \"t3.micro\"\n  subnet_id     = aws_subnet.main.id\n}\n",
  "created_at": "2025-05-31T12:00:00Z"
}
```

**Errors:**
- `400` — Malformed request body
- `401` — Credential validation failed
- `409` — A deployment is already in progress for this project
- `422` — Diagram has not been validated or validation is stale

---

#### `GET /projects/:project_id/deployments/:deployment_id`

Check deployment status.

**Response:** `200 OK`
```json
{
  "deployment_id": "deploy-uuid-string",
  "status": "in_progress",
  "iac_output": "...",
  "logs": [
    "Generating Terraform configuration...",
    "Initializing provider plugins...",
    "Planning infrastructure changes..."
  ],
  "created_at": "2025-05-31T12:00:00Z",
  "updated_at": "2025-05-31T12:01:30Z"
}
```

---

## Supported AWS Resource Types

The frontend sends these `resourceType` values in node data. The backend must understand each type and map it to the corresponding IaC resource.

| resourceType | AWS Service | Terraform Resource |
|---|---|---|
| `vpc` | VPC | `aws_vpc` |
| `subnet` | Subnet | `aws_subnet` |
| `igw` | Internet Gateway | `aws_internet_gateway` |
| `nat` | NAT Gateway | `aws_nat_gateway` |
| `alb` | Application Load Balancer | `aws_lb` |
| `ec2` | EC2 Instance | `aws_instance` |
| `lambda` | Lambda Function | `aws_lambda_function` |
| `ecs` | ECS Service | `aws_ecs_service` + `aws_ecs_cluster` |
| `eks` | EKS Cluster | `aws_eks_cluster` |
| `s3` | S3 Bucket | `aws_s3_bucket` |
| `ebs` | EBS Volume | `aws_ebs_volume` |
| `efs` | EFS File System | `aws_efs_file_system` |
| `rds` | RDS Instance | `aws_db_instance` |
| `dynamodb` | DynamoDB Table | `aws_dynamodb_table` |
| `elasticache` | ElastiCache Cluster | `aws_elasticache_cluster` |
| `sqs` | SQS Queue | `aws_sqs_queue` |
| `sns` | SNS Topic | `aws_sns_topic` |
| `api-gw` | API Gateway | `aws_apigatewayv2_api` |
| `cloudfront` | CloudFront Distribution | `aws_cloudfront_distribution` |
| `route53` | Route 53 Hosted Zone | `aws_route53_zone` |
| `sg` | Security Group | `aws_security_group` |
| `iam` | IAM Role | `aws_iam_role` |
| `waf` | WAF Web ACL | `aws_wafv2_web_acl` |

---

## Validation Rules (Reference for Backend Implementation)

The backend should implement at minimum these validation checks:

1. **VPC required:** EC2, RDS, ECS, EKS, ElastiCache, Lambda (when VPC-connected), ALB, NAT must exist inside a VPC.
2. **Subnet required:** EC2, RDS, ALB, NAT, ECS must have at least one subnet connection.
3. **Internet access path:** If a resource needs internet access, there must be a path through IGW or NAT.
4. **RDS multi-AZ:** RDS must connect to at least 2 subnets for subnet group creation.
5. **Security group attachment:** EC2, RDS, ALB, ECS should have at least one security group.
6. **No orphan nodes:** Warn (not error) if a resource has no connections.
7. **Circular dependency detection:** Reject graphs with circular resource dependencies.
8. **Credential permissions:** Validate that provided credentials can create/manage the resource types in the diagram.

---

## Error Response Format

All error responses follow a consistent format:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Human-readable description of the error",
    "details": {}
  }
}
```

Standard error codes:
- `INVALID_REQUEST` — Malformed JSON or missing required fields
- `NOT_FOUND` — Resource does not exist
- `CREDENTIAL_ERROR` — AWS credentials are invalid or insufficient
- `VALIDATION_FAILED` — Diagram failed structural validation
- `DEPLOYMENT_CONFLICT` — A deployment is already running
- `INTERNAL_ERROR` — Unexpected server error

---

## CORS Configuration

The backend must allow CORS from the frontend dev server:

```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

For production, restrict the origin to the deployed frontend domain.
