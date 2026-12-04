import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './sanity/schemas'

export default defineConfig({
  name: 'lesser-blog',
  title: 'Lesser Blog',
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || '1mxaoto5',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  basePath: '/blog/studio',
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
})
