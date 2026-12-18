import {defineBlueprint, defineDocumentFunction} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'deploy-hook',
      displayName: 'Trigger Static Site Rebuild on Page Publish',
      event: {
        on: ['create', 'update', 'delete'],
        filter: "_type == 'page' && sanity::dataset() == 'production'",
        projection: '{_id, title, "slug": slug.current}',
      },
    }),
    defineDocumentFunction({
      name: 'fill-page-seo',
      displayName: 'Fill Missing SEO Metadata on Page Publish',
      event: {
        on: ['create', 'update'],
        filter:
          "_type == 'page' && sanity::dataset() == 'production' && (!defined(seo.title) || !defined(seo.description))",
        projection: '{_id, title, summary, seo, "firstBlockText": pt::text(body[0..1])}',
      },
    }),
  ],
})
