import {StarIcon} from '@sanity/icons/Star'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const treatmentPlan = defineType({
  name: 'treatmentPlan',
  title: '紮肚療程方案',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'title',
      title: '方案名稱',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'badge', title: '標籤 (如：最多媽媽選擇)', type: 'string'}),
    defineField({
      name: 'featured',
      title: '是否設為皇牌主推',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'priceText',
      title: '價錢顯示',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'duration', title: '每次時長', type: 'string'}),
    defineField({
      name: 'features',
      title: '療程內容 (每行一項)',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'perksHighlight',
      title: '額外加值亮點',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'recommendedFor', title: '推薦對象', type: 'string'}),
    defineField({name: 'sortOrder', title: '排序', type: 'number', initialValue: 1}),
  ],
})
