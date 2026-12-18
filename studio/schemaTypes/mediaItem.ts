import {defineField, defineType} from 'sanity'
import {MediaItemDeleteBar} from '../components/MediaItemDeleteBar'

export const mediaItem = defineType({
  name: 'mediaItem',
  title: '相片及影片庫 (Photos & Videos)',
  type: 'document',
  components: {
    input: MediaItemDeleteBar,
  },
  fields: [
    defineField({
      name: 'title',
      title: '標題 / 說明',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mediaType',
      title: '媒體類型',
      type: 'string',
      options: {
        list: [
          {title: '相片 (Photo)', value: 'photo'},
          {title: '影片 (Video)', value: 'video'},
        ],
        layout: 'radio',
      },
      initialValue: 'photo',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: '分類',
      type: 'string',
      options: {
        list: [
          {title: '真實效果與好評', value: 'results'},
          {title: '紮肚實拍', value: 'treatment'},
          {title: '團隊與尊享禮遇', value: 'team'},
          {title: '療程須知與價目', value: 'guide'},
        ],
      },
      initialValue: 'results',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: '相片',
      type: 'image',
      options: {hotspot: true},
      hidden: ({parent}) => parent?.mediaType !== 'photo',
    }),
    defineField({
      name: 'video',
      title: '影片 (MP4)',
      type: 'file',
      options: {accept: 'video/*'},
      hidden: ({parent}) => parent?.mediaType !== 'video',
    }),
    defineField({
      name: 'featured',
      title: '精選置頂',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: '排序 (數字越小越前)',
      type: 'number',
      initialValue: 100,
    }),
  ],
  orderings: [
    {
      title: '排序 (由小到大)',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      mediaType: 'mediaType',
      category: 'category',
      media: 'image',
    },
    prepare({title, mediaType, category, media}) {
      const labels: Record<string, string> = {
        results: '真實效果與好評',
        treatment: '紮肚實拍',
        team: '團隊與尊享禮遇',
        guide: '療程須知與價目',
      }
      return {
        title,
        subtitle: `${mediaType === 'video' ? '影片' : '相片'} · ${labels[category] ?? category ?? ''}`,
        media,
      }
    },
  },
})
