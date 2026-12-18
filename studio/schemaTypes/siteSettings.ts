import {CogIcon} from '@sanity/icons/Cog'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: '網站設定與優惠',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'brandName',
      title: '品牌名稱',
      type: 'string',
      initialValue: 'Mamishophk',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: '品牌標誌 (可選)',
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'promoBanner',
      title: '頂部早鳥優惠列',
      type: 'string',
      initialValue: '孕媽早鳥預約享限時禮遇 · 每月名額有限',
    }),
    defineField({
      name: 'remainingQuota',
      title: '本月剩餘名額',
      type: 'number',
      initialValue: 5,
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp 號碼 (含國碼，如 85291234567)',
      type: 'string',
    }),
    defineField({
      name: 'serviceAreas',
      title: '主力服務地區',
      type: 'string',
      initialValue: '港九新界上門服務',
    }),
    defineField({
      name: 'perks',
      title: '10次療程尊享禮遇',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'teamStats',
      title: '專業認證團隊數據',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'teamStat',
          fields: [
            defineField({name: 'value', title: '數值', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'label', title: '說明', type: 'string', validation: (rule) => rule.required()}),
          ],
        }),
      ],
    }),
    defineField({name: 'seoTitle', title: 'SEO Title', type: 'string'}),
    defineField({name: 'seoDescription', title: 'SEO Meta Description', type: 'text', rows: 3}),
  ],
})
