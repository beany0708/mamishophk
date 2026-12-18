import {CommentIcon} from '@sanity/icons/Comment'
import {defineField, defineType} from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: '媽媽真實評價',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'motherLabel',
      title: '媽媽稱呼/產後類型',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'planUsed', title: '參與方案', type: 'string'}),
    defineField({name: 'resultSummary', title: '成效摘要', type: 'string'}),
    defineField({
      name: 'quote',
      title: '評語內容',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'beforeAfterImage',
      title: '前後對比圖 (可選)',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
        }),
      ],
    }),
  ],
})
