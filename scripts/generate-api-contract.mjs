import fs from 'node:fs/promises'
import path from 'node:path'
import swagger2openapi from 'swagger2openapi'
import openapiTS, { astToString } from 'openapi-typescript'

const SWAGGER_URL = process.env.SWAGGER_URL || 'http://localhost:8080/swagger/doc.json'
const OPENAPI_FILE = path.resolve('docs/openapi.json')
const OUTPUT_TYPES_FILE = path.resolve('src/api/generated/schema.d.ts')

async function generateTypes(openapiDoc) {
  console.log('⚙️  Generating TypeScript contract types...')
  const ast = await openapiTS(openapiDoc)
  const typesOutput = astToString(ast)

  await fs.mkdir(path.dirname(OUTPUT_TYPES_FILE), { recursive: true })
  await fs.writeFile(OUTPUT_TYPES_FILE, typesOutput, 'utf-8')
  console.log(`✅ Successfully generated ${OUTPUT_TYPES_FILE}!`)
}

async function main() {
  console.log(`📡 Fetching backend Swagger specification from ${SWAGGER_URL}...`)
  let swaggerDoc
  try {
    const res = await fetch(SWAGGER_URL)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`)
    }
    swaggerDoc = await res.json()
  } catch (err) {
    console.warn(`⚠️  Could not fetch from ${SWAGGER_URL}: ${err.message}`)
    console.log(`ℹ️  Attempting fallback to cached ${OPENAPI_FILE}...`)
    try {
      const cached = await fs.readFile(OPENAPI_FILE, 'utf-8')
      const openapiDoc = JSON.parse(cached)
      await generateTypes(openapiDoc)
      return
    } catch {
      console.error(
        `❌ No cached OpenAPI file found at ${OPENAPI_FILE}. Please start your Go backend.`,
      )
      process.exit(1)
    }
  }

  console.log('🔄 Converting Swagger 2.0 to OpenAPI 3.0...')
  const conversionResult = await swagger2openapi.convertObj(swaggerDoc, {
    patch: true,
    warnOnly: true,
  })
  const openapiDoc = conversionResult.openapi

  console.log(`💾 Saving cached spec to ${OPENAPI_FILE}...`)
  await fs.mkdir(path.dirname(OPENAPI_FILE), { recursive: true })
  await fs.writeFile(OPENAPI_FILE, JSON.stringify(openapiDoc, null, 2), 'utf-8')

  await generateTypes(openapiDoc)
}

main().catch((err) => {
  console.error('❌ Failed to generate API contract:', err)
  process.exit(1)
})
