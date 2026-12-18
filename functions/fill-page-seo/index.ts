import {createClient} from '@sanity/client'
import {documentEventHandler} from '@sanity/functions'

interface PageSeoEvent {
  _id: string
  title?: string
  summary?: string
  firstBlockText?: string
  seo?: {
    title?: string
    description?: string
  }
}

function truncateDescription(text: string, maxLength = 160): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`
}

export const handler = documentEventHandler<PageSeoEvent>(async ({context, event}) => {
  const {data} = event
  const needsTitle = !data.seo?.title?.trim()
  const needsDescription = !data.seo?.description?.trim()

  if (!needsTitle && !needsDescription) {
    console.log(`SEO metadata already populated on ${data._id}`)
    return
  }

  const fallbackTitle = data.title?.trim() || 'MamiShop'
  const rawDescription = data.summary?.trim() || data.firstBlockText?.trim() || fallbackTitle
  const fallbackDescription = truncateDescription(rawDescription)

  const client = createClient({
    ...context.clientOptions,
    apiVersion: '2026-12-18',
    useCdn: false,
  })

  const patch = client.patch(data._id).setIfMissing({seo: {}})

  if (needsTitle) {
    patch.set({'seo.title': fallbackTitle})
  }
  if (needsDescription) {
    patch.set({'seo.description': fallbackDescription})
  }

  await patch.commit({dryRun: Boolean(context.local)})

  console.log(
    `${context.local ? '[dryRun] ' : ''}Updated SEO metadata on ${data._id} (title: ${needsTitle ? 'set' : 'kept'}, description: ${needsDescription ? 'set' : 'kept'})`,
  )
})
