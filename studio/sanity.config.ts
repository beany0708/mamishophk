import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {deleteMediaAction} from './actions/deleteMediaAction'
import {schemaTypes} from './schemaTypes'
import {mediaManagerTool} from './tools/mediaManagerTool'

export default defineConfig({
  name: 'default',
  title: 'MamiShop',

  projectId: 'jb4vzwun',
  dataset: 'production',

  plugins: [structureTool(), visionTool()],
  tools: [mediaManagerTool()],

  document: {
    actions: (prev, context) =>
      context.schemaType === 'mediaItem' ? [...prev, deleteMediaAction] : prev,
  },

  schema: {
    types: schemaTypes,
  },
})
