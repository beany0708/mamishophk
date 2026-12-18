import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {deleteMediaAction} from './actions/deleteMediaAction'
import {schemaTypes} from './schemaTypes'
import {MediaManagerComponent, mediaManagerTool} from './tools/mediaManagerTool'

export default defineConfig({
  name: 'default',
  title: 'MamiShop',

  projectId: 'jb4vzwun',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .id('media-manager-pane')
              .title('媒體快速管理 / 批量刪除')
              .child(S.component(MediaManagerComponent).title('媒體管理 (Photos & Videos)')),
            S.divider(),
            ...S.documentTypeListItems(),
          ]),
    }),
    visionTool(),
  ],
  tools: [mediaManagerTool()],

  document: {
    actions: (prev, context) =>
      context.schemaType === 'mediaItem' ? [...prev, deleteMediaAction] : prev,
  },

  schema: {
    types: schemaTypes,
  },
})
