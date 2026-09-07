import { AWS_RESOURCES } from '@/domain/aws-resources'

export function useAwsResources() {
  const resources = AWS_RESOURCES
  const categories = [...new Set(resources.map((resource) => resource.category))]

  const getByCategory = (category: string) =>
    resources.filter((resource) => resource.category === category)

  return { resources, categories, getByCategory }
}
