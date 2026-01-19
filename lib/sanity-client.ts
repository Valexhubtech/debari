import { createClient } from '@sanity/client'

export const clientSide = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'mbyp7ich',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'dev',
  useCdn: false, // Set to false for development to get fresh data
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2023-05-03',
})